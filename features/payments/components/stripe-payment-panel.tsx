"use client";

import { loadStripe, type Stripe, type StripeElements } from "@stripe/stripe-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { appConfig } from "@/config/app.config";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { PaymentSessionView } from "@/features/payments/types";

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
};

type StripePaymentPanelProps = {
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
  if (payload.data.provider !== "stripe") {
    throw new Error("This order is not using Stripe");
  }
  if (!payload.data.clientSecret || !payload.data.publishableKey) {
    throw new Error("Stripe client configuration is incomplete");
  }
  return payload.data;
}

/**
 * Stripe Elements card payment — confirms client-side, verifies server-side.
 */
export function StripePaymentPanel({ orderId, onPaid }: StripePaymentPanelProps) {
  const queryClient = useQueryClient();
  const mountRef = React.useRef<HTMLDivElement>(null);
  const [stripe, setStripe] = React.useState<Stripe | null>(null);
  const [elements, setElements] = React.useState<StripeElements | null>(null);
  const [paying, setPaying] = React.useState(false);
  const [payError, setPayError] = React.useState<string | null>(null);

  const sessionQuery = useQuery({
    queryKey: ["payments", "session", orderId],
    queryFn: () => createPaymentSession(orderId, false),
  });

  const retryMutation = useMutation({
    mutationFn: () => createPaymentSession(orderId, true),
    onSuccess: (session) => {
      queryClient.setQueryData(["payments", "session", orderId], session);
      setStripe(null);
      setElements(null);
      setPayError(null);
    },
    onError: (err) => {
      setPayError(err instanceof Error ? err.message : "Payment unavailable");
      toast.error(err instanceof Error ? err.message : "Payment unavailable");
    },
  });

  const session = sessionQuery.data ?? null;

  React.useEffect(() => {
    if (!session?.clientSecret || !session.publishableKey) {
      return;
    }

    let cancelled = false;
    void (async () => {
      const stripeJs = await loadStripe(session.publishableKey!);
      if (cancelled || !stripeJs) {
        return;
      }
      const elems = stripeJs.elements({
        clientSecret: session.clientSecret!,
        appearance: { theme: "stripe" },
      });
      setStripe(stripeJs);
      setElements(elems);
    })();

    return () => {
      cancelled = true;
    };
  }, [session?.clientSecret, session?.publishableKey, session?.paymentIntentId]);

  React.useEffect(() => {
    if (!elements || !mountRef.current) {
      return;
    }
    const paymentElement = elements.create("payment");
    paymentElement.mount(mountRef.current);
    return () => {
      paymentElement.unmount();
    };
  }, [elements]);

  async function reportFailure(message: string, paymentIntentId?: string) {
    try {
      await fetch("/api/payments/fail", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, reason: message, paymentIntentId }),
      });
    } catch {
      // Logging happens server-side when available
    }
  }

  async function handlePay() {
    if (!stripe || !elements || !session) {
      return;
    }
    setPaying(true);
    setPayError(null);
    try {
      const result = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
        confirmParams: {
          return_url: `${window.location.origin}/checkout/confirmation/${orderId}?payment=return`,
        },
      });

      if (result.error) {
        await reportFailure(
          result.error.message ?? "Payment failed",
          session.paymentIntentId,
        );
        setPayError(result.error.message ?? "Payment failed");
        toast.error(result.error.message ?? "Payment failed");
        return;
      }

      const intentId =
        typeof result.paymentIntent?.id === "string"
          ? result.paymentIntent.id
          : session.paymentIntentId;

      const confirmResponse = await fetch("/api/payments/confirm", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, paymentIntentId: intentId }),
      });
      const confirmPayload =
        (await confirmResponse.json()) as ApiEnvelope<unknown>;
      if (!confirmPayload.success) {
        throw new Error(
          confirmPayload.error?.message ?? "Could not confirm payment",
        );
      }

      toast.success("Payment successful");
      onPaid();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Payment failed";
      setPayError(message);
      toast.error(message);
    } finally {
      setPaying(false);
    }
  }

  if (sessionQuery.isPending || retryMutation.isPending) {
    return (
      <div className="flex items-center gap-2 text-caption text-text-secondary">
        <Spinner className="size-4" label="Preparing payment" />
        Preparing secure payment…
      </div>
    );
  }

  if (sessionQuery.isError && !session) {
    return (
      <div className="space-y-3">
        <p className="text-body text-error" role="alert">
          {sessionQuery.error instanceof Error
            ? sessionQuery.error.message
            : "Payment unavailable"}
        </p>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() => retryMutation.mutate()}
        >
          Retry payment setup
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {session ? (
        <p className="text-body text-text-secondary">
          Pay{" "}
          <span className="font-medium text-text-primary">
            {formatMoneyMinor(session.amount, session.currency)}
          </span>{" "}
          securely with {appConfig.name}.
        </p>
      ) : null}
      <div ref={mountRef} className="min-h-12" />
      {payError ? (
        <p className="text-caption text-error" role="alert">
          {payError}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          className="min-h-12 flex-1"
          disabled={paying || !session || !elements}
          onClick={() => void handlePay()}
        >
          {paying ? "Processing…" : "Pay now"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-12"
          disabled={paying || retryMutation.isPending}
          onClick={() => retryMutation.mutate()}
        >
          Retry
        </Button>
      </div>
    </div>
  );
}
