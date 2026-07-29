import { env } from "@/config/env";
import { featureFlags } from "@/config/feature-flags";
import { mockPaymentProvider } from "@/features/payments/providers/mock.provider";
import {
  isRazorpayConfigured,
  razorpayPaymentProvider,
} from "@/features/payments/providers/razorpay.provider";
import {
  isStripeConfigured,
  stripePaymentProvider,
} from "@/features/payments/providers/stripe.provider";
import type { PaymentProvider, PaymentProviderId } from "@/features/payments/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("payments.resolve");

/**
 * Resolve the active payment provider from config.
 * Providers stay replaceable — service never imports Stripe/Razorpay SDKs directly.
 */
export function resolvePaymentProvider(): PaymentProvider {
  if (!featureFlags.payments) {
    throw new AppError("Payments are disabled", {
      code: "PAYMENTS_DISABLED",
      statusCode: 503,
    });
  }

  let preferred: PaymentProviderId = "stripe";
  try {
    preferred = env.server().PAYMENT_PROVIDER;
  } catch {
    preferred =
      (process.env.PAYMENT_PROVIDER as PaymentProviderId | undefined) ?? "stripe";
  }

  if (preferred === "mock") {
    if (process.env.NODE_ENV === "production") {
      throw new AppError("Mock payments are not allowed in production", {
        code: "PAYMENT_PROVIDER_MISCONFIGURED",
        statusCode: 503,
      });
    }
    log.warn("Using MOCK payment provider — no real charges");
    return mockPaymentProvider;
  }

  if (preferred === "razorpay") {
    try {
      if (!isRazorpayConfigured(env.server())) {
        throw new AppError("Razorpay credentials are missing", {
          code: "PAYMENT_PROVIDER_MISCONFIGURED",
          statusCode: 503,
        });
      }
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError("Razorpay credentials are missing", {
        code: "PAYMENT_PROVIDER_MISCONFIGURED",
        statusCode: 503,
      });
    }
    log.info("Using Razorpay payment provider");
    return razorpayPaymentProvider;
  }

  if (!isStripeConfigured()) {
    throw new AppError("Stripe credentials are missing", {
      code: "PAYMENT_PROVIDER_MISCONFIGURED",
      statusCode: 503,
    });
  }

  log.info("Using Stripe payment provider");
  return stripePaymentProvider;
}

export function getPublishableKeyForProvider(
  providerId: PaymentProviderId,
): string | null {
  if (providerId === "mock") {
    return "pk_mock_local";
  }
  if (providerId === "stripe") {
    try {
      return env.public().NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? null;
    } catch {
      return process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? null;
    }
  }
  // Razorpay uses key id as publishable equivalent
  try {
    return env.server().RAZORPAY_KEY_ID ?? null;
  } catch {
    return process.env.RAZORPAY_KEY_ID ?? null;
  }
}
