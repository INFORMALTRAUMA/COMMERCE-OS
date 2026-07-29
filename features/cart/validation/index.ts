import { z } from "zod";

import { cartConfig } from "@/config/cart.config";
import { ValidationError } from "@/lib/errors";

export const addCartItemSchema = z.object({
  variantId: z.string().cuid("Invalid variant"),
  quantity: z.coerce
    .number()
    .int()
    .min(1)
    .max(cartConfig.maxQuantityPerLine)
    .default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce
    .number()
    .int()
    .min(0)
    .max(cartConfig.maxQuantityPerLine),
});

export const migrateCartItemsSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().cuid(),
        quantity: z.coerce
          .number()
          .int()
          .min(1)
          .max(cartConfig.maxQuantityPerLine),
      }),
    )
    .max(cartConfig.maxLines),
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "Invalid cart request";
    throw new ValidationError(message);
  }
  return result.data;
}

export function parseAddCartItem(input: unknown) {
  return parseOrThrow(addCartItemSchema, input);
}

export function parseUpdateCartItem(input: unknown) {
  return parseOrThrow(updateCartItemSchema, input);
}

export function parseMigrateCartItems(input: unknown) {
  return parseOrThrow(migrateCartItemsSchema, input);
}
