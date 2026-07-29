"use client";

import { ProductErrorState } from "@/features/storefront/components";

export default function ProductDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ProductErrorState
        message={error.message || "We couldn’t load this product."}
        resetHref="/products"
      />
      <button
        type="button"
        onClick={reset}
        className="mt-4 min-h-11 rounded-lg border border-border px-4 text-text-primary"
      >
        Retry
      </button>
    </div>
  );
}
