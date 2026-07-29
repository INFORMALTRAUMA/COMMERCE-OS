"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CartEmptyState } from "@/features/cart/components/cart-empty-state";
import { CartLineRow } from "@/features/cart/components/cart-line-row";
import { CartSummary } from "@/features/cart/components/cart-summary";
import { useCart } from "@/features/cart/components/cart-provider";
import type { CategoryListItem } from "@/features/catalog/types";

type CartPageViewProps = {
  categories?: CategoryListItem[];
};

/**
 * Cart page — empty centered prompt, or filled ledger + summary.
 */
export function CartPageView({ categories = [] }: CartPageViewProps) {
  const { lines, cart, isReady, isFetching, refresh, itemCount } = useCart();

  if (!isReady) {
    return (
      <div className="space-y-3 py-6" aria-busy="true" aria-label="Loading cart">
        <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-surface-muted" />
        <div className="mx-auto h-5 w-48 animate-pulse bg-surface-muted" />
        <div className="mx-auto h-3 w-72 animate-pulse bg-surface-muted" />
      </div>
    );
  }

  if (lines.length === 0) {
    return <CartEmptyState categories={categories} />;
  }

  return (
    <div className="grid gap-4 border-t border-rule pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] lg:items-start lg:gap-8">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-text-secondary">
            {itemCount} item{itemCount === 1 ? "" : "s"}
            {cart?.ownerKind === "guest"
              ? " · Guest cart"
              : " · Saved to account"}
          </p>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" className="h-7 px-2 text-[0.6875rem]">
              <Link href="/products">Continue shopping</Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-7 px-2 text-[0.6875rem]"
              disabled={isFetching}
              onClick={() => void refresh()}
            >
              Refresh
            </Button>
          </div>
        </div>
        <ul className="border-b border-rule">
          {lines.map((line) => (
            <li key={line.id}>
              <CartLineRow line={line} />
            </li>
          ))}
        </ul>
      </div>
      <CartSummary />
    </div>
  );
}
