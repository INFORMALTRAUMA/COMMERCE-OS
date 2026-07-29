import { describe, expect, it } from "vitest";

import {
  calculateCartTotals,
  lineTotal,
} from "@/features/cart/lib/calculations";
import type { CartLineView } from "@/features/cart/types";

function line(partial: Partial<CartLineView> & Pick<CartLineView, "quantity" | "unitPriceAmount">): CartLineView {
  return {
    id: "1",
    productId: "p1",
    productName: "Tee",
    productSlug: "tee",
    variantId: "v1",
    variantName: "Default",
    sku: null,
    compareAtAmount: null,
    lineTotalAmount: lineTotal(partial.unitPriceAmount, partial.quantity),
    imageUrl: null,
    isAvailable: true,
    maxQuantity: 10,
    issues: [],
    ...partial,
  };
}

describe("lineTotal", () => {
  it("multiplies price and quantity", () => {
    expect(lineTotal(2500, 3)).toBe(7500);
  });
});

describe("calculateCartTotals", () => {
  it("sums quantities and money", () => {
    const totals = calculateCartTotals([
      line({ quantity: 2, unitPriceAmount: 1000 }),
      line({
        id: "2",
        variantId: "v2",
        quantity: 1,
        unitPriceAmount: 500,
        compareAtAmount: 800,
        lineTotalAmount: 500,
      }),
    ]);
    expect(totals.itemCount).toBe(3);
    expect(totals.lineCount).toBe(2);
    expect(totals.subtotalAmount).toBe(2500);
    expect(totals.compareAtSavingsAmount).toBe(300);
    expect(totals.totalAmount).toBe(2500);
  });
});
