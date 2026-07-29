import type { PaymentProvider } from "@/features/payments/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("payments.razorpay");

function notImplemented(): never {
  log.warn("Razorpay provider called but not implemented");
  throw new AppError(
    "Razorpay is selected but not implemented yet. Switch PAYMENT_PROVIDER to stripe or implement the Razorpay adapter.",
    { code: "PAYMENT_PROVIDER_UNAVAILABLE", statusCode: 503 },
  );
}

/**
 * Razorpay adapter placeholder — same PaymentProvider surface as Stripe.
 * Implement Orders API calls here later; keep business rules in payment.service.
 */
export const razorpayPaymentProvider: PaymentProvider = {
  id: "razorpay",

  async createIntent() {
    notImplemented();
  },

  async retrieveIntent() {
    notImplemented();
  },

  async cancelIntent() {
    notImplemented();
  },
};

export function isRazorpayConfigured(envLike: {
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
}): boolean {
  return Boolean(envLike.RAZORPAY_KEY_ID && envLike.RAZORPAY_KEY_SECRET);
}
