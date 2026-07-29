import { z } from "zod";

import { checkoutConfig } from "@/config/checkout.config";
import { ValidationError } from "@/lib/errors";

const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time like 09:00");

const dayHoursSchema = z.object({
  open: timeSchema.default("09:00"),
  close: timeSchema.default("18:00"),
  closed: z.boolean().default(false),
});

export const businessHoursSchema = z.object({
  mon: dayHoursSchema,
  tue: dayHoursSchema,
  wed: dayHoursSchema,
  thu: dayHoursSchema,
  fri: dayHoursSchema,
  sat: dayHoursSchema,
  sun: dayHoursSchema,
});

const optionalText = (max: number) =>
  z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined ? null : value,
    z.string().trim().max(max).nullable().optional(),
  );

const optionalEmail = z.preprocess(
  (value) =>
    value === "" || value === null || value === undefined ? null : value,
  z.string().trim().email("Enter a valid email").max(160).nullable().optional(),
);

const optionalUrl = z.preprocess(
  (value) =>
    value === "" || value === null || value === undefined ? null : value,
  z.string().trim().url("Enter a valid URL").max(300).nullable().optional(),
);

const optionalPhone = z.preprocess(
  (value) =>
    value === "" || value === null || value === undefined ? null : value,
  z
    .string()
    .trim()
    .max(20)
    .regex(/^[+\d\s()-]{7,20}$/, "Enter a valid phone number")
    .nullable()
    .optional(),
);

export const socialLinksSchema = z.object({
  website: optionalUrl,
  instagram: optionalUrl,
  facebook: optionalUrl,
  twitter: optionalUrl,
  youtube: optionalUrl,
  linkedin: optionalUrl,
});

export const shippingOverrideSchema = z.object({
  enabled: z.boolean(),
  amountMinor: z.number().int().min(0).nullable().optional(),
});

const methodIds: string[] = checkoutConfig.shippingMethods.map(
  (method) => method.id,
);

export const updateStoreSettingsSchema = z
  .object({
    legalName: optionalText(120),
    tradeName: optionalText(120),
    gstin: z.preprocess(
      (value) =>
        value === "" || value === null || value === undefined ? null : value,
      z
        .string()
        .trim()
        .toUpperCase()
        .regex(
          /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
          "Enter a valid GSTIN",
        )
        .nullable()
        .optional(),
    ),
    addressLine1: optionalText(160),
    addressLine2: optionalText(160),
    city: optionalText(80),
    region: optionalText(80),
    postalCode: z.preprocess(
      (value) =>
        value === "" || value === null || value === undefined ? null : value,
      z
        .string()
        .trim()
        .regex(/^\d{6}$/, "Enter a 6-digit PIN code")
        .nullable()
        .optional(),
    ),
    countryCode: z
      .string()
      .trim()
      .length(2)
      .transform((value) => value.toUpperCase())
      .optional(),
    supportEmail: optionalEmail,
    supportPhone: optionalPhone,
    whatsappPhone: optionalPhone,
    businessHours: businessHoursSchema.optional(),
    socialLinks: socialLinksSchema.optional(),
    taxRateBps: z.number().int().min(0).max(10_000).nullable().optional(),
    taxLabel: optionalText(40),
    taxInclusive: z.boolean().nullable().optional(),
    freeShippingMinAmount: z.number().int().min(0).nullable().optional(),
    defaultShippingMethodId: z
      .preprocess(
        (value) =>
          value === "" || value === null || value === undefined ? null : value,
        z
          .string()
          .trim()
          .refine(
            (value) => methodIds.includes(value),
            "Choose a valid shipping method",
          )
          .nullable()
          .optional(),
      ),
    shippingOriginPostalCode: z.preprocess(
      (value) =>
        value === "" || value === null || value === undefined ? null : value,
      z
        .string()
        .trim()
        .regex(/^\d{6}$/, "Enter a 6-digit PIN code")
        .nullable()
        .optional(),
    ),
    shippingMethodOverrides: z
      .record(z.string(), shippingOverrideSchema)
      .optional(),
    currency: z.preprocess(
      (value) =>
        value === "" || value === null || value === undefined ? null : value,
      z
        .string()
        .trim()
        .length(3)
        .transform((value) => value.toUpperCase())
        .nullable()
        .optional(),
    ),
    timezone: optionalText(64),
    locale: optionalText(16),
    orderNotifyEmail: optionalEmail,
    fromEmailDisplay: optionalText(80),
    fromEmailAddress: optionalEmail,
  })
  .superRefine((value, ctx) => {
    if (value.businessHours) {
      for (const day of DAY_KEYS) {
        const hours = value.businessHours[day];
        if (!hours.closed && hours.close <= hours.open) {
          ctx.addIssue({
            code: "custom",
            path: ["businessHours", day, "close"],
            message: "Closing time must be after opening time",
          });
        }
      }
    }
  });

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid store settings",
    );
  }
  return result.data;
}

export function parseUpdateStoreSettings(input: unknown) {
  return parseOrThrow(updateStoreSettingsSchema, input);
}

export { DAY_KEYS };
