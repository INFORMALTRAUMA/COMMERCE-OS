import { env } from "@/config/env";
import { featureFlags } from "@/config/feature-flags";
import {
  consoleEmailProvider,
  createResendEmailProvider,
} from "@/features/notifications/providers/email.providers";
import {
  stubSmsProvider,
  stubWhatsAppProvider,
} from "@/features/notifications/providers/messaging.stubs";
import type {
  MessageChannelProvider,
  NotificationChannelId,
} from "@/features/notifications/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("notifications.resolve");

/**
 * Resolve channel providers from config.
 * Business services never import Resend/Twilio/Meta SDKs.
 */
export function resolveChannelProvider(
  channel: NotificationChannelId,
): MessageChannelProvider {
  if (!featureFlags.notifications && channel !== "in_app") {
    throw new AppError("Notifications are disabled", {
      code: "NOTIFICATIONS_DISABLED",
      statusCode: 503,
    });
  }

  switch (channel) {
    case "email":
      return resolveEmailProvider();
    case "sms":
      log.debug("Using SMS stub provider");
      return stubSmsProvider;
    case "whatsapp":
      log.debug("Using WhatsApp stub provider");
      return stubWhatsAppProvider;
    case "in_app":
      throw new AppError("In-app channel is handled by persistence, not a provider", {
        code: "IN_APP_NOT_A_PROVIDER",
        statusCode: 500,
      });
    default: {
      const _exhaustive: never = channel;
      throw new AppError(`Unknown channel: ${_exhaustive}`, {
        code: "UNKNOWN_CHANNEL",
        statusCode: 500,
      });
    }
  }
}

function resolveEmailProvider(): MessageChannelProvider {
  let apiKey: string | undefined;
  let preferred: "auto" | "resend" | "console" = "auto";

  try {
    const server = env.server();
    apiKey = server.RESEND_API_KEY;
    preferred = server.NOTIFICATION_EMAIL_PROVIDER;
  } catch {
    apiKey = process.env.RESEND_API_KEY;
    preferred =
      (process.env.NOTIFICATION_EMAIL_PROVIDER as
        | "auto"
        | "resend"
        | "console"
        | undefined) ?? "auto";
  }

  if (preferred === "console" || (!apiKey && preferred === "auto")) {
    log.info("Using console email provider");
    return consoleEmailProvider;
  }

  if (!apiKey) {
    log.warn("RESEND_API_KEY missing — falling back to console email");
    return consoleEmailProvider;
  }

  log.info("Using Resend email provider");
  return createResendEmailProvider(apiKey);
}
