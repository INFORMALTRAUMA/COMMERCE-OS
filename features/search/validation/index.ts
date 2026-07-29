import { z } from "zod";

import { searchConfig } from "@/config/search.config";
import { ValidationError } from "@/lib/errors";

export const searchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(searchConfig.minQueryLength, "Enter a search term")
    .max(searchConfig.maxQueryLength),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(searchConfig.maxPageSize)
    .optional(),
  categorySlug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
});

export const suggestQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(searchConfig.minQueryLength, "Enter a search term")
    .max(searchConfig.maxQueryLength),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(searchConfig.suggestLimit)
    .optional(),
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "Invalid search request";
    throw new ValidationError(message);
  }
  return result.data;
}

export function parseSearchQuery(input: unknown) {
  const raw =
    input && typeof input === "object"
      ? {
          ...(input as Record<string, unknown>),
          categorySlug:
            (input as { categorySlug?: string | null }).categorySlug ||
            undefined,
        }
      : input;

  const parsed = parseOrThrow(searchQuerySchema, raw);
  let minPrice = parsed.minPrice;
  let maxPrice = parsed.maxPrice;
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  return {
    query: parsed.q,
    page: parsed.page,
    pageSize: parsed.pageSize,
    categorySlug: parsed.categorySlug,
    minPrice,
    maxPrice,
  };
}

export function parseSuggestQuery(input: unknown) {
  const parsed = parseOrThrow(suggestQuerySchema, input);
  return {
    query: parsed.q,
    limit: parsed.limit ?? searchConfig.suggestLimit,
  };
}
