export type PromotionStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED";
export type DiscountType = "PERCENT" | "FIXED";
export type PromotionKind = "COUPON" | "AUTOMATIC";
export type PromotionTargetType = "ALL" | "PRODUCT" | "CATEGORY";

export type PromotionTargetView = {
  id: string;
  targetType: PromotionTargetType;
  productId: string | null;
  categoryId: string | null;
};

export type PromotionView = {
  id: string;
  storeId: string;
  name: string;
  description: string | null;
  kind: PromotionKind;
  status: PromotionStatus;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount: number | null;
  startsAt: string | null;
  endsAt: string | null;
  usageLimit: number | null;
  usageCount: number;
  perCustomerLimit: number | null;
  minSubtotalAmount: number | null;
  stackable: boolean;
  priority: number;
  couponCode: string | null;
  targets: PromotionTargetView[];
  createdAt: string;
  updatedAt: string;
};

export type PromotionListResult = {
  items: PromotionView[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type CartLineEligibility = {
  productId: string;
  lineTotalAmount: number;
  categoryIds?: string[];
};

export type AppliedPromotion = {
  promotionId: string;
  promotionName: string;
  couponCode: string | null;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  eligibleSubtotalAmount: number;
};

export type CheckoutPromotionState = {
  applied: AppliedPromotion | null;
  error: string | null;
};
