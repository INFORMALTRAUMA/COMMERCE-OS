import { checkoutConfig } from "@/config/checkout.config";
import type { ShippingMethodConfig } from "@/config/checkout.config";
import type { ResolvedCommerceSettings } from "@/features/settings/types";

export type TaxBreakdown = {
  label: string;
  rateBps: number;
  taxableAmount: number;
  taxAmount: number;
  inclusive: boolean;
};

export type CheckoutMoneySummary = {
  currency: string;
  subtotalAmount: number;
  shippingAmount: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  tax: TaxBreakdown;
  shippingMethod: ShippingMethodConfig;
};

export type CommercePricingContext = {
  currency: string;
  tax: ResolvedCommerceSettings["tax"];
  shippingMethods: ShippingMethodConfig[];
  freeShippingMinAmount: number | null;
};

export function commerceToPricingContext(
  commerce: ResolvedCommerceSettings,
): CommercePricingContext {
  return {
    currency: commerce.currency,
    tax: commerce.tax,
    freeShippingMinAmount: commerce.freeShippingMinAmount,
    shippingMethods: commerce.shippingMethods
      .filter((method) => method.enabled)
      .map((method) => ({
        id: method.id,
        label: method.label,
        description: method.description,
        amountMinor: method.amountMinor,
        estimatedDaysMin: method.estimatedDaysMin,
        estimatedDaysMax: method.estimatedDaysMax,
      })),
  };
}

/**
 * Resolve a shipping method from a pricing context (or platform defaults).
 */
export function getShippingMethod(
  shippingMethodId: string,
  methods: ShippingMethodConfig[] = [
    ...checkoutConfig.shippingMethods,
  ] as ShippingMethodConfig[],
): ShippingMethodConfig | undefined {
  return methods.find((method) => method.id === shippingMethodId);
}

export function listShippingMethods(
  methods?: ShippingMethodConfig[],
): ShippingMethodConfig[] {
  return [...(methods ?? ([...checkoutConfig.shippingMethods] as ShippingMethodConfig[]))];
}

/**
 * Tax calculator — config or store overrides.
 */
export function calculateTax(
  subtotalAmount: number,
  shippingAmount: number,
  taxConfig: ResolvedCommerceSettings["tax"] = checkoutConfig.tax,
): TaxBreakdown {
  const { rateBps, label, inclusive } = taxConfig;
  const taxableAmount = subtotalAmount + shippingAmount;
  if (inclusive) {
    const taxAmount = Math.round((taxableAmount * rateBps) / (10_000 + rateBps));
    return {
      label,
      rateBps,
      taxableAmount,
      taxAmount,
      inclusive: true,
    };
  }
  const taxAmount = Math.round((taxableAmount * rateBps) / 10_000);
  return {
    label,
    rateBps,
    taxableAmount,
    taxAmount,
    inclusive: false,
  };
}

export function buildCheckoutMoneySummary(input: {
  subtotalAmount: number;
  shippingMethodId: string;
  discountAmount?: number;
  commerce?: CommercePricingContext;
}): CheckoutMoneySummary | null {
  const methods =
    input.commerce?.shippingMethods ??
    ([...checkoutConfig.shippingMethods] as ShippingMethodConfig[]);
  const shippingMethod = getShippingMethod(input.shippingMethodId, methods);
  if (!shippingMethod) {
    return null;
  }

  const discountAmount = input.discountAmount ?? 0;
  const discountedSubtotal = Math.max(0, input.subtotalAmount - discountAmount);
  const freeThreshold = input.commerce?.freeShippingMinAmount ?? null;
  const shippingAmount =
    freeThreshold != null && discountedSubtotal >= freeThreshold
      ? 0
      : shippingMethod.amountMinor;

  const tax = calculateTax(
    discountedSubtotal,
    shippingAmount,
    input.commerce?.tax ?? checkoutConfig.tax,
  );
  const totalAmount = tax.inclusive
    ? discountedSubtotal + shippingAmount
    : discountedSubtotal + shippingAmount + tax.taxAmount;

  return {
    currency: input.commerce?.currency ?? checkoutConfig.currency,
    subtotalAmount: input.subtotalAmount,
    shippingAmount,
    taxAmount: tax.taxAmount,
    discountAmount,
    totalAmount,
    tax,
    shippingMethod: {
      ...shippingMethod,
      amountMinor: shippingAmount,
    },
  };
}
