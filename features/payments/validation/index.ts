import { z } from "zod";

import { ValidationError } from "@/lib/errors";

export const orderIdPaymentSchema = z.object({
  orderId: z.string().cuid("Invalid order"),
});

export const confirmPaymentSchema = z.object({
  orderId: z.string().cuid("Invalid order"),
  paymentIntentId: z.string().trim().min(3).max(200).optional(),
});

export const failPaymentSchema = z.object({
  orderId: z.string().cuid("Invalid order"),
  reason: z.string().trim().max(500).optional(),
  paymentIntentId: z.string().trim().min(3).max(200).optional(),
});

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid payment request",
    );
  }
  return result.data;
}

export function parseOrderIdPayment(input: unknown) {
  return parseOrThrow(orderIdPaymentSchema, input);
}

export function parseConfirmPayment(input: unknown) {
  return parseOrThrow(confirmPaymentSchema, input);
}

export function parseFailPayment(input: unknown) {
  return parseOrThrow(failPaymentSchema, input);
}
