import { appConfig } from "@/config/app.config";

/**
 * Checkout configuration — shipping methods + tax rules (replaceable).
 * Payment providers stay in env; no gateway logic here.
 */
export const checkoutConfig = {
  defaultCountry: "IN",
  supportedCountries: ["IN"] as const,
  /** Tax applied on (subtotal + shipping) when exclusive. */
  tax: {
    /** Basis points — 1800 = 18%. */
    rateBps: 1800,
    label: "GST",
    inclusive: false,
  },
  /**
   * `kind` distinguishes methods that travel to the customer from collection in
   * person. Without it, anything ranking methods by price concludes that a
   * store's cheapest "delivery" is store pickup, and tells shoppers their goods
   * arrive free when in fact they must come and fetch them.
   */
  shippingMethods: [
    {
      id: "standard",
      kind: "delivery",
      label: "Standard shipping",
      description: "Delivered in 3–5 business days",
      amountMinor: 4900,
      estimatedDaysMin: 3,
      estimatedDaysMax: 5,
    },
    {
      id: "express",
      kind: "delivery",
      label: "Express shipping",
      description: "Delivered in 1–2 business days",
      amountMinor: 14900,
      estimatedDaysMin: 1,
      estimatedDaysMax: 2,
    },
    {
      id: "pickup",
      kind: "pickup",
      label: "Store pickup",
      description: "Collect from the store — free",
      amountMinor: 0,
      estimatedDaysMin: 0,
      estimatedDaysMax: 1,
    },
  ],
  currency: appConfig.defaultCurrency,
  /** Payment seam — gateways plug in later without changing checkout UI contracts. */
  payment: {
    mode: "deferred" as const,
    prepareMessage: "Secured checkout · Free returns for 14 days",
  },
} as const;

export type CheckoutConfig = typeof checkoutConfig;
export type ShippingMethodKind = "delivery" | "pickup";

export type ShippingMethodConfig = {
  id: string;
  /** Defaults to "delivery" for methods defined before this field existed. */
  kind?: ShippingMethodKind;
  label: string;
  description: string;
  amountMinor: number;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
};
