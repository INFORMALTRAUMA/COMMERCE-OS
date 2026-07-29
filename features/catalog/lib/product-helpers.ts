/**
 * Slug helpers for Catalog — no business pricing rules.
 */
export function slugifyProductName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

export function formatMoneyMinor(
  amount: number,
  currency = "INR",
  locale = "en-IN",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount / 100);
}

/** Active compare-at when it is strictly above the sell price. */
export function resolveCompareAtAmount(
  priceAmount: number,
  compareAtAmount?: number | null,
): number | null {
  if (compareAtAmount == null || compareAtAmount <= priceAmount) return null;
  return compareAtAmount;
}

export function resolveSaveAmount(
  priceAmount: number,
  compareAtAmount?: number | null,
): number {
  const compareAt = resolveCompareAtAmount(priceAmount, compareAtAmount);
  return compareAt != null ? compareAt - priceAmount : 0;
}
