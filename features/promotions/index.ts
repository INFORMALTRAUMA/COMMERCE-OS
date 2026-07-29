/**
 * Feature: promotions
 * Coupons, discount rules, and pluggable commercial marketing modules.
 */
export const featureName = "promotions" as const;

export {
  listPromotions,
  getPromotion,
  createPromotion,
  updatePromotion,
  archivePromotion,
  applyCouponCode,
  recordPromotionRedemption,
  applyDiscountRule,
  computeDiscountAmount,
} from "./services";

export type {
  PromotionView,
  PromotionListResult,
  AppliedPromotion,
  DiscountType,
  PromotionStatus,
  PromotionKind,
  CheckoutPromotionState,
} from "./types";
