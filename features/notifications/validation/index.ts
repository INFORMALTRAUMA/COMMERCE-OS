import { z } from "zod";

import { ValidationError } from "@/lib/errors";

export const notificationPreferencesSchema = z.object({
  marketingEmails: z.boolean(),
  orderEmails: z.boolean(),
  smsUpdates: z.boolean(),
  inAppOrders: z.boolean(),
  inAppMarketing: z.boolean(),
  whatsappUpdates: z.boolean(),
  adminOrderAlerts: z.boolean().optional().default(true),
  preferredLocale: z.string().trim().min(2).max(16).default("en-IN"),
  preferredCurrency: z
    .string()
    .trim()
    .length(3)
    .transform((value) => value.toUpperCase())
    .default("INR"),
});

export type NotificationPreferencesInput = z.infer<
  typeof notificationPreferencesSchema
>;

export function parseNotificationPreferences(
  input: unknown,
): NotificationPreferencesInput {
  const result = notificationPreferencesSchema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid notification preferences",
    );
  }
  return result.data;
}
