import type { OrderStatus } from "@/features/orders/types";
import { ValidationError } from "@/lib/errors";

/**
 * Single authority for order status transitions (Code Standards).
 * Payment capture uses PENDING_PAYMENT → PAID; admin drives fulfillment.
 */
const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["FULFILLING", "CANCELLED"],
  FULFILLING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function getAllowedTransitions(from: OrderStatus): OrderStatus[] {
  return [...TRANSITIONS[from]];
}

export function assertOrderStatusTransition(
  from: OrderStatus,
  to: OrderStatus,
): void {
  if (from === to) {
    return;
  }
  if (!TRANSITIONS[from].includes(to)) {
    throw new ValidationError(
      `Cannot transition order from ${from} to ${to}`,
    );
  }
}

export function isTerminalStatus(status: OrderStatus): boolean {
  return TRANSITIONS[status].length === 0;
}

export function canCustomerCancel(status: OrderStatus): boolean {
  return status === "PENDING_PAYMENT";
}

export function releasesReservedStockOnCancel(status: OrderStatus): boolean {
  return status === "PENDING_PAYMENT";
}
