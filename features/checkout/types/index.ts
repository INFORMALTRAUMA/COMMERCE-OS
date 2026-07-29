import type { CartLineView, CartView } from "@/features/cart/types";
import type { CheckoutMoneySummary } from "@/features/checkout/lib/pricing";
import type { PaymentPreparation } from "@/features/checkout/lib/payment-seam";
import type { OrderView } from "@/features/orders/types";
import type { AppliedPromotion } from "@/features/promotions/types";
import type { ShippingMethodConfig } from "@/config/checkout.config";

export type CheckoutPreview = {
  cart: CartView;
  shippingMethods: ShippingMethodConfig[];
  selectedShippingMethodId: string;
  summary: CheckoutMoneySummary;
  issues: string[];
  canPlaceOrder: boolean;
  promotion: AppliedPromotion | null;
  couponError: string | null;
};

export type PlaceCheckoutResult = {
  order: OrderView;
  payment: PaymentPreparation;
};

export type { CheckoutMoneySummary, PaymentPreparation };

export type CheckoutLineIssue = {
  variantId: string;
  message: string;
};

export function collectCartIssues(lines: CartLineView[]): string[] {
  const issues: string[] = [];
  if (lines.length === 0) {
    issues.push("Your cart is empty");
  }
  for (const line of lines) {
    if (!line.isAvailable) {
      issues.push(`${line.productName} is unavailable`);
    } else if (line.issues[0]) {
      issues.push(`${line.productName}: ${line.issues[0]}`);
    }
  }
  return issues;
}
