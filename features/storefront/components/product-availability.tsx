import type { PublicVariantAvailability } from "@/features/inventory";

type ProductAvailabilityProps = {
  availability: PublicVariantAvailability | null;
  isLoading?: boolean;
  error?: string | null;
};

/**
 * Stock status — quiet text under price (premium PDP).
 */
export function ProductAvailability({
  availability,
  isLoading = false,
  error = null,
}: ProductAvailabilityProps) {
  if (isLoading) {
    return (
      <div
        className="h-4 w-40 animate-pulse bg-surface-muted"
        aria-busy="true"
        aria-label="Loading stock status"
      />
    );
  }

  if (error) {
    return (
      <p className="text-[0.8125rem] text-error" role="alert">
        {error}
      </p>
    );
  }

  if (!availability) {
    return null;
  }

  if (availability.status === "out_of_stock") {
    return (
      <p className="text-[0.8125rem] text-error" aria-live="polite">
        Out of stock
      </p>
    );
  }

  if (availability.status === "low_stock") {
    return (
      <p className="text-[0.8125rem] text-warning" aria-live="polite">
        Low stock
        {availability.trackInventory
          ? ` · ${availability.available} available`
          : null}
      </p>
    );
  }

  return (
    <p className="text-[0.8125rem] text-text-secondary" aria-live="polite">
      In stock · Ships in 1–2 days
    </p>
  );
}
