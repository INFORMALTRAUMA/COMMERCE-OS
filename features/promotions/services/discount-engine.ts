import type {
  AppliedPromotion,
  CartLineEligibility,
  DiscountType,
  PromotionTargetType,
} from "@/features/promotions/types";

export type DiscountRuleInput = {
  promotionId: string;
  promotionName: string;
  couponCode: string | null;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount: number | null;
  minSubtotalAmount: number | null;
  targets: Array<{
    targetType: PromotionTargetType;
    productId: string | null;
    categoryId: string | null;
  }>;
};

/**
 * Pure discount calculator — no I/O. Future rules (BOGO, free shipping) can
 * extend this module without changing checkout plumbing.
 */
export function eligibleSubtotal(
  lines: CartLineEligibility[],
  targets: DiscountRuleInput["targets"],
): number {
  if (targets.length === 0 || targets.some((t) => t.targetType === "ALL")) {
    return lines.reduce((sum, line) => sum + line.lineTotalAmount, 0);
  }

  const productIds = new Set(
    targets
      .filter((t) => t.targetType === "PRODUCT" && t.productId)
      .map((t) => t.productId as string),
  );
  const categoryIds = new Set(
    targets
      .filter((t) => t.targetType === "CATEGORY" && t.categoryId)
      .map((t) => t.categoryId as string),
  );

  return lines.reduce((sum, line) => {
    const inProduct = productIds.has(line.productId);
    const inCategory = (line.categoryIds ?? []).some((id) =>
      categoryIds.has(id),
    );
    if (inProduct || inCategory) {
      return sum + line.lineTotalAmount;
    }
    return sum;
  }, 0);
}

export function computeDiscountAmount(input: {
  discountType: DiscountType;
  discountValue: number;
  eligibleSubtotalAmount: number;
  maxDiscountAmount: number | null;
}): number {
  if (input.eligibleSubtotalAmount <= 0) {
    return 0;
  }

  let amount =
    input.discountType === "PERCENT"
      ? Math.floor((input.eligibleSubtotalAmount * input.discountValue) / 10_000)
      : input.discountValue;

  amount = Math.min(amount, input.eligibleSubtotalAmount);
  if (input.maxDiscountAmount != null) {
    amount = Math.min(amount, input.maxDiscountAmount);
  }
  return Math.max(0, amount);
}

export function applyDiscountRule(
  rule: DiscountRuleInput,
  lines: CartLineEligibility[],
  cartSubtotalAmount: number,
): AppliedPromotion | null {
  if (
    rule.minSubtotalAmount != null &&
    cartSubtotalAmount < rule.minSubtotalAmount
  ) {
    return null;
  }

  const eligibleSubtotalAmount = eligibleSubtotal(lines, rule.targets);
  if (eligibleSubtotalAmount <= 0) {
    return null;
  }

  const discountAmount = computeDiscountAmount({
    discountType: rule.discountType,
    discountValue: rule.discountValue,
    eligibleSubtotalAmount,
    maxDiscountAmount: rule.maxDiscountAmount,
  });

  if (discountAmount <= 0) {
    return null;
  }

  return {
    promotionId: rule.promotionId,
    promotionName: rule.promotionName,
    couponCode: rule.couponCode,
    discountType: rule.discountType,
    discountValue: rule.discountValue,
    discountAmount,
    eligibleSubtotalAmount,
  };
}
