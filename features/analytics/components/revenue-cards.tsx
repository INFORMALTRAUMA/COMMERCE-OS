import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { RevenuePeriodCard } from "@/features/analytics/types";
import { cn } from "@/lib/utils";

type RevenueCardsProps = {
  cards: RevenuePeriodCard[];
};

export function RevenueCards({ cards }: RevenueCardsProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <li
          key={card.id}
          className="rounded-2xl border border-border bg-surface p-4 shadow-sm"
        >
          <p className="text-caption text-text-secondary">{card.label}</p>
          <p className="mt-2 text-card-title font-semibold text-text-primary">
            {formatMoneyMinor(card.amount, card.currency)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <p className="text-caption text-text-secondary">{card.hint}</p>
            {card.deltaPercent != null ? (
              <span
                className={cn(
                  "text-caption font-medium",
                  card.deltaPercent > 0
                    ? "text-success"
                    : card.deltaPercent < 0
                      ? "text-error"
                      : "text-text-secondary",
                )}
              >
                {card.deltaPercent > 0 ? "+" : ""}
                {card.deltaPercent}%
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
