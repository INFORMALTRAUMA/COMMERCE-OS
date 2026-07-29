import type {
  DispatchNotificationInput,
  NotificationChannelId,
  NotificationPreferencesView,
} from "@/features/notifications/types";
import { getPreferencesForUser } from "@/features/notifications/services/preferences";
import { resolveChannelProvider } from "@/features/notifications/providers/resolve-channel";
import { featureFlags } from "@/config/feature-flags";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";
import { AppError } from "@/lib/errors";

const log = createLogger("notifications.dispatch");

function channelEnum(
  channel: NotificationChannelId,
): "EMAIL" | "IN_APP" | "SMS" | "WHATSAPP" {
  switch (channel) {
    case "email":
      return "EMAIL";
    case "in_app":
      return "IN_APP";
    case "sms":
      return "SMS";
    case "whatsapp":
      return "WHATSAPP";
  }
}

function resolveChannels(
  input: DispatchNotificationInput,
  prefs: NotificationPreferencesView,
): NotificationChannelId[] {
  if (input.channels?.length) {
    return input.channels;
  }

  const channels: NotificationChannelId[] = [];

  if (input.audience === "CUSTOMER") {
    if (input.category === "ORDER") {
      if (prefs.inAppOrders && input.userId) channels.push("in_app");
      if (prefs.orderEmails && input.email) channels.push("email");
      if (prefs.smsUpdates && input.phone) channels.push("sms");
      if (prefs.whatsappUpdates && input.phone) channels.push("whatsapp");
    } else if (input.category === "MARKETING") {
      if (prefs.inAppMarketing && input.userId) channels.push("in_app");
      if (prefs.marketingEmails && input.email) channels.push("email");
    }
  } else if (input.audience === "ADMIN") {
    if (input.userId) channels.push("in_app");
    if (input.email && prefs.adminOrderAlerts !== false) {
      channels.push("email");
    }
  }

  return [...new Set(channels)];
}

async function resolveFromAddress(storeId: string): Promise<string | undefined> {
  const prisma = getPrisma();
  const settings = await prisma.storeSettings.findUnique({
    where: { storeId },
    select: { fromEmailAddress: true, fromEmailDisplay: true },
  });

  const address =
    settings?.fromEmailAddress ||
    process.env.EMAIL_FROM ||
    undefined;
  if (!address) return undefined;

  if (settings?.fromEmailDisplay) {
    return `${settings.fromEmailDisplay} <${address}>`;
  }
  return address;
}

/**
 * Dispatch a notification across resolved channels.
 * In-app is persisted; email/SMS/WhatsApp go through replaceable providers.
 */
export async function dispatchNotification(
  input: DispatchNotificationInput,
): Promise<{ notificationId: string; channels: NotificationChannelId[] }> {
  if (!featureFlags.notifications) {
    log.debug({ type: input.type }, "Notifications disabled — skipped");
    return { notificationId: "", channels: [] };
  }

  const prefs = await getPreferencesForUser(input.userId);
  const channels = resolveChannels(input, prefs);

  if (channels.length === 0) {
    log.info({ type: input.type }, "No channels after preference filter");
    return { notificationId: "", channels: [] };
  }

  const prisma = getPrisma();
  const from = await resolveFromAddress(input.storeId);

  const notification = await prisma.notification.create({
    data: {
      storeId: input.storeId,
      userId: input.userId ?? null,
      audience: input.audience,
      category: input.category,
      type: input.type,
      title: input.title,
      body: input.body,
      href: input.href ?? null,
      metadata: input.metadata
        ? (input.metadata as Record<string, string>)
        : undefined,
      deliveries: {
        create: channels.map((channel) => ({
          channel: channelEnum(channel),
          status: "PENDING" as const,
          recipient:
            channel === "email"
              ? input.email ?? null
              : channel === "sms" || channel === "whatsapp"
                ? input.phone ?? null
                : input.userId ?? null,
        })),
      },
    },
    include: { deliveries: true },
  });

  for (const delivery of notification.deliveries) {
    const channel = delivery.channel.toLowerCase() as NotificationChannelId;

    if (channel === "in_app") {
      await prisma.notificationDelivery.update({
        where: { id: delivery.id },
        data: {
          status: "SENT",
          providerId: "in_app",
          sentAt: new Date(),
          externalId: notification.id,
        },
      });
      continue;
    }

    try {
      const provider = resolveChannelProvider(channel);
      const to =
        channel === "email"
          ? input.email
          : channel === "sms" || channel === "whatsapp"
            ? input.phone
            : null;

      if (!to) {
        await prisma.notificationDelivery.update({
          where: { id: delivery.id },
          data: {
            status: "SKIPPED",
            error: "Missing recipient",
            providerId: provider.id,
          },
        });
        continue;
      }

      const result = await provider.send({
        to,
        subject: input.title,
        title: input.title,
        body: input.body,
        html: `<p>${input.body.replace(/\n/g, "<br/>")}</p>`,
        metadata: {
          ...(input.metadata ?? {}),
          ...(from ? { from } : {}),
          type: input.type,
          notificationId: notification.id,
        },
      });

      await prisma.notificationDelivery.update({
        where: { id: delivery.id },
        data: {
          status: "SENT",
          providerId: provider.id,
          externalId: result.externalId,
          sentAt: new Date(),
        },
      });
    } catch (error) {
      const message =
        error instanceof AppError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Delivery failed";

      await prisma.notificationDelivery.update({
        where: { id: delivery.id },
        data: {
          status:
            error instanceof AppError &&
            (error.code === "SMS_PROVIDER_UNAVAILABLE" ||
              error.code === "WHATSAPP_PROVIDER_UNAVAILABLE")
              ? "SKIPPED"
              : "FAILED",
          error: message.slice(0, 500),
          providerId:
            channel === "sms"
              ? "sms_stub"
              : channel === "whatsapp"
                ? "whatsapp_stub"
                : undefined,
        },
      });

      log.warn(
        { err: error, channel, notificationId: notification.id },
        "Channel delivery failed",
      );
    }
  }

  log.info(
    {
      notificationId: notification.id,
      type: input.type,
      channels,
    },
    "Notification dispatched",
  );

  return { notificationId: notification.id, channels };
}

/**
 * Fire-and-forget wrapper so order flows never fail on notify errors.
 */
export function enqueueNotification(
  input: DispatchNotificationInput,
): void {
  void dispatchNotification(input).catch((error) => {
    log.error({ err: error, type: input.type }, "Notification enqueue failed");
  });
}
