import { appConfig } from "@/config/app.config";
import {
  formatMoneyMinor,
  resolveCompareAtAmount,
  resolveSaveAmount,
} from "@/features/catalog/lib/product-helpers";
import { cn } from "@/lib/utils";

type ProductPriceProps = {
  priceAmount: number;
  compareAtAmount?: number | null;
  currency?: string;
  /** Dense catalogue tiles vs buy panel. */
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

const sizeStyles = {
  xs: {
    compare: "text-[0.5625rem] text-text-secondary",
    price: "text-[0.625rem] font-medium text-text-primary",
    meta: "text-[0.5rem] text-text-secondary",
    stack: false,
  },
  sm: {
    compare: "text-[0.6875rem] text-text-secondary",
    price: "text-[0.8125rem] font-medium text-text-primary",
    meta: "text-[0.625rem] text-text-secondary",
    stack: false,
  },
  md: {
    compare: "text-[0.75rem] text-text-secondary",
    price: "text-[1rem] font-semibold text-text-primary",
    meta: "text-[0.6875rem] font-medium text-emerald-700",
    stack: true,
  },
  lg: {
    compare: "text-[0.875rem] text-text-secondary",
    price: "text-[1.25rem] font-semibold tracking-tight text-text-primary",
    meta: "text-[0.8125rem] font-medium text-emerald-700",
    stack: true,
  },
} as const;

/**
 * Clear price hierarchy: pay price first, MRP struck through, save as quiet meta.
 */
export function ProductPrice({
  priceAmount,
  compareAtAmount,
  currency = appConfig.defaultCurrency,
  size = "sm",
  className,
}: ProductPriceProps) {
  const compareAt = resolveCompareAtAmount(priceAmount, compareAtAmount);
  const saveAmount = resolveSaveAmount(priceAmount, compareAtAmount);
  const styles = sizeStyles[size];
  const priceLabel = formatMoneyMinor(priceAmount, currency);

  if (compareAt == null || saveAmount <= 0) {
    return (
      <span
        className={cn("inline-flex items-baseline", styles.price, className)}
        data-numeric
      >
        {priceLabel}
      </span>
    );
  }

  const compareLabel = formatMoneyMinor(compareAt, currency);
  const saveLabel = formatMoneyMinor(saveAmount, currency);
  const accessible = `${priceLabel}, reduced from ${compareLabel}. Save ${saveLabel}`;

  if (styles.stack) {
    const savePercent =
      (size === "lg" || size === "md") && compareAt > 0
        ? Math.round((saveAmount / compareAt) * 100)
        : null;

    return (
      <span
        className={cn("flex flex-col gap-0.5", className)}
        aria-label={accessible}
      >
        <span className="inline-flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className={styles.price} data-numeric aria-hidden>
            {priceLabel}
          </span>
          <span
            className={cn(styles.compare, "line-through decoration-border")}
            data-numeric
            aria-hidden
          >
            {compareLabel}
          </span>
        </span>
        <span className={styles.meta} data-numeric aria-hidden>
          Save {saveLabel}
          {savePercent != null ? ` (${savePercent}%)` : ""}
        </span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5",
        className,
      )}
      aria-label={accessible}
    >
      <span className={styles.price} data-numeric aria-hidden>
        {priceLabel}
      </span>
      <span
        className={cn(styles.compare, "line-through decoration-border")}
        data-numeric
        aria-hidden
      >
        {compareLabel}
      </span>
    </span>
  );
}
