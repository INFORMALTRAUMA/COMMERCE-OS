import Stripe from "stripe";

import { env } from "@/config/env";
import type {
  CreateProviderIntentInput,
  PaymentProvider,
  ProviderIntentStatus,
  ProviderPaymentIntent,
} from "@/features/payments/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("payments.stripe");

function getStripeClient(): Stripe {
  const secret = env.server().STRIPE_SECRET_KEY;
  if (!secret) {
    throw new AppError("Stripe is not configured", {
      code: "PAYMENT_PROVIDER_MISCONFIGURED",
      statusCode: 503,
    });
  }
  return new Stripe(secret, {
    apiVersion: "2026-06-24.dahlia",
    typescript: true,
  });
}

function mapStripeStatus(
  status: Stripe.PaymentIntent.Status,
): ProviderIntentStatus {
  switch (status) {
    case "requires_payment_method":
    case "requires_confirmation":
      return "requires_payment_method";
    case "requires_action":
      return "requires_action";
    case "processing":
      return "processing";
    case "succeeded":
      return "succeeded";
    case "canceled":
      return "cancelled";
    case "requires_capture":
      return "processing";
    default:
      return "failed";
  }
}

function toProviderIntent(intent: Stripe.PaymentIntent): ProviderPaymentIntent {
  return {
    provider: "stripe",
    externalId: intent.id,
    clientSecret: intent.client_secret,
    status: mapStripeStatus(intent.status),
    rawStatus: intent.status,
  };
}

/**
 * Stripe adapter — thin API wrapper only (no order/inventory logic).
 */
export const stripePaymentProvider: PaymentProvider = {
  id: "stripe",

  async createIntent(input: CreateProviderIntentInput) {
    const stripe = getStripeClient();
    log.info(
      { amount: input.amountMinor, currency: input.currency },
      "Creating Stripe payment intent",
    );

    const intent = await stripe.paymentIntents.create(
      {
        amount: input.amountMinor,
        currency: input.currency.toLowerCase(),
        automatic_payment_methods: { enabled: true },
        metadata: input.metadata,
        receipt_email: input.customerEmail,
        description: input.description,
      },
      { idempotencyKey: input.idempotencyKey },
    );

    return toProviderIntent(intent);
  },

  async retrieveIntent(externalId: string) {
    const stripe = getStripeClient();
    const intent = await stripe.paymentIntents.retrieve(externalId);
    return toProviderIntent(intent);
  },

  async cancelIntent(externalId: string) {
    const stripe = getStripeClient();
    const intent = await stripe.paymentIntents.cancel(externalId);
    return toProviderIntent(intent);
  },
};

export function isStripeConfigured(): boolean {
  try {
    return Boolean(env.server().STRIPE_SECRET_KEY);
  } catch {
    return Boolean(process.env.STRIPE_SECRET_KEY);
  }
}

export function getStripePublishableKey(): string | null {
  try {
    return env.public().NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? null;
  } catch {
    return process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? null;
  }
}
