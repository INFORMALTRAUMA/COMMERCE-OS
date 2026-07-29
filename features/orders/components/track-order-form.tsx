"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { GuestTrackAccountOffer } from "@/features/identity/components/guest-track-account-offer";
import { OrderTrackingPanel } from "@/features/orders/components/order-tracking-panel";
import type { OrderTrackingView } from "@/features/orders/types";

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
};

export function TrackOrderForm() {
  const [pending, startTransition] = useTransition();
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [tracking, setTracking] = useState<OrderTrackingView | null>(null);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      try {
        const response = await fetch("/api/orders/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber, email }),
        });
        const payload = (await response.json()) as ApiEnvelope<OrderTrackingView>;
        if (!payload.success || !payload.data) {
          throw new Error(payload.error?.message ?? "Order not found");
        }
        setTracking(payload.data);
      } catch (error) {
        setTracking(null);
        toast.error(
          error instanceof Error ? error.message : "Unable to find order",
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      <form
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6"
        onSubmit={onSubmit}
        noValidate
      >
        <Field label="Order number" htmlFor="orderNumber" required>
          <Input
            id="orderNumber"
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            className="min-h-11"
            placeholder="ORD-20260725-ABCD"
            required
            autoComplete="off"
          />
        </Field>
        <Field label="Email used at checkout" htmlFor="email" required>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-11"
            required
            autoComplete="email"
          />
        </Field>
        <Button
          type="submit"
          className="min-h-11 w-full sm:w-auto"
          disabled={pending}
        >
          {pending ? "Looking up…" : "Track order"}
        </Button>
      </form>

      {pending ? (
        <div className="flex items-center gap-2 text-caption text-text-secondary">
          <Spinner className="size-4" label="Loading tracking" />
          Loading tracking…
        </div>
      ) : null}

      {tracking && !pending ? (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-card-title font-semibold text-text-primary">
              {tracking.orderNumber}
            </h2>
            <OrderTrackingPanel tracking={tracking} />
          </div>
          <GuestTrackAccountOffer email={email} />
        </div>
      ) : null}
    </div>
  );
}
