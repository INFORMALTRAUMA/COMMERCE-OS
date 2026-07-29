import { z } from "zod";

import { spotlightConfig } from "@/config/spotlight.config";
import { ValidationError } from "@/lib/errors";

const audienceSchema = z.enum([
  "EVERYONE",
  "FIRST_VISIT",
  "RETURNING",
  "HAS_CART",
  "EMPTY_CART",
  "WEEKEND",
  "WEEKDAY",
]);

const toneSchema = z.enum(["muted", "paper", "ink", "accent"]);

export const spotlightItemInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  eyebrow: z.string().trim().max(40).optional().nullable(),
  headline: z.string().trim().min(1).max(160),
  description: z.string().trim().max(240).optional().nullable(),
  ctaLabel: z.string().trim().max(40).optional().nullable(),
  ctaHref: z.string().trim().max(300).optional().nullable(),
  iconKey: z.string().trim().max(40).optional().nullable(),
  backgroundTone: toneSchema.default("muted"),
  textTone: toneSchema.default("ink"),
  audience: audienceSchema.default("EVERYONE"),
  priority: z.number().int().min(0).max(100).default(0),
  sortOrder: z.number().int().min(0).optional(),
  enabled: z.boolean().default(true),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
  showCountdown: z.boolean().default(false),
});

export const updateSpotlightItemSchema = spotlightItemInputSchema
  .partial()
  .extend({
    id: z.string().trim().min(1),
  });

export const reorderSpotlightsSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1),
});

export const spotlightBoardSettingsSchema = z.object({
  rotationMs: z
    .number()
    .int()
    .min(spotlightConfig.minRotationMs)
    .max(spotlightConfig.maxRotationMs),
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid spotlight data",
    );
  }
  return result.data;
}

export function parseCreateSpotlight(input: unknown) {
  return parseOrThrow(spotlightItemInputSchema, input);
}

export function parseUpdateSpotlight(input: unknown) {
  return parseOrThrow(updateSpotlightItemSchema, input);
}

export function parseReorderSpotlights(input: unknown) {
  return parseOrThrow(reorderSpotlightsSchema, input);
}

export function parseSpotlightBoardSettings(input: unknown) {
  return parseOrThrow(spotlightBoardSettingsSchema, input);
}

export function parseSpotlightId(input: unknown) {
  return parseOrThrow(z.object({ id: z.string().trim().min(1) }), input).id;
}
