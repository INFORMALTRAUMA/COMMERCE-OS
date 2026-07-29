"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductPrice } from "@/features/storefront/components/product-price";
import { cn } from "@/lib/utils";

type BuyBarProps = {
  priceAmount: number;
  compareAtAmount?: number | null;
  variantLabel?: string | null;
  disabled: boolean;
  adding: boolean;
  onAdd: () => void;
  /** When true the floating card is on-screen. */
  visible: boolean;
};

/**
 * Mobile purchase card — floats above content when the inline CTA scrolls away.
 *
 * Portaled to `document.body` so it isn’t clipped by page overflow. Inset
 * floating surface (not a full-bleed strip): rounded, elevated, safe-area aware.
 */
export function BuyBar({
  priceAmount,
  compareAtAmount,
  variantLabel,
  disabled,
  adding,
  onAdd,
  visible,
}: BuyBarProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      aria-hidden={!visible}
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-6 md:hidden",
        "transition-[opacity,transform] duration-(--dur-move) ease-brand",
        visible
          ? "translate-y-0 opacity-100"
          : "translate-y-[110%] opacity-0",
      )}
    >
      {/* Soft lift so imagery behind the card doesn’t fight the CTA */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/85 to-transparent transition-opacity duration-(--dur-move) ease-brand",
          visible ? "opacity-100" : "opacity-0",
        )}
      />

      <div
        className={cn(
          "relative mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-border/70 bg-background/95 px-3.5 py-2.5 shadow-[var(--elev-drawer)] backdrop-blur-md",
          visible ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div className="min-w-0 flex-1">
          <ProductPrice
            priceAmount={priceAmount}
            compareAtAmount={compareAtAmount}
            size="sm"
            className="block truncate"
          />
          {variantLabel ? (
            <p className="mt-0.5 truncate text-[0.6875rem] leading-snug text-text-secondary">
              {variantLabel}
            </p>
          ) : null}
        </div>
        <Button
          type="button"
          size="default"
          className="h-10 shrink-0 rounded-xl px-3.5 text-[0.8125rem] font-medium"
          disabled={disabled || adding}
          onClick={onAdd}
        >
          <ShoppingBag className="size-3.5" strokeWidth={1.5} aria-hidden />
          {adding ? "Adding…" : "Add to bag"}
        </Button>
      </div>
    </div>,
    document.body,
  );
}
