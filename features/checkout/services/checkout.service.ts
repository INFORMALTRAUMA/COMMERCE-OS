import { checkoutConfig } from "@/config/checkout.config";
import { featureFlags } from "@/config/feature-flags";
import { clearCart, getCart } from "@/features/cart/services";
import {
  preparePaymentForOrder,
} from "@/features/checkout/lib/payment-seam";
import {
  buildCheckoutMoneySummary,
  commerceToPricingContext,
  listShippingMethods,
} from "@/features/checkout/lib/pricing";
import {
  collectCartIssues,
  type CheckoutPreview,
  type PlaceCheckoutResult,
} from "@/features/checkout/types";
import {
  parseCheckoutPreview,
  parsePlaceCheckout,
} from "@/features/checkout/validation";
import { getAuthenticatedIdentity } from "@/features/identity/services";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import {
  releaseStockForOrder,
  reserveStockForOrder,
} from "@/features/inventory/services";
import { createOrder, getOrderById } from "@/features/orders/services";
import {
  applyCouponCode,
  recordPromotionRedemption,
} from "@/features/promotions/services";
import type { AppliedPromotion } from "@/features/promotions/types";
import { resolveCommerceSettings } from "@/features/settings/services";
import { AppError, ValidationError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("checkout.service");

async function resolveAppliedCoupon(input: {
  storeId: string;
  couponCode?: string;
  lines: CheckoutPreview["cart"]["lines"];
  subtotalAmount: number;
  userId?: string | null;
}): Promise<{ applied: AppliedPromotion | null; couponError: string | null }> {
  if (!input.couponCode) {
    return { applied: null, couponError: null };
  }
  if (!featureFlags.promotions && !featureFlags.marketingEngine) {
    return { applied: null, couponError: "Promotions are disabled" };
  }
  try {
    const applied = await applyCouponCode({
      storeId: input.storeId,
      code: input.couponCode,
      lines: input.lines,
      cartSubtotalAmount: input.subtotalAmount,
      userId: input.userId,
    });
    return { applied, couponError: null };
  } catch (error) {
    if (error instanceof AppError) {
      return { applied: null, couponError: error.message };
    }
    throw error;
  }
}

/**
 * Build checkout preview from current cart + shipping + optional coupon.
 */
export async function getCheckoutPreview(
  input: unknown = {},
): Promise<CheckoutPreview> {
  const filters = parseCheckoutPreview(input);
  const cart = await getCart();
  const identity = await getAuthenticatedIdentity();
  const storeId = identity
    ? identity.membership.store.id
    : (await ensureDeploymentStore()).id;
  const commerce = await resolveCommerceSettings(storeId);
  const pricing = commerceToPricingContext(commerce);
  const shippingMethodId =
    filters.shippingMethodId ?? commerce.defaultShippingMethodId;

  const { applied, couponError } = await resolveAppliedCoupon({
    storeId,
    couponCode: filters.couponCode,
    lines: cart.lines,
    subtotalAmount: cart.totals.subtotalAmount,
    userId: identity?.user.id ?? null,
  });

  const summary = buildCheckoutMoneySummary({
    subtotalAmount: cart.totals.subtotalAmount,
    shippingMethodId,
    discountAmount: applied?.discountAmount ?? 0,
    commerce: pricing,
  });

  if (!summary) {
    throw new ValidationError("Invalid shipping method");
  }

  const issues = collectCartIssues(cart.lines);

  return {
    cart,
    shippingMethods: listShippingMethods(pricing.shippingMethods),
    selectedShippingMethodId: shippingMethodId,
    summary,
    issues,
    canPlaceOrder: issues.length === 0 && cart.lines.length > 0,
    promotion: applied,
    couponError,
  };
}

/**
 * Place order from cart — creates Order, reserves stock, clears cart.
 * Payment gateway intentionally deferred via payment seam.
 */
export async function placeCheckout(input: unknown): Promise<PlaceCheckoutResult> {
  const data = parsePlaceCheckout(input);
  const cart = await getCart();
  const issues = collectCartIssues(cart.lines);
  if (issues.length > 0) {
    throw new ValidationError(issues[0] ?? "Cart cannot be checked out");
  }

  const identity = await getAuthenticatedIdentity();
  const store = identity
    ? { id: identity.membership.store.id }
    : await ensureDeploymentStore();
  const commerce = await resolveCommerceSettings(store.id);
  const pricing = commerceToPricingContext(commerce);

  let applied: AppliedPromotion | null = null;
  if (data.couponCode) {
    applied = await applyCouponCode({
      storeId: store.id,
      code: data.couponCode,
      lines: cart.lines,
      cartSubtotalAmount: cart.totals.subtotalAmount,
      userId: identity?.user.id ?? null,
    });
  }

  const summary = buildCheckoutMoneySummary({
    subtotalAmount: cart.totals.subtotalAmount,
    shippingMethodId: data.shippingMethodId,
    discountAmount: applied?.discountAmount ?? 0,
    commerce: pricing,
  });
  if (!summary) {
    throw new ValidationError("Invalid shipping method");
  }

  const shipping = {
    fullName: data.shipping.fullName,
    line1: data.shipping.line1,
    line2: data.shipping.line2 || null,
    city: data.shipping.city,
    state: data.shipping.state,
    postalCode: data.shipping.postalCode,
    country: data.shipping.country,
  };

  const billing = data.billingSameAsShipping
    ? shipping
    : {
        fullName: data.billing!.fullName,
        line1: data.billing!.line1,
        line2: data.billing!.line2 || null,
        city: data.billing!.city,
        state: data.billing!.state,
        postalCode: data.billing!.postalCode,
        country: data.billing!.country,
      };

  const order = await createOrder({
    storeId: store.id,
    userId: identity?.user.id ?? null,
    email: data.email,
    phone: data.phone ?? null,
    shippingMethodId: summary.shippingMethod.id,
    shippingMethodLabel: summary.shippingMethod.label,
    shippingAmount: summary.shippingAmount,
    taxAmount: summary.taxAmount,
    subtotalAmount: summary.subtotalAmount,
    discountAmount: summary.discountAmount,
    couponCode: applied?.couponCode ?? null,
    promotionId: applied?.promotionId ?? null,
    promotionName: applied?.promotionName ?? null,
    totalAmount: summary.totalAmount,
    currency: summary.currency,
    shipping,
    billingSameAsShipping: data.billingSameAsShipping,
    billing,
    customerNote: data.customerNote ?? null,
    estimatedDaysMin: summary.shippingMethod.estimatedDaysMin,
    estimatedDaysMax: summary.shippingMethod.estimatedDaysMax,
    items: cart.lines.map((line) => ({
      productId: line.productId,
      variantId: line.variantId,
      productName: line.productName,
      productSlug: line.productSlug,
      variantName: line.variantName,
      sku: line.sku,
      quantity: line.quantity,
      unitPriceAmount: line.unitPriceAmount,
      lineTotalAmount: line.lineTotalAmount,
      imageUrl: line.imageUrl,
    })),
  });

  if (applied) {
    try {
      await recordPromotionRedemption({
        storeId: store.id,
        orderId: order.id,
        userId: identity?.user.id ?? null,
        applied,
      });
    } catch (error) {
      log.error(
        { err: error, orderId: order.id },
        "Failed to record promotion redemption",
      );
      throw error;
    }
  }

  const reserved: Array<{ variantId: string; quantity: number }> = [];
  try {
    for (const line of cart.lines) {
      await reserveStockForOrder({
        storeId: store.id,
        variantId: line.variantId,
        quantity: line.quantity,
        orderId: order.id,
        createdByUserId: identity?.user.id ?? null,
      });
      reserved.push({ variantId: line.variantId, quantity: line.quantity });
    }
  } catch (error) {
    for (const entry of reserved) {
      try {
        await releaseStockForOrder({
          storeId: store.id,
          variantId: entry.variantId,
          quantity: entry.quantity,
          orderId: order.id,
          createdByUserId: identity?.user.id ?? null,
        });
      } catch (releaseError) {
        log.error(
          { err: releaseError, variantId: entry.variantId },
          "Failed to roll back stock reserve",
        );
      }
    }
    throw error;
  }

  await clearCart();

  const payment = preparePaymentForOrder({
    orderId: order.id,
    orderNumber: order.orderNumber,
    amount: order.totalAmount,
    currency: order.currency,
    message: checkoutConfig.payment.prepareMessage,
  });

  log.info(
    {
      orderId: order.id,
      orderNumber: order.orderNumber,
      total: order.totalAmount,
      discount: summary.discountAmount,
    },
    "Checkout placed — awaiting payment integration",
  );

  return { order, payment };
}

export async function getCheckoutOrder(orderId: string) {
  const identity = await getAuthenticatedIdentity();
  const store = identity
    ? { id: identity.membership.store.id }
    : await ensureDeploymentStore();
  return getOrderById(store.id, orderId);
}
