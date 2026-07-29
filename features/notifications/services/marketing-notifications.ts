import { enqueueNotification } from "@/features/notifications/services/dispatch.service";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("notifications.marketing");

/**
 * Marketing notification to opted-in customers (in-app + email by prefs).
 */
export async function notifyMarketingPromo(input: {
  storeId: string;
  title: string;
  body: string;
  href?: string;
  /** When set, only this user; otherwise all customers with marketing prefs. */
  userId?: string;
}): Promise<{ targeted: number }> {
  const prisma = getPrisma();

  if (input.userId) {
    const user = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { id: true, email: true },
    });
    if (!user) return { targeted: 0 };

    enqueueNotification({
      storeId: input.storeId,
      audience: "CUSTOMER",
      category: "MARKETING",
      type: "MARKETING_PROMO",
      title: input.title,
      body: input.body,
      href: input.href ?? "/products",
      userId: user.id,
      email: user.email,
    });
    return { targeted: 1 };
  }

  const prefs = await prisma.customerPreference.findMany({
    where: {
      storeId: input.storeId,
      OR: [{ marketingEmails: true }, { inAppMarketing: true }],
    },
    select: {
      userId: true,
      user: { select: { email: true } },
    },
    take: 500,
  });

  for (const row of prefs) {
    enqueueNotification({
      storeId: input.storeId,
      audience: "CUSTOMER",
      category: "MARKETING",
      type: "MARKETING_PROMO",
      title: input.title,
      body: input.body,
      href: input.href ?? "/products",
      userId: row.userId,
      email: row.user.email,
    });
  }

  log.info(
    { storeId: input.storeId, targeted: prefs.length },
    "Marketing notifications queued",
  );

  return { targeted: prefs.length };
}
