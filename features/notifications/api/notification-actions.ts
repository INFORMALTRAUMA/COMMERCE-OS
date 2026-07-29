"use server";

import { revalidatePath } from "next/cache";

import {
  markAllNotificationsRead,
  markNotificationRead,
  notifyMarketingPromo,
} from "@/features/notifications/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { assertPermission } from "@/features/rbac/services";
import { PERMISSIONS } from "@/config/constants";
import { AppError } from "@/lib/errors";
import { z } from "zod";

export type NotificationActionState = {
  ok: boolean;
  message: string;
};

export async function markReadAction(
  notificationId: string,
): Promise<NotificationActionState> {
  try {
    const identity = await requireAuthenticatedIdentity();
    await markNotificationRead(identity, notificationId);
    revalidatePath("/account/notifications");
    revalidatePath("/admin/notifications");
    return { ok: true, message: "Marked as read" };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof AppError ? error.message : "Could not update notification",
    };
  }
}

export async function markAllReadAction(
  audience: "CUSTOMER" | "ADMIN",
): Promise<NotificationActionState> {
  try {
    const identity = await requireAuthenticatedIdentity();
    const result = await markAllNotificationsRead(identity, audience);
    revalidatePath("/account/notifications");
    revalidatePath("/admin/notifications");
    return {
      ok: true,
      message: `Marked ${result.updated} as read`,
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof AppError ? error.message : "Could not update notifications",
    };
  }
}

const marketingBlastSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(3).max(500),
  href: z.string().trim().max(200).optional(),
});

export async function sendMarketingNotificationAction(
  _prev: NotificationActionState,
  formData: FormData,
): Promise<NotificationActionState> {
  try {
    const identity = await requireAuthenticatedIdentity();
    assertPermission(
      identity.membership.role,
      PERMISSIONS.MARKETING_EDIT,
      "You do not have permission to send marketing notifications",
    );

    const parsed = marketingBlastSchema.safeParse({
      title: formData.get("title"),
      body: formData.get("body"),
      href: formData.get("href") || undefined,
    });
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid message",
      };
    }

    const result = await notifyMarketingPromo({
      storeId: identity.membership.store.id,
      ...parsed.data,
    });

    revalidatePath("/admin/notifications");
    return {
      ok: true,
      message: `Queued for ${result.targeted} opted-in customer${result.targeted === 1 ? "" : "s"}`,
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof AppError
          ? error.message
          : "Could not send marketing notification",
    };
  }
}
