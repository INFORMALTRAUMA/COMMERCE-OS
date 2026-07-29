import { getPrisma } from "@/lib/db";
import type { NotificationPreferencesView } from "@/features/notifications/types";

const preferenceSelect = {
  marketingEmails: true,
  orderEmails: true,
  smsUpdates: true,
  inAppOrders: true,
  inAppMarketing: true,
  whatsappUpdates: true,
  adminOrderAlerts: true,
  preferredLocale: true,
  preferredCurrency: true,
  updatedAt: true,
} as const;

export function toPreferencesView(row: {
  marketingEmails: boolean;
  orderEmails: boolean;
  smsUpdates: boolean;
  inAppOrders: boolean;
  inAppMarketing: boolean;
  whatsappUpdates: boolean;
  adminOrderAlerts: boolean;
  preferredLocale: string;
  preferredCurrency: string;
  updatedAt: Date;
}): NotificationPreferencesView {
  return {
    marketingEmails: row.marketingEmails,
    orderEmails: row.orderEmails,
    smsUpdates: row.smsUpdates,
    inAppOrders: row.inAppOrders,
    inAppMarketing: row.inAppMarketing,
    whatsappUpdates: row.whatsappUpdates,
    adminOrderAlerts: row.adminOrderAlerts,
    preferredLocale: row.preferredLocale,
    preferredCurrency: row.preferredCurrency,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Load preferences or sensible defaults for guests / missing rows.
 */
export async function getPreferencesForUser(
  userId: string | null | undefined,
): Promise<NotificationPreferencesView> {
  if (!userId) {
    return {
      marketingEmails: false,
      orderEmails: true,
      smsUpdates: false,
      inAppOrders: true,
      inAppMarketing: false,
      whatsappUpdates: false,
      adminOrderAlerts: true,
      preferredLocale: "en-IN",
      preferredCurrency: "INR",
      updatedAt: new Date(0).toISOString(),
    };
  }

  const prisma = getPrisma();
  const row = await prisma.customerPreference.findUnique({
    where: { userId },
    select: preferenceSelect,
  });

  if (!row) {
    return getPreferencesForUser(null);
  }

  return toPreferencesView(row);
}
