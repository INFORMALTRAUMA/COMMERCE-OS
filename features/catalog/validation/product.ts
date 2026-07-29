import { z } from "zod";

import { PAGINATION } from "@/config/constants";

export const productStatusSchema = z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]);

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens")
    .optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  status: productStatusSchema.default("DRAFT"),
  priceAmount: z
    .number()
    .int("Price must be a whole number in minor units")
    .min(0, "Price cannot be negative"),
  compareAtAmount: z
    .number()
    .int()
    .min(0)
    .nullable()
    .optional(),
  sku: z.string().trim().max(64).nullable().optional(),
  categoryIds: z.array(z.string().cuid()).max(50).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const listProductsSchema = z.object({
  query: z.string().trim().max(120).optional(),
  status: productStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
});

export const productIdSchema = z.string().cuid("Invalid product id");

export type CreateProductSchema = z.infer<typeof createProductSchema>;
export type UpdateProductSchema = z.infer<typeof updateProductSchema>;
export type ListProductsSchema = z.infer<typeof listProductsSchema>;

export function parseCreateProduct(input: unknown): CreateProductSchema {
  return createProductSchema.parse(input);
}

export function parseUpdateProduct(input: unknown): UpdateProductSchema {
  return updateProductSchema.parse(input);
}

export function parseListProducts(input: unknown): ListProductsSchema {
  return listProductsSchema.parse(input);
}
