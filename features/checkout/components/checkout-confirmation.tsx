"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { appConfig } from "@/config/app.config";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import { OrderThankYouDialog } from "@/features/checkout/components/order-thank-you-dialog";
import { PaymentCheckoutPanel } from "@/features/payments/components";
import type { OrderView } from "@/features/orders/types";

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
};

type CheckoutConfirmationProps = {
  orderId: string;
};

function SectionLabel({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <h2
      id={id}
      className="text-[0.5625rem] font-medium tracking-[0.1em] text-text-secondary uppercase"
    >
      {children}
    </h2>
  );
}

/**
 * Confirmation — two-column ledger; thank-you prompt after payment, then home.
 */
export function CheckoutConfirmation({ orderId }: CheckoutConfirmationProps) {
  const router = useRouter();
  const [order, setOrder] = React.useState<OrderView | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [thankYouOpen, setThankYouOpen] = React.useState(false);
  const thankYouShownRef = React.useRef(false);

  const goHome = React.useCallback(() => {
    setThankYouOpen(false);
    router.push("/");
  }, [router]);

  const loadOrder = React.useCallback(async () => {
    const response = await fetch(`/api/checkout/orders/${orderId}`, {
      credentials: "include",
    });
    const payload = (await response.json()) as ApiEnvelope<OrderView>;
    if (!payload.success || !payload.data) {
      throw new Error(payload.error?.message ?? "Order not found");
    }
    setOrder(payload.data);
    return payload.data;
  }, [orderId]);

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await loadOrder();
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Order not found");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadOrder]);

  function openThankYou() {
    if (thankYouShownRef.current) return;
    thankYouShownRef.current = true;
    setThankYouOpen(true);
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-6 text-caption text-text-secondary">
        <Spinner className="size-4" label="Loading order" />
        Loading confirmation…
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-1.5 border-t border-rule pt-2.5">
        <SectionLabel id="unavailable-heading">Unavailable</SectionLabel>
        <p className="text-caption text-text-primary">{error}</p>
        <Button asChild className="h-7 rounded-none text-[0.6875rem]">
          <Link href="/products">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  const isPaid =
    order.paymentStatus === "CAPTURED" || order.status === "PAID";

  return (
    <div className="flex flex-col">
      <OrderThankYouDialog
        open={thankYouOpen}
        email={order.email}
        orderNumber={order.orderNumber}
        isGuest={order.isGuest}
        onContinue={goHome}
      />

      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-rule pb-1.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
            <h1 className="text-base font-semibold tracking-tight text-text-primary">
              Thank you
            </h1>
            <span className="text-[0.5625rem] font-medium tracking-[0.1em] text-text-secondary uppercase">
              {isPaid ? "Paid" : "Order placed"}
            </span>
          </div>
          <p className="mt-0.5 text-[0.6875rem] text-text-secondary">
            <span className="font-medium text-text-primary" data-numeric>
              {order.orderNumber}
            </span>
            {isPaid
              ? " · paid and being prepared"
              : " · reserved · awaiting payment"}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button asChild className="h-7 rounded-none px-2.5 text-[0.6875rem]">
            <Link href="/products">Continue shopping</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-7 rounded-none px-2.5 text-[0.6875rem]"
          >
            <Link href="/track">Track order</Link>
          </Button>
          {order.isGuest ? null : (
            <Button
              asChild
              variant="outline"
              className="h-7 rounded-none px-2.5 text-[0.6875rem]"
            >
              <Link href={appConfig.auth.accountUrl}>Account</Link>
            </Button>
          )}
        </div>
      </header>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <section
          className="space-y-1.5 border-b border-rule py-2.5 lg:border-r lg:border-b-0 lg:pr-5 lg:pb-0 lg:pt-2.5"
          aria-labelledby="payment-slot-heading"
        >
          <div className="flex items-baseline justify-between gap-3">
            <SectionLabel id="payment-slot-heading">Payment</SectionLabel>
            <p className="text-[0.625rem] tracking-[0.04em] text-text-secondary uppercase">
              {order.paymentStatus}
            </p>
          </div>
          <p
            className="text-caption font-semibold text-text-primary"
            data-numeric
          >
            {formatMoneyMinor(order.totalAmount, order.currency)}
          </p>
          {isPaid ? (
            <p className="text-[0.6875rem] text-text-secondary">
              This order is paid.
            </p>
          ) : (
            <PaymentCheckoutPanel
              orderId={order.id}
              onPaid={() => {
                void (async () => {
                  await loadOrder();
                  openThankYou();
                })();
              }}
            />
          )}
        </section>

        <div className="lg:pl-5 lg:pt-2.5">
          <section
            className="space-y-1.5 border-b border-rule py-2.5 lg:border-b lg:py-0 lg:pb-2.5"
            aria-labelledby="summary-heading"
          >
            <SectionLabel id="summary-heading">Summary</SectionLabel>
            <ul className="text-[0.6875rem]">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between gap-3 py-0.5"
                >
                  <span className="min-w-0 truncate text-text-primary">
                    {item.productName}{" "}
                    <span className="text-text-secondary">
                      × {item.quantity}
                    </span>
                  </span>
                  <span className="shrink-0 text-text-primary" data-numeric>
                    {formatMoneyMinor(item.lineTotalAmount, order.currency)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="space-y-0.5 border-t border-rule pt-1.5 text-[0.6875rem]">
              <div className="flex justify-between gap-3">
                <dt className="text-text-secondary">Shipping</dt>
                <dd className="text-right text-text-primary">
                  <span data-numeric>
                    {formatMoneyMinor(order.shippingAmount, order.currency)}
                  </span>
                  <span className="text-text-secondary">
                    {" "}
                    · {order.shippingMethodLabel}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-secondary">Tax</dt>
                <dd className="text-text-primary" data-numeric>
                  {formatMoneyMinor(order.taxAmount, order.currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 pt-0.5 text-[0.6875rem]">
                <dt className="font-medium text-text-primary">Total</dt>
                <dd className="font-semibold text-text-primary" data-numeric>
                  {formatMoneyMinor(order.totalAmount, order.currency)}
                </dd>
              </div>
            </dl>
          </section>

          <section
            className="space-y-1 py-2.5 lg:pb-0"
            aria-labelledby="ship-to-heading"
          >
            <SectionLabel id="ship-to-heading">Ship to</SectionLabel>
            <div className="text-[0.6875rem] leading-snug text-text-secondary">
              <p className="font-medium text-text-primary">
                {order.shipping.fullName}
              </p>
              <p>
                {order.shipping.line1}
                {order.shipping.line2 ? `, ${order.shipping.line2}` : ""}
                {", "}
                {order.shipping.city}, {order.shipping.state}{" "}
                {order.shipping.postalCode}
              </p>
              <p>{order.email}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
