"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-8">
      <h2 className="text-card-title font-semibold text-text-primary">
        Checkout unavailable
      </h2>
      <p className="max-w-md text-body text-text-secondary">
        {error.message || "We couldn’t open checkout."}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" className="min-h-11" onClick={reset}>
          Retry
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/cart">Back to cart</Link>
        </Button>
      </div>
    </div>
  );
}
