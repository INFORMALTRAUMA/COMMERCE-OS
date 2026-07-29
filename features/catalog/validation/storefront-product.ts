import { PAGINATION } from "@/config/constants";
import { z } from "zod";

export const storefrontSortSchema = z.enum([
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
]);

export const listPublicProductsSchema = z.object({
  query: z.string().trim().max(120).optional(),
  categorySlug: z
    .string()
    .trim()
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  sort: storefrontSortSchema.default("newest"),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .default(12),
});

export type ListPublicProductsSchema = z.infer<typeof listPublicProductsSchema>;
export type StorefrontSort = z.infer<typeof storefrontSortSchema>;

export function parseListPublicProducts(input: unknown): ListPublicProductsSchema {
  const parsed = listPublicProductsSchema.parse(input);
  if (
    parsed.minPrice !== undefined &&
    parsed.maxPrice !== undefined &&
    parsed.minPrice > parsed.maxPrice
  ) {
    return { ...parsed, maxPrice: parsed.minPrice };
  }
  return parsed;
}
