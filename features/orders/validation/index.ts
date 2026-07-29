import { PAGINATION } from "@/config/constants";
import type { OrderStatus } from "@/features/orders/types";
import { z } from "zod";

export const orderIdSchema = z.string().cuid("Invalid order id");

export const orderStatusSchema = z.enum([
  "PENDING_PAYMENT",
  "PAID",
  "FULFILLING",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
]);

export const listOrdersSchema = z.object({
  query: z.string().trim().max(120).optional(),
  status: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    orderStatusSchema.optional(),
  ),
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  note: z.string().trim().max(500).optional(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export type ListOrdersSchema = z.infer<typeof listOrdersSchema>;
export type UpdateOrderStatusSchema = z.infer<typeof updateOrderStatusSchema>;
export type CancelOrderSchema = z.infer<typeof cancelOrderSchema>;

export function parseListOrders(input: unknown): ListOrdersSchema {
  return listOrdersSchema.parse(input);
}

export function parseUpdateOrderStatus(input: unknown): UpdateOrderStatusSchema {
  return updateOrderStatusSchema.parse(input);
}

export function parseCancelOrder(input: unknown): CancelOrderSchema {
  return cancelOrderSchema.parse(input);
}

export function parseOrderId(input: unknown): string {
  return orderIdSchema.parse(input);
}

export function isOrderStatus(value: string): value is OrderStatus {
  return orderStatusSchema.safeParse(value).success;
}

export const shipOrderSchema = z.object({
  trackingNumber: z
    .string()
    .trim()
    .min(4, "Enter a tracking number")
    .max(64),
  carrier: z
    .string()
    .trim()
    .max(80)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  trackingUrl: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.string().trim().url("Enter a valid tracking URL").optional(),
  ),
  provider: z
    .enum(["manual", "delhivery", "shiprocket"])
    .optional()
    .default("manual"),
});

export const publicTrackLookupSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(6, "Enter your order number")
    .max(40),
  email: z.string().trim().email("Enter the email used at checkout").max(160),
});

export const syncShipmentSchema = z.object({}).optional().default({});

export type ShipOrderSchema = z.infer<typeof shipOrderSchema>;
export type PublicTrackLookupSchema = z.infer<typeof publicTrackLookupSchema>;

export function parseShipOrder(input: unknown): ShipOrderSchema {
  return shipOrderSchema.parse(input);
}

export function parsePublicTrackLookup(input: unknown): PublicTrackLookupSchema {
  return publicTrackLookupSchema.parse(input);
}

export function parseSyncShipment(input: unknown) {
  return syncShipmentSchema.parse(input ?? {});
}
