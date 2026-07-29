import { describe, expect, it } from "vitest";

import {
  buildCheckoutMoneySummary,
  calculateTax,
} from "@/features/checkout/lib/pricing";

describe("calculateTax", () => {
  it("applies exclusive GST on subtotal + shipping", () => {
    const tax = calculateTax(10_000, 4900);
    expect(tax.rateBps).toBe(1800);
    expect(tax.taxAmount).toBe(Math.round((14_900 * 1800) / 10_000));
  });
});

describe("buildCheckoutMoneySummary", () => {
  it("builds totals for standard shipping", () => {
    const summary = buildCheckoutMoneySummary({
      subtotalAmount: 10_000,
      shippingMethodId: "standard",
    });
    expect(summary).not.toBeNull();
    expect(summary!.shippingAmount).toBe(4900);
    expect(summary!.totalAmount).toBe(
      10_000 + 4900 + summary!.taxAmount,
    );
  });
});
