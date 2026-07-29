/**
 * Feature: payments
 * Owns provider-agnostic payment orchestration.
 * Stripe/Razorpay adapters implement PaymentProvider only — no business rules.
 */
export const featureName = "payments" as const;

export {
  createPaymentIntent,
  confirmPaymentSuccess,
  recordPaymentFailure,
  retryPayment,
  getPaymentStatus,
  assertPaymentsEnabled,
} from "./services";

export { resolvePaymentProvider } from "./providers/resolve-provider";
export { stripePaymentProvider } from "./providers/stripe.provider";
export { razorpayPaymentProvider } from "./providers/razorpay.provider";
export { mockPaymentProvider } from "./providers/mock.provider";

export {
  StripePaymentPanel,
  MockPaymentPanel,
  PaymentCheckoutPanel,
} from "./components";

export type {
  PaymentProvider,
  PaymentProviderId,
  ProviderPaymentIntent,
  ProviderIntentStatus,
  CreateProviderIntentInput,
  PaymentSessionView,
  PaymentResultView,
} from "./types";
