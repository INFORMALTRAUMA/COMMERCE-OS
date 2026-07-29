import { Rule } from "@/components/editorial";
import { appConfig } from "@/config/app.config";
import { checkoutConfig } from "@/config/checkout.config";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";

/**
 * Trust band — facts, not claims. Minimal visual weight before the newsletter.
 */
export function TrustBand() {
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

  const facts = [
    {
      label: "Delivery",
      value: cheapest
        ? cheapest.amountMinor === 0
          ? "Free delivery"
          : `From ${formatMoneyMinor(cheapest.amountMinor, appConfig.defaultCurrency)}`
        : "Calculated at checkout",
      detail: fastest
        ? `As fast as ${fastestDays} ${fastestDays === 1 ? "day" : "days"}`
        : null,
    },
    {
      label: "Returns",
      value: "14 days to change your mind",
      detail: "Unused items, original packaging",
    },
    {
      label: "Payment",
      value: "Secured by our payment partner",
      detail: `Prices include ${checkoutConfig.tax.label} where applicable`,
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <Rule label="Shopping here" />
      <dl className="grid gap-6 sm:grid-cols-3 sm:gap-5">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-1">
            <dt className="text-eyebrow text-text-secondary uppercase">
              {fact.label}
            </dt>
            <dd className="text-body font-medium text-text-primary">
              {fact.value}
            </dd>
            {fact.detail ? (
              <dd className="text-caption text-text-secondary">{fact.detail}</dd>
            ) : null}
          </div>
        ))}
      </dl>
    </section>
  );
}
