import { PAGINATION } from "@/config/constants";
import { z } from "zod";

export const categoryIdSchema = z.string().cuid("Invalid category id");

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(140)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens",
    )
    .optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  parentId: z.string().cuid().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

export const listCategoriesSchema = z.object({
  query: z.string().trim().max(120).optional(),
  parentId: z.union([z.string().cuid(), z.literal("root")]).optional(),
  isActive: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((value) => {
      if (value === undefined) return undefined;
      if (typeof value === "boolean") return value;
      return value === "true";
    }),
  includeDeleted: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((value) => {
      if (value === undefined) return false;
      if (typeof value === "boolean") return value;
      return value === "true";
    }),
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
});

export const reorderCategoriesSchema = z.object({
  parentId: z.string().cuid().nullable(),
  orderedIds: z.array(z.string().cuid()).min(1),
});

export const setProductCategoriesSchema = z.object({
  categoryIds: z.array(z.string().cuid()).max(50),
});

export type CreateCategorySchema = z.infer<typeof createCategorySchema>;
export type UpdateCategorySchema = z.infer<typeof updateCategorySchema>;
export type ListCategoriesSchema = z.infer<typeof listCategoriesSchema>;
export type ReorderCategoriesSchema = z.infer<typeof reorderCategoriesSchema>;

export function parseCreateCategory(input: unknown): CreateCategorySchema {
  return createCategorySchema.parse(input);
}

export function parseUpdateCategory(input: unknown): UpdateCategorySchema {
  return updateCategorySchema.parse(input);
}

export function parseListCategories(input: unknown): ListCategoriesSchema {
  return listCategoriesSchema.parse(input);
}

export function parseReorderCategories(
  input: unknown,
): ReorderCategoriesSchema {
  return reorderCategoriesSchema.parse(input);
}

export function parseSetProductCategories(input: unknown): {
  categoryIds: string[];
} {
  return setProductCategoriesSchema.parse(input);
}
