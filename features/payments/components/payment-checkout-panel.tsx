"use client";

import { useQuery } from "@tanstack/react-query";

import { Spinner } from "@/components/ui/spinner";
import { featureFlags } from "@/config/feature-flags";
import { MockPaymentPanel } from "@/features/payments/components/mock-payment-panel";
import { StripePaymentPanel } from "@/features/payments/components/stripe-payment-panel";
import type { PaymentProviderId } from "@/features/payments/types";

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
};

type PaymentConfig = {
  enabled: boolean;
  provider: PaymentProviderId;
  publishableKeyConfigured: boolean;
};

type PaymentCheckoutPanelProps = {
  orderId: string;
  onPaid: () => void;
};

async function fetchPaymentConfig(): Promise<PaymentConfig> {
  const response = await fetch("/api/payments/config", {
    credentials: "include",
  });
  const payload = (await response.json()) as ApiEnvelope<PaymentConfig>;
  if (!payload.success || !payload.data) {
    throw new Error(payload.error?.message ?? "Payments unavailable");
  }
  return payload.data;
}

/**
 * Provider-aware payment panel for checkout confirmation.
 */
export function PaymentCheckoutPanel({
  orderId,
  onPaid,
}: PaymentCheckoutPanelProps) {
  const configQuery = useQuery({
    queryKey: ["payments", "config"],
    queryFn: fetchPaymentConfig,
    enabled: featureFlags.payments,
  });

  if (!featureFlags.payments) {
    return (
      <p className="text-body text-text-secondary">
        Online payment is not enabled. Your order remains reserved.
      </p>
    );
  }

  if (configQuery.isPending) {
    return (
      <div className="flex items-center gap-2 text-caption text-text-secondary">
        <Spinner className="size-4" label="Loading payment config" />
        Checking payment provider…
      </div>
    );
  }

  if (configQuery.isError) {
    return (
      <p className="text-body text-error" role="alert">
        {configQuery.error instanceof Error
          ? configQuery.error.message
          : "Payments unavailable"}
      </p>
    );
  }

  const config = configQuery.data;
  if (!config?.enabled) {
    return (
      <p className="text-body text-text-secondary">
        Online payment is not enabled. Your order remains reserved.
      </p>
    );
  }

  if (config.provider === "mock") {
    return <MockPaymentPanel orderId={orderId} onPaid={onPaid} />;
  }

  if (config.provider === "stripe") {
    if (!config.publishableKeyConfigured) {
      return (
        <p className="text-body text-text-secondary">
          Stripe publishable key is missing. Set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
          and STRIPE_SECRET_KEY.
        </p>
      );
    }
    return <StripePaymentPanel orderId={orderId} onPaid={onPaid} />;
  }

  return (
    <p className="text-body text-text-secondary">
      Razorpay is selected but not implemented yet. Set PAYMENT_PROVIDER=mock or
      stripe, or complete the Razorpay adapter.
    </p>
  );
}
