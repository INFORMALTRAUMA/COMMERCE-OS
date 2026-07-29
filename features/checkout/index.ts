/**
 * Feature: checkout
 * Owns checkout flow, address/shipping/tax validation, and payment preparation seam.
 * Orders owns persistence; Inventory owns stock reserve; payments gateway deferred.
 */
export const featureName = "checkout" as const;

export {
  getCheckoutPreview,
  placeCheckout,
  getCheckoutOrder,
} from "./services";

export { CheckoutForm, CheckoutConfirmation } from "./components";

export {
  calculateTax,
  buildCheckoutMoneySummary,
  listShippingMethods,
  getShippingMethod,
} from "./lib/pricing";

export { preparePaymentForOrder } from "./lib/payment-seam";

export type {
  CheckoutPreview,
  PlaceCheckoutResult,
  CheckoutMoneySummary,
  PaymentPreparation,
} from "./types";
