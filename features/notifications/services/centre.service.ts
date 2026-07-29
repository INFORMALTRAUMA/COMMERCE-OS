import { notificationsConfig } from "@/config/notifications.config";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import type {
  NotificationAudienceId,
  NotificationCentreView,
  NotificationView,
} from "@/features/notifications/types";
import { canAccessAdmin } from "@/features/rbac/services";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";
import { z } from "zod";

const log = createLogger("notifications.centre");

const listSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(notificationsConfig.maxPageSize)
    .default(notificationsConfig.defaultPageSize),
  unreadOnly: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((value) => value === true || value === "true"),
});

function toView(row: {
  id: string;
  audience: string;
  category: string;
  type: string;
  title: string;
  body: string;
  href: string | null;
  readAt: Date | null;
  createdAt: Date;
}): NotificationView {
  return {
    id: row.id,
    audience: row.audience as NotificationAudienceId,
    category: row.category as NotificationView["category"],
    type: row.type,
    title: row.title,
    body: row.body,
    href: row.href,
    readAt: row.readAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

async function listForAudience(
  identity: AuthenticatedIdentity,
  audience: NotificationAudienceId,
  input: unknown,
): Promise<NotificationCentreView> {
  const parsed = listSchema.safeParse(input ?? {});
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid notification filters",
    );
  }

  const { page, pageSize, unreadOnly } = parsed.data;
  const prisma = getPrisma();
  const where = {
    storeId: identity.membership.store.id,
    userId: identity.user.id,
    audience,
    ...(unreadOnly ? { readAt: null } : {}),
  };

  const [totalItems, rows, unreadCount] = await Promise.all([
    prisma.notification.count({ where }),
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.notification.count({
      where: {
        storeId: identity.membership.store.id,
        userId: identity.user.id,
        audience,
        readAt: null,
      },
    }),
  ]);

  log.info(
    { userId: identity.user.id, audience, totalItems },
    "Notification centre listed",
  );

  return {
    items: rows.map(toView),
    unreadCount,
    page,
    pageSize,
    totalItems,
  };
}

export async function listCustomerNotifications(
  identity: AuthenticatedIdentity,
  input: unknown = {},
): Promise<NotificationCentreView> {
  return listForAudience(identity, "CUSTOMER", input);
}

export async function listAdminNotifications(
  identity: AuthenticatedIdentity,
  input: unknown = {},
): Promise<NotificationCentreView> {
  if (!canAccessAdmin(identity.membership.role)) {
    throw new ForbiddenError("Admin notifications require staff access");
  }
  return listForAudience(identity, "ADMIN", input);
}

export async function getUnreadCount(
  identity: AuthenticatedIdentity,
  audience: NotificationAudienceId,
): Promise<number> {
  if (audience === "ADMIN" && !canAccessAdmin(identity.membership.role)) {
    return 0;
  }
  const prisma = getPrisma();
  return prisma.notification.count({
    where: {
      storeId: identity.membership.store.id,
      userId: identity.user.id,
      audience,
      readAt: null,
    },
  });
}

export async function markNotificationRead(
  identity: AuthenticatedIdentity,
  notificationId: string,
): Promise<NotificationView> {
  const prisma = getPrisma();
  const existing = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      storeId: identity.membership.store.id,
      userId: identity.user.id,
    },
  });

  if (!existing) {
    throw new NotFoundError("Notification not found");
  }

  const updated = await prisma.notification.update({
    where: { id: existing.id },
    data: { readAt: existing.readAt ?? new Date() },
  });

  return toView(updated);
}

export async function markAllNotificationsRead(
  identity: AuthenticatedIdentity,
  audience: NotificationAudienceId,
): Promise<{ updated: number }> {
  if (audience === "ADMIN" && !canAccessAdmin(identity.membership.role)) {
    throw new ForbiddenError("Admin notifications require staff access");
  }

  const prisma = getPrisma();
  const result = await prisma.notification.updateMany({
    where: {
      storeId: identity.membership.store.id,
      userId: identity.user.id,
      audience,
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  return { updated: result.count };
}
