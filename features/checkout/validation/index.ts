import { z } from "zod";

import { checkoutConfig } from "@/config/checkout.config";
import { ValidationError } from "@/lib/errors";

const postalCodeByCountry: Record<string, RegExp> = {
  IN: /^\d{6}$/,
};

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  line1: z.string().trim().min(3, "Enter address line 1").max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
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
      "Unsupported shipping country",
    ),
});

export const checkoutContactSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(160),
  phone: z
    .string()
    .trim()
    .min(8, "Enter a phone number")
    .max(20, "Phone number is too long"),
});

/** Present in the form when “same as shipping”; only validated when needed. */
const billingDraftSchema = z
  .object({
    fullName: z.string(),
    line1: z.string(),
    line2: z.string().optional().or(z.literal("")),
    city: z.string(),
    state: z.string(),
    postalCode: z.string(),
    country: z.string(),
  })
  .optional();

export const placeCheckoutSchema = z
  .object({
    email: checkoutContactSchema.shape.email,
    phone: checkoutContactSchema.shape.phone,
    shippingMethodId: z.string().trim().min(1),
    shipping: addressSchema,
    billingSameAsShipping: z.boolean(),
    billing: billingDraftSchema,
    customerNote: z.string().trim().max(500).optional(),
  })
  .superRefine((value, ctx) => {
    const method = checkoutConfig.shippingMethods.find(
      (entry) => entry.id === value.shippingMethodId,
    );
    if (!method) {
      ctx.addIssue({
        code: "custom",
        path: ["shippingMethodId"],
        message: "Select a shipping method",
      });
    }

    const postalPattern =
      postalCodeByCountry[value.shipping.country] ?? /^[\w\s-]{3,16}$/;
    if (!postalPattern.test(value.shipping.postalCode)) {
      ctx.addIssue({
        code: "custom",
        path: ["shipping", "postalCode"],
        message:
          value.shipping.country === "IN"
            ? "Enter a valid 6-digit PIN code"
            : "Enter a valid postal code",
      });
    }

    if (value.billingSameAsShipping) {
      return;
    }

    const billingResult = addressSchema.safeParse(value.billing);
    if (!billingResult.success) {
      for (const issue of billingResult.error.issues) {
        ctx.addIssue({
          code: "custom",
          path: ["billing", ...issue.path],
          message: issue.message,
        });
      }
      return;
    }

    const billingPostal =
      postalCodeByCountry[billingResult.data.country] ?? /^[\w\s-]{3,16}$/;
    if (!billingPostal.test(billingResult.data.postalCode)) {
      ctx.addIssue({
        code: "custom",
        path: ["billing", "postalCode"],
        message: "Enter a valid billing postal code",
      });
    }
  });
export const checkoutPreviewSchema = z.object({
  shippingMethodId: z.string().trim().min(1).optional(),
  couponCode: z
    .string()
    .trim()
    .max(40)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value.toUpperCase() : undefined)),
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "Invalid checkout data";
    throw new ValidationError(message);
  }
  return result.data;
}

export function parsePlaceCheckout(input: unknown) {
  const parsed = parseOrThrow(placeCheckoutSchema, input);
  const raw =
    input && typeof input === "object"
      ? (input as Record<string, unknown>).couponCode
      : undefined;
  const couponCode =
    typeof raw === "string" && raw.trim()
      ? raw.trim().toUpperCase()
      : undefined;
  return {
    ...parsed,
    phone: parsed.phone.trim(),
    customerNote: parsed.customerNote?.trim()
      ? parsed.customerNote.trim()
      : undefined,
    couponCode,
    shipping: {
      ...parsed.shipping,
      line2: parsed.shipping.line2?.trim() || undefined,
    },
    billing: parsed.billing
      ? {
          ...parsed.billing,
          line2: parsed.billing.line2?.trim() || undefined,
        }
      : undefined,
  };
}

export function parseCheckoutPreview(input: unknown) {
  return parseOrThrow(checkoutPreviewSchema, input);
}

export type PlaceCheckoutInput = z.infer<typeof placeCheckoutSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
