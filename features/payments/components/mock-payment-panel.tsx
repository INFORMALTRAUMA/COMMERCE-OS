"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { appConfig } from "@/config/app.config";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type {
  PaymentResultView,
  PaymentSessionView,
} from "@/features/payments/types";

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
};

type MockPaymentPanelProps = {
  orderId: string;
  onPaid: () => void;
};

async function createPaymentSession(
  orderId: string,
  retry: boolean,
): Promise<PaymentSessionView> {
  const response = await fetch(
    retry ? "/api/payments/retry" : "/api/payments/intents",
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    },
  );
  const payload = (await response.json()) as ApiEnvelope<PaymentSessionView>;
  if (!payload.success || !payload.data) {
    throw new Error(payload.error?.message ?? "Unable to start payment");
  }
  if (payload.data.provider !== "mock") {
    throw new Error("This order is not using mock payments");
  }
  return payload.data;
}

async function completeMockPayment(
  orderId: string,
  paymentIntentId: string,
): Promise<PaymentResultView> {
  const completeResponse = await fetch("/api/payments/mock/complete", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId, paymentIntentId }),
  });
  const completePayload = (await completeResponse.json()) as ApiEnvelope<{
    paymentIntentId: string;
  }>;
  if (!completePayload.success) {
    throw new Error(
      completePayload.error?.message ?? "Mock payment failed to complete",
    );
  }

  const confirmResponse = await fetch("/api/payments/confirm", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId, paymentIntentId }),
  });
  const confirmPayload =
    (await confirmResponse.json()) as ApiEnvelope<PaymentResultView>;
  if (!confirmPayload.success || !confirmPayload.data) {
    throw new Error(
      confirmPayload.error?.message ?? "Unable to confirm mock payment",
    );
  }
  return confirmPayload.data;
}

/**
 * Temporary mock checkout — one click marks the order paid (no real gateway).
 */
export function MockPaymentPanel({ orderId, onPaid }: MockPaymentPanelProps) {
  const queryClient = useQueryClient();
  const [payError, setPayError] = React.useState<string | null>(null);

  const sessionQuery = useQuery({
    queryKey: ["payments", "session", orderId],
    queryFn: () => createPaymentSession(orderId, false),
  });

  const retryMutation = useMutation({
    mutationFn: () => createPaymentSession(orderId, true),
    onSuccess: (session) => {
      queryClient.setQueryData(["payments", "session", orderId], session);
      setPayError(null);
    },
    onError: (err) => {
      const message =
        err instanceof Error ? err.message : "Payment unavailable";
      setPayError(message);
      toast.error(message);
    },
  });

  const payMutation = useMutation({
    mutationFn: async () => {
      const session = sessionQuery.data;
      if (!session) {
        throw new Error("Payment session not ready");
      }
      return completeMockPayment(orderId, session.paymentIntentId);
    },
    onSuccess: () => {
      onPaid();
    },
    onError: (err) => {
      const message =
        err instanceof Error ? err.message : "Mock payment failed";
      setPayError(message);
      toast.error(message);
    },
  });

  if (sessionQuery.isPending) {
    return (
      <div className="flex items-center gap-2 text-caption text-text-secondary">
        <Spinner className="size-4" label="Starting mock payment" />
        Preparing mock payment…
      </div>
    );
  }

  if (sessionQuery.isError || !sessionQuery.data) {
    return (
      <div className="space-y-2">
        <p className="text-caption text-error" role="alert">
          {sessionQuery.error instanceof Error
            ? sessionQuery.error.message
            : "Unable to start mock payment"}
        </p>
        <Button
          type="button"
          variant="outline"
          className="h-7 rounded-none text-[0.6875rem]"
          onClick={() => retryMutation.mutate()}
          disabled={retryMutation.isPending}
        >
          Retry
        </Button>
      </div>
    );
  }

  const session = sessionQuery.data;

  return (
    <div className="space-y-1.5 border border-rule px-2 py-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[0.5625rem] font-medium tracking-[0.08em] text-text-secondary uppercase">
          Mock payment
          <span className="mt-0.5 block font-normal normal-case tracking-normal text-text-secondary">
            No real charge — test only
          </span>
        </p>
        <p
          className="shrink-0 text-[0.6875rem] font-semibold text-text-primary"
          data-numeric
        >
          {formatMoneyMinor(
            session.amount,
            session.currency || appConfig.defaultCurrency,
          )}
        </p>
      </div>

      {payError ? (
        <p className="text-[0.625rem] text-error" role="alert">
          {payError}
        </p>
      ) : null}

      <Button
        type="button"
        className="h-7 w-full rounded-none text-[0.6875rem]"
        disabled={payMutation.isPending || retryMutation.isPending}
        onClick={() => payMutation.mutate()}
      >
        {payMutation.isPending ? "Capturing…" : "Pay now (mock)"}
      </Button>
    </div>
  );
}
