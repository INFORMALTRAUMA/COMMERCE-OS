"use client";

import { cn } from "@/lib/utils";
import type { ProductVariant } from "@/features/catalog/types";

type ProductVariantPickerProps = {
  variants: ProductVariant[];
  selectedId: string;
  onSelect: (variantId: string) => void;
  disabledIds?: Set<string>;
  label?: string;
};

/**
 * Size / option tiles — selected fills ink, idle is outlined.
 */
export function ProductVariantPicker({
  variants,
  selectedId,
  onSelect,
  disabledIds,
  label = "Size",
}: ProductVariantPickerProps) {
  if (variants.length <= 1) {
    return null;
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-[0.6875rem] font-medium tracking-[0.12em] text-text-secondary uppercase">
        {label}
      </legend>
      <div
        className="flex flex-wrap gap-2"
        role="radiogroup"
        aria-label={label}
      >
        {variants.map((variant) => {
          const selected = variant.id === selectedId;
          const disabled = disabledIds?.has(variant.id) ?? false;
          return (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onSelect(variant.id)}
              className={cn(
                "min-h-9 rounded-sm px-3 text-[0.8125rem] tracking-tight transition-colors duration-(--dur-tap) ease-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background text-text-primary hover:border-text-primary",
              )}
            >
              {variant.name}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
