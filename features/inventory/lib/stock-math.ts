/**
 * Single source of truth for stock arithmetic.
 * No other module may reimplement these rules (Code Standards).
 */

export function availableStock(onHand: number, reserved: number): number {
  return onHand - reserved;
}

export function assertNonNegativeStock(
  onHand: number,
  reserved: number,
): void {
  if (onHand < 0) {
    throw new Error("On-hand stock cannot be negative");
  }
  if (reserved < 0) {
    throw new Error("Reserved stock cannot be negative");
  }
  if (reserved > onHand) {
    throw new Error("Reserved stock cannot exceed on-hand stock");
  }
}

export function applyOnHandDelta(
  onHand: number,
  reserved: number,
  delta: number,
): { onHand: number; reserved: number; available: number } {
  const nextOnHand = onHand + delta;
  assertNonNegativeStock(nextOnHand, reserved);
  return {
    onHand: nextOnHand,
    reserved,
    available: availableStock(nextOnHand, reserved),
  };
}

export function applyReserve(
  onHand: number,
  reserved: number,
  quantity: number,
): { onHand: number; reserved: number; available: number } {
  if (quantity <= 0) {
    throw new Error("Reserve quantity must be positive");
  }
  const available = availableStock(onHand, reserved);
  if (quantity > available) {
    throw new Error("Insufficient available stock to reserve");
  }
  const nextReserved = reserved + quantity;
  assertNonNegativeStock(onHand, nextReserved);
  return {
    onHand,
    reserved: nextReserved,
    available: availableStock(onHand, nextReserved),
  };
}

export function applyRelease(
  onHand: number,
  reserved: number,
  quantity: number,
): { onHand: number; reserved: number; available: number } {
  if (quantity <= 0) {
    throw new Error("Release quantity must be positive");
  }
  if (quantity > reserved) {
    throw new Error("Cannot release more than reserved stock");
  }
  const nextReserved = reserved - quantity;
  assertNonNegativeStock(onHand, nextReserved);
  return {
    onHand,
    reserved: nextReserved,
    available: availableStock(onHand, nextReserved),
  };
}

/** Commit reserved stock into a sale (reduces onHand and reserved). */
export function applySaleFromReserved(
  onHand: number,
  reserved: number,
  quantity: number,
): { onHand: number; reserved: number; available: number } {
  if (quantity <= 0) {
    throw new Error("Sale quantity must be positive");
  }
  if (quantity > reserved) {
    throw new Error("Cannot sell more than reserved stock");
  }
  const nextOnHand = onHand - quantity;
  const nextReserved = reserved - quantity;
  assertNonNegativeStock(nextOnHand, nextReserved);
  return {
    onHand: nextOnHand,
    reserved: nextReserved,
    available: availableStock(nextOnHand, nextReserved),
  };
}

export function isLowStock(
  onHand: number,
  reserved: number,
  threshold: number | null | undefined,
): boolean {
  if (threshold == null) {
    return false;
  }
  return availableStock(onHand, reserved) <= threshold;
}
