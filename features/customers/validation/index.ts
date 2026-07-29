import { checkoutConfig } from "@/config/checkout.config";
import { ValidationError } from "@/lib/errors";
import { z } from "zod";

const postalCodeByCountry: Record<string, RegExp> = {
  IN: /^\d{6}$/,
};

export const customerAddressFieldsSchema = z.object({
  label: z
    .string()
    .trim()
    .max(40)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  line1: z.string().trim().min(3, "Enter address line 1").max(160),
  line2: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  city: z.string().trim().min(2, "Enter city").max(80),
  state: z.string().trim().min(2, "Enter state").max(80),
  postalCode: z.string().trim().min(3, "Enter postal code").max(16),
  country: z
    .string()
    .trim()
    .length(2)
    .transform((value) => value.toUpperCase())
    .refine(
      (value) =>
        (checkoutConfig.supportedCountries as readonly string[]).includes(
          value,
        ),
      "Unsupported country",
    ),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  isDefaultShipping: z.boolean().optional().default(false),
  isDefaultBilling: z.boolean().optional().default(false),
});

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, "Enter first name").max(60),
  lastName: z.string().trim().min(1, "Enter last name").max(60),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : null)),
});

export const updatePreferencesSchema = z.object({
  marketingEmails: z.boolean(),
  orderEmails: z.boolean(),
  smsUpdates: z.boolean(),
  inAppOrders: z.boolean(),
  inAppMarketing: z.boolean(),
  whatsappUpdates: z.boolean(),
  adminOrderAlerts: z.boolean().optional().default(true),
  preferredLocale: z
    .string()
    .trim()
    .min(2)
    .max(16)
    .default("en-IN"),
  preferredCurrency: z
    .string()
    .trim()
    .length(3)
    .transform((value) => value.toUpperCase())
    .default("INR"),
});

export const addressIdSchema = z.string().cuid("Invalid address id");

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CustomerAddressInput = z.infer<typeof customerAddressFieldsSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message =
      result.error.issues[0]?.message ?? "Invalid customer account data";
    throw new ValidationError(message);
  }
  return result.data;
}

function assertPostalCode(country: string, postalCode: string): void {
  const pattern = postalCodeByCountry[country] ?? /^[\w\s-]{3,16}$/;
  if (!pattern.test(postalCode)) {
    throw new ValidationError(
      country === "IN"
        ? "Enter a valid 6-digit PIN code"
        : "Enter a valid postal code",
    );
  }
}

export function parseUpdateProfile(input: unknown): UpdateProfileInput {
  return parseOrThrow(updateProfileSchema, input);
}

export function parseCustomerAddress(input: unknown): CustomerAddressInput {
  const data = parseOrThrow(customerAddressFieldsSchema, input);
  assertPostalCode(data.country, data.postalCode);
  return data;
}

export function parseUpdatePreferences(
  input: unknown,
): UpdatePreferencesInput {
  return parseOrThrow(updatePreferencesSchema, input);
}

export function parseAddressId(input: unknown): string {
  return addressIdSchema.parse(input);
}
