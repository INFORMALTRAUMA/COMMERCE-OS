"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";
import { useCart } from "@/features/cart/components/cart-provider";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { CartLineView } from "@/features/cart/types";
import { ProductPrice } from "@/features/storefront/components/product-price";

type CartLineRowProps = {
  line: CartLineView;
};

/**
 * Compact cart line — hairline row, dense controls.
 */
export function CartLineRow({ line }: CartLineRowProps) {
  const { updateQuantity, removeItem, isMutating } = useCart();
  const max = line.maxQuantity ?? 99;

  return (
    <article className="flex gap-2.5 border-t border-rule py-2 sm:gap-3">
      <Link
        href={`/products/${line.productSlug}`}
        className="relative size-14 shrink-0 overflow-hidden bg-surface-muted sm:size-16"
      >
        {line.imageUrl ? (
          <Image
            src={line.imageUrl}
            alt={line.productName}
            fill
            sizes="64px"
            className="object-cover"
            unoptimized={line.imageUrl.startsWith("/uploads/")}
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[0.625rem] text-text-secondary">
            —
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/products/${line.productSlug}`}
              className="line-clamp-1 text-[0.8125rem] font-medium text-text-primary hover:underline"
            >
              {line.productName}
            </Link>
            <p className="text-[0.625rem] text-text-secondary">
              {line.variantName}
              {line.sku ? ` · ${line.sku}` : ""}
            </p>
            <ProductPrice
              priceAmount={line.unitPriceAmount}
              compareAtAmount={line.compareAtAmount}
              size="xs"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 shrink-0"
            aria-label={`Remove ${line.productName}`}
            disabled={isMutating}
            onClick={() => void removeItem(line.variantId)}
          >
            <Trash2 className="size-3.5" strokeWidth={1.5} aria-hidden />
          </Button>
        </div>

        {line.issues.length > 0 ? (
          <p className="text-[0.625rem] text-error" role="status">
            {line.issues[0]}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7 rounded-none"
              aria-label="Decrease quantity"
              disabled={isMutating || line.quantity <= 1}
              onClick={() =>
                void updateQuantity(line.variantId, line.quantity - 1)
              }
            >
              <Minus className="size-3" strokeWidth={1.5} aria-hidden />
            </Button>
            <span
              className="min-w-8 text-center text-[0.6875rem] tabular-nums"
              aria-live="polite"
              data-numeric
            >
              {line.quantity}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7 rounded-none"
              aria-label="Increase quantity"
              disabled={isMutating || line.quantity >= max || !line.isAvailable}
              onClick={() =>
                void updateQuantity(line.variantId, line.quantity + 1)
              }
            >
              <Plus className="size-3" strokeWidth={1.5} aria-hidden />
            </Button>
          </div>
          <p
            className="text-[0.8125rem] font-semibold text-text-primary"
            data-numeric
          >
            {formatMoneyMinor(line.lineTotalAmount, appConfig.defaultCurrency)}
          </p>
        </div>
      </div>
    </article>
  );
}
