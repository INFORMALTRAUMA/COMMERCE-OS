import { z } from "zod";

import type { HomepageSectionType } from "@/features/marketing/types";
import { ValidationError } from "@/lib/errors";

export const homepageSectionTypeSchema = z.enum([
  "HERO",
  "FEATURED_PRODUCTS",
  "CATEGORIES",
  "PROMO",
  "TESTIMONIALS",
]);

export const heroContentSchema = z.object({
  headline: z.string().trim().min(2).max(120),
  subheadline: z.string().trim().max(280).default(""),
  ctaLabel: z.string().trim().min(1).max(40),
  ctaHref: z.string().trim().min(1).max(200),
  secondaryCtaLabel: z.string().trim().max(40).optional(),
  secondaryCtaHref: z.string().trim().max(200).optional(),
  imageUrl: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : value),
    z.string().trim().url().nullable().optional(),
  ),
});

export const featuredProductsContentSchema = z.object({
  title: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().max(160).optional(),
  productIds: z
    .array(z.string().trim())
    .max(24)
    .default([])
    .transform((ids) => ids.filter((id) => /^c[a-z0-9]{24,}$/i.test(id) || id.length > 10)),
  limit: z.number().int().min(2).max(12).default(8),
});

export const categoriesContentSchema = z.object({
  title: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().max(160).optional(),
  categoryIds: z
    .array(z.string().trim())
    .max(24)
    .default([])
    .transform((ids) => ids.filter((id) => id.length > 10)),
  limit: z.number().int().min(2).max(16).default(12),
});

export const promoContentSchema = z.object({
  title: z.string().trim().min(2).max(100),
  body: z.string().trim().min(2).max(400),
  ctaLabel: z.string().trim().max(40).optional(),
  ctaHref: z.string().trim().max(200).optional(),
  tone: z.enum(["primary", "muted", "accent"]).default("primary"),
  imageUrl: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined ? null : value,
    z.string().trim().url().nullable().optional(),
  ),
});

export const testimonialsContentSchema = z.object({
  title: z.string().trim().min(2).max(80),
  items: z
    .array(
      z.object({
        quote: z.string().trim().min(4).max(400),
        author: z.string().trim().min(2).max(80),
        role: z.string().trim().max(80).optional(),
        rating: z.number().int().min(1).max(5).optional(),
        date: z.string().trim().max(40).optional(),
      }),
    )
    .min(1)
    .max(8),
});

export const createSectionSchema = z.object({
  type: homepageSectionTypeSchema,
});

export const updateSectionSchema = z.object({
  enabled: z.boolean().optional(),
  content: z.unknown().optional(),
});

export const reorderSectionsSchema = z.object({
  orderedIds: z.array(z.string().cuid()).min(1),
});

export const sectionIdSchema = z.string().cuid("Invalid section id");

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid homepage data",
    );
  }
  return result.data;
}

export function parseCreateSection(input: unknown) {
  return parseOrThrow(createSectionSchema, input);
}

export function parseReorderSections(input: unknown) {
  return parseOrThrow(reorderSectionsSchema, input);
}

export function parseSectionId(input: unknown) {
  return sectionIdSchema.parse(input);
}

export function parseSectionContent(
  type: HomepageSectionType,
  input: unknown,
) {
  switch (type) {
    case "HERO":
      return parseOrThrow(heroContentSchema, input);
    case "FEATURED_PRODUCTS":
      return parseOrThrow(featuredProductsContentSchema, input);
    case "CATEGORIES":
      return parseOrThrow(categoriesContentSchema, input);
    case "PROMO":
      return parseOrThrow(promoContentSchema, input);
    case "TESTIMONIALS":
      return parseOrThrow(testimonialsContentSchema, input);
    default:
      throw new ValidationError("Unknown section type");
  }
}

export function parseUpdateSection(
  type: HomepageSectionType,
  input: unknown,
) {
  const base = parseOrThrow(updateSectionSchema, input);
  return {
    enabled: base.enabled,
    content:
      base.content !== undefined
        ? parseSectionContent(type, base.content)
        : undefined,
  };
}

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? null : value),
  z.string().trim().url().nullable().optional(),
);

const optionalHref = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? null : value),
  z.string().trim().max(300).nullable().optional(),
);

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

export const bannerPlacementSchema = z.enum([
  "HOMEPAGE_TOP",
  "HOMEPAGE_MID",
  "GLOBAL",
]);

export const createBannerSchema = z.object({
  name: z.string().trim().min(2).max(80).default("New banner"),
  headline: z.string().trim().max(120).nullable().optional(),
  subheadline: z.string().trim().max(240).nullable().optional(),
  desktopImageUrl: z.string().trim().url("Desktop image URL is required"),
  mobileImageUrl: optionalUrl,
  alt: z.string().trim().max(160).nullable().optional(),
  ctaLabel: z.string().trim().max(40).nullable().optional(),
  ctaHref: optionalHref,
  placement: bannerPlacementSchema.default("HOMEPAGE_TOP"),
  enabled: z.boolean().default(true),
  startsAt: optionalDateTime,
  endsAt: optionalDateTime,
});

export const updateBannerSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  headline: z.string().trim().max(120).nullable().optional(),
  subheadline: z.string().trim().max(240).nullable().optional(),
  desktopImageUrl: z.string().trim().url().optional(),
  mobileImageUrl: optionalUrl,
  alt: z.string().trim().max(160).nullable().optional(),
  ctaLabel: z.string().trim().max(40).nullable().optional(),
  ctaHref: optionalHref,
  placement: bannerPlacementSchema.optional(),
  enabled: z.boolean().optional(),
  startsAt: optionalDateTime,
  endsAt: optionalDateTime,
});

export const reorderBannersSchema = z.object({
  orderedIds: z.array(z.string().cuid()).min(1),
});

export const bannerIdSchema = z.string().cuid("Invalid banner id");

export const bannerAnalyticsEventSchema = z.object({
  type: z.enum(["impression", "click"]),
  bannerId: z.string().cuid(),
  placement: bannerPlacementSchema,
  href: z.string().trim().max(300).nullable().optional(),
});

function toDateOrNull(value: string | Date | null | undefined): Date | null {
  if (value == null) return null;
  return value instanceof Date ? value : new Date(value);
}

export function parseCreateBanner(input: unknown) {
  const data = parseOrThrow(createBannerSchema, input);
  const startsAt = toDateOrNull(data.startsAt ?? null);
  const endsAt = toDateOrNull(data.endsAt ?? null);
  if (startsAt && endsAt && endsAt < startsAt) {
    throw new ValidationError("End time must be after start time");
  }
  return {
    ...data,
    headline: data.headline ?? null,
    subheadline: data.subheadline ?? null,
    mobileImageUrl: data.mobileImageUrl ?? null,
    alt: data.alt ?? null,
    ctaLabel: data.ctaLabel ?? null,
    ctaHref: data.ctaHref ?? null,
    startsAt,
    endsAt,
  };
}

export function parseUpdateBanner(input: unknown) {
  const data = parseOrThrow(updateBannerSchema, input);
  const startsAt =
    data.startsAt !== undefined ? toDateOrNull(data.startsAt) : undefined;
  const endsAt =
    data.endsAt !== undefined ? toDateOrNull(data.endsAt) : undefined;
  if (startsAt && endsAt && endsAt < startsAt) {
    throw new ValidationError("End time must be after start time");
  }
  return {
    ...data,
    startsAt,
    endsAt,
  };
}

export function parseReorderBanners(input: unknown) {
  return parseOrThrow(reorderBannersSchema, input);
}

export function parseBannerId(input: unknown) {
  return bannerIdSchema.parse(input);
}

export function parseBannerAnalyticsEvent(input: unknown) {
  return parseOrThrow(bannerAnalyticsEventSchema, input);
}
