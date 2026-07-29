import { appConfig } from "@/config/app.config";
import type { CartLineView, CartTotals } from "@/features/cart/types";

/**
 * Cart money math — single place for totals (Code Standards).
 */
export function calculateCartTotals(
  lines: CartLineView[],
  currency: string = appConfig.defaultCurrency,
): CartTotals {
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotalAmount = lines.reduce(
    (sum, line) => sum + line.lineTotalAmount,
    0,
  );
  const compareAtSavingsAmount = lines.reduce((sum, line) => {
    if (
      line.compareAtAmount != null &&
      line.compareAtAmount > line.unitPriceAmount
    ) {
      return (
        sum + (line.compareAtAmount - line.unitPriceAmount) * line.quantity
      );
    }
    return sum;
  }, 0);

  return {
    currency,
    itemCount,
    lineCount: lines.length,
    subtotalAmount,
    compareAtSavingsAmount,
    totalAmount: subtotalAmount,
  };
}

export function lineTotal(unitPriceAmount: number, quantity: number): number {
  return unitPriceAmount * quantity;
}
