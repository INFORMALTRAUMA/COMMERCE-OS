import { appConfig } from "@/config/app.config";
import { checkoutConfig } from "@/config/checkout.config";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { PublicVariantAvailability } from "@/features/inventory";

type ProductFactsProps = {
  availability: PublicVariantAvailability | null;
  stockLoading: boolean;
};

/**
 * Compact purchase facts — hairline rows, no airy columns.
 */
export function ProductFacts({ availability, stockLoading }: ProductFactsProps) {
  const delivered = checkoutConfig.shippingMethods.filter(
    (method) => (method.kind ?? "delivery") === "delivery",
  );
  const cheapest = [...delivered].sort(
    (a, b) => a.amountMinor - b.amountMinor,
  )[0];
  const fastest = [...delivered].sort(
    (a, b) => a.estimatedDaysMax - b.estimatedDaysMax,
  )[0];
  const fastestDays = Math.max(fastest?.estimatedDaysMax ?? 0, 1);

  const delivery = cheapest
    ? cheapest.amountMinor === 0
      ? `Free · as fast as ${fastestDays}d`
      : `From ${formatMoneyMinor(cheapest.amountMinor, appConfig.defaultCurrency)} · as fast as ${fastestDays}d`
    : "Calculated at checkout";

  const stock = stockLoading
    ? "Checking…"
    : availability == null
      ? "Checked at checkout"
      : availability.isInStock
        ? availability.trackInventory && availability.available <= 5
          ? `${availability.available} left`
          : "In stock"
        : "Out of stock";

  const facts = [
    { label: "Delivery", value: delivery },
    { label: "Returns", value: "14 days · unused, original packaging" },
    { label: "Stock", value: stock },
  ];

  return (
    <dl className="divide-y divide-rule border-t border-rule">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="grid grid-cols-[4.5rem_1fr] gap-3 py-1.5 sm:grid-cols-[5rem_1fr]"
        >
          <dt className="text-[0.625rem] font-medium tracking-[0.08em] text-text-secondary uppercase">
            {fact.label}
          </dt>
          <dd className="text-small leading-snug text-text-primary">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
