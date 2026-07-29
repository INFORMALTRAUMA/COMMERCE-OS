import { z } from "zod";

import type { PromotionTargetType } from "@/features/promotions/types";
import { ValidationError } from "@/lib/errors";

const optionalDateTime = z.preprocess((value) => {
  if (value === "" || value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return trimmed;
    return parsed.toISOString();
  }
  return value;
}, z.string().datetime({ offset: true }).nullable().optional());

export const promotionStatusSchema = z.enum([
  "DRAFT",
  "ACTIVE",
  "PAUSED",
  "ARCHIVED",
]);

export const discountTypeSchema = z.enum(["PERCENT", "FIXED"]);
export const promotionKindSchema = z.enum(["COUPON", "AUTOMATIC"]);
export const promotionTargetTypeSchema = z.enum([
  "ALL",
  "PRODUCT",
  "CATEGORY",
]);

export const promotionTargetInputSchema = z
  .object({
    targetType: promotionTargetTypeSchema,
    productId: z.string().cuid().nullable().optional(),
    categoryId: z.string().cuid().nullable().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.targetType === "PRODUCT" && !value.productId) {
      ctx.addIssue({
        code: "custom",
        path: ["productId"],
        message: "Product id is required for product targets",
      });
    }
    if (value.targetType === "CATEGORY" && !value.categoryId) {
      ctx.addIssue({
        code: "custom",
        path: ["categoryId"],
        message: "Category id is required for category targets",
      });
    }
  });

function refineDiscount(
  discountType: "PERCENT" | "FIXED" | undefined,
  discountValue: number | undefined,
  ctx: z.RefinementCtx,
) {
  if (discountType === "PERCENT" && discountValue !== undefined && discountValue > 10_000) {
    ctx.addIssue({
      code: "custom",
      path: ["discountValue"],
      message: "Percentage cannot exceed 100% (10000 bps)",
    });
  }
}

export const createPromotionSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(500).nullable().optional(),
    kind: promotionKindSchema.default("COUPON"),
    status: promotionStatusSchema.default("DRAFT"),
    discountType: discountTypeSchema,
    discountValue: z.number().int().positive(),
    maxDiscountAmount: z.number().int().positive().nullable().optional(),
    startsAt: optionalDateTime,
    endsAt: optionalDateTime,
    usageLimit: z.number().int().positive().nullable().optional(),
    perCustomerLimit: z.number().int().positive().nullable().optional(),
    minSubtotalAmount: z.number().int().nonnegative().nullable().optional(),
    stackable: z.boolean().default(false),
    priority: z.number().int().min(0).max(10_000).default(0),
    couponCode: z
      .string()
      .trim()
      .min(3)
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, - or _")
      .nullable()
      .optional(),
    targets: z.array(promotionTargetInputSchema).max(50).default([]),
  })
  .superRefine((value, ctx) => {
    refineDiscount(value.discountType, value.discountValue, ctx);
    if (value.kind === "COUPON" && !value.couponCode) {
      ctx.addIssue({
        code: "custom",
        path: ["couponCode"],
        message: "Coupon code is required for coupon promotions",
      });
    }
    if (
      value.startsAt &&
      value.endsAt &&
      new Date(value.endsAt) < new Date(value.startsAt)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "End time must be after start time",
      });
    }
  });

export const updatePromotionSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    kind: promotionKindSchema.optional(),
    status: promotionStatusSchema.optional(),
    discountType: discountTypeSchema.optional(),
    discountValue: z.number().int().positive().optional(),
    maxDiscountAmount: z.number().int().positive().nullable().optional(),
    startsAt: optionalDateTime,
    endsAt: optionalDateTime,
    usageLimit: z.number().int().positive().nullable().optional(),
    perCustomerLimit: z.number().int().positive().nullable().optional(),
    minSubtotalAmount: z.number().int().nonnegative().nullable().optional(),
    stackable: z.boolean().optional(),
    priority: z.number().int().min(0).max(10_000).optional(),
    couponCode: z
      .string()
      .trim()
      .min(3)
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, "Use letters, numbers, - or _")
      .nullable()
      .optional(),
    targets: z.array(promotionTargetInputSchema).max(50).optional(),
  })
  .superRefine((value, ctx) => {
    refineDiscount(value.discountType, value.discountValue, ctx);
    if (
      value.startsAt &&
      value.endsAt &&
      new Date(value.endsAt) < new Date(value.startsAt)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "End time must be after start time",
      });
    }
  });

export const listPromotionsSchema = z.object({
  query: z.string().trim().max(80).optional(),
  status: promotionStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const promotionIdSchema = z.string().cuid("Invalid promotion id");

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .transform((value) => value.toUpperCase()),
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid promotion data",
    );
  }
  return result.data;
}

function toDateOrNull(value: string | null | undefined): Date | null {
  if (value == null) return null;
  return new Date(value);
}

function normalizeTargets(
  targets: Array<{
    targetType: PromotionTargetType;
    productId?: string | null;
    categoryId?: string | null;
  }>,
) {
  if (targets.length === 0) {
    return [{ targetType: "ALL" as const, productId: null, categoryId: null }];
  }
  return targets.map((target) => ({
    targetType: target.targetType,
    productId: target.targetType === "PRODUCT" ? (target.productId ?? null) : null,
    categoryId:
      target.targetType === "CATEGORY" ? (target.categoryId ?? null) : null,
  }));
}

export function parseCreatePromotion(input: unknown) {
  const data = parseOrThrow(createPromotionSchema, input);
  return {
    ...data,
    description: data.description ?? null,
    maxDiscountAmount: data.maxDiscountAmount ?? null,
    startsAt: toDateOrNull(data.startsAt ?? null),
    endsAt: toDateOrNull(data.endsAt ?? null),
    usageLimit: data.usageLimit ?? null,
    perCustomerLimit: data.perCustomerLimit ?? null,
    minSubtotalAmount: data.minSubtotalAmount ?? null,
    couponCode: data.couponCode ? data.couponCode.toUpperCase() : null,
    targets: normalizeTargets(data.targets),
  };
}

export function parseUpdatePromotion(input: unknown) {
  const data = parseOrThrow(updatePromotionSchema, input);
  return {
    ...data,
    startsAt:
      data.startsAt !== undefined ? toDateOrNull(data.startsAt) : undefined,
    endsAt: data.endsAt !== undefined ? toDateOrNull(data.endsAt) : undefined,
    couponCode:
      data.couponCode !== undefined
        ? data.couponCode
          ? data.couponCode.toUpperCase()
          : null
        : undefined,
    targets: data.targets ? normalizeTargets(data.targets) : undefined,
  };
}

export function parseListPromotions(input: unknown) {
  return parseOrThrow(listPromotionsSchema, input);
}

export function parsePromotionId(input: unknown) {
  return promotionIdSchema.parse(input);
}

export function parseApplyCoupon(input: unknown) {
  return parseOrThrow(applyCouponSchema, input);
}
