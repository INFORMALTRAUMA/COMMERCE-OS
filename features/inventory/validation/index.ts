import { PAGINATION } from "@/config/constants";
import { z } from "zod";

export const inventoryItemIdSchema = z.string().cuid("Invalid inventory id");
export const variantIdSchema = z.string().cuid("Invalid variant id");
export const warehouseIdSchema = z.string().cuid("Invalid warehouse id");

export const listInventorySchema = z.object({
  query: z.string().trim().max(120).optional(),
  warehouseId: z.string().cuid().optional(),
  lowStockOnly: z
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

export const adjustStockSchema = z.object({
  quantityChange: z
    .number()
    .int("Quantity must be a whole number")
    .refine((value) => value !== 0, "Quantity change cannot be zero"),
  reason: z.string().trim().min(1, "Reason is required").max(500),
  type: z
    .enum(["ADJUSTMENT", "RECEIPT", "RETURN"])
    .default("ADJUSTMENT"),
});

export const setStockSchema = z.object({
  onHand: z.number().int().min(0, "On-hand cannot be negative"),
  reason: z.string().trim().min(1, "Reason is required").max(500),
});

export const updateInventorySettingsSchema = z.object({
  lowStockThreshold: z.number().int().min(0).nullable().optional(),
  trackInventory: z.boolean().optional(),
});

export const reserveStockSchema = z.object({
  quantity: z.number().int().positive(),
  referenceType: z.string().trim().min(1).max(64).optional(),
  referenceId: z.string().trim().min(1).max(64).optional(),
  reason: z.string().trim().max(500).optional(),
});

export const releaseStockSchema = reserveStockSchema;

export type ListInventorySchema = z.infer<typeof listInventorySchema>;
export type AdjustStockSchema = z.infer<typeof adjustStockSchema>;
export type SetStockSchema = z.infer<typeof setStockSchema>;
export type UpdateInventorySettingsSchema = z.infer<
  typeof updateInventorySettingsSchema
>;

export function parseListInventory(input: unknown): ListInventorySchema {
  return listInventorySchema.parse(input);
}

export function parseAdjustStock(input: unknown): AdjustStockSchema {
  return adjustStockSchema.parse(input);
}

export function parseSetStock(input: unknown): SetStockSchema {
  return setStockSchema.parse(input);
}

export function parseUpdateInventorySettings(
  input: unknown,
): UpdateInventorySettingsSchema {
  return updateInventorySettingsSchema.parse(input);
}

export function parseReserveStock(input: unknown) {
  return reserveStockSchema.parse(input);
}

export function parseReleaseStock(input: unknown) {
  return releaseStockSchema.parse(input);
}
