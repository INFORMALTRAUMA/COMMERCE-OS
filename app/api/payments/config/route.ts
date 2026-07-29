import { env } from "@/config/env";
import { featureFlags } from "@/config/feature-flags";
import type { PaymentProviderId } from "@/features/payments/types";
import { apiSuccess } from "@/lib/api";

/**
 * GET /api/payments/config — public payment capability (no secrets).
 */
export async function GET() {
  let provider: PaymentProviderId = "stripe";
  try {
    provider = env.server().PAYMENT_PROVIDER;
  } catch {
    provider =
      (process.env.PAYMENT_PROVIDER as PaymentProviderId | undefined) ?? "stripe";
  }

  let publishableKeyConfigured = false;
  if (provider === "mock") {
    publishableKeyConfigured = true;
  } else if (provider === "stripe") {
    publishableKeyConfigured = Boolean(
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
        (() => {
          try {
            return env.public().NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
          } catch {
            return false;
          }
        })(),
    );
  } else {
    publishableKeyConfigured = Boolean(process.env.RAZORPAY_KEY_ID);
  }

  return apiSuccess({
    enabled: featureFlags.payments,
    provider,
    publishableKeyConfigured,
  });
}
