import Link from "next/link";
import * as React from "react";

import { MediaFrame } from "@/components/editorial/media-frame";
import { ProductPrice } from "@/features/storefront/components/product-price";
import { cn } from "@/lib/utils";

/**
 * Tile — the replacement for the product card.
 *
 * No border, no shadow, no padded surface. An image, a name, a price: the
 * merchandise is the card. The whole tile is one link, and the image lifts a
 * hair on hover rather than scaling, so nothing reflows.
 */
type TileProps = {
  href: string;
  imageUrl?: string | null;
  imageAlt: string;
  name: string;
  priceAmount?: number;
  compareAtAmount?: number | null;
  /** @deprecated Prefer priceAmount + compareAtAmount */
  price?: string;
  /** @deprecated Prefer priceAmount + compareAtAmount */
  compareAtPrice?: string;
  /** Small uppercase line above the name — department, or "Sold out". */
  label?: string;
  priority?: boolean;
  sizes?: string;
  /** Listing dashboards prefer square; merchandising rails keep portrait. */
  ratio?: "portrait" | "editorial" | "square";
  /** Tighter type + gaps for catalogue grids. */
  compact?: boolean;
  className?: string;
};

function Tile({
  href,
  imageUrl,
  imageAlt,
  name,
  priceAmount,
  compareAtAmount,
  price,
  compareAtPrice,
  label,
  priority = false,
  sizes,
  ratio = "portrait",
  compact = false,
  className,
}: TileProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col focus-visible:outline-none",
        compact ? "gap-0.5" : "gap-3",
        className,
      )}
    >
      <MediaFrame
        src={imageUrl}
        alt={imageAlt}
        ratio={ratio}
        priority={priority}
        sizes={sizes}
        fallbackLabel={name}
        className={cn(
          "w-full shrink-0",
          "group-focus-visible:ring-ring group-focus-visible:ring-offset-background border border-border/50 focus-visible:outline-none group-focus-visible:ring-2 group-focus-visible:ring-offset-2",
          compact
            ? "rounded-none"
            : "ease-brand rounded-md transition-transform duration-(--dur-move) group-hover:-translate-y-0.5",
        )}
      />
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          compact ? "gap-0.5" : "gap-1",
        )}
      >
        {label ? (
          <span className="text-eyebrow text-text-secondary uppercase">
            {label}
          </span>
        ) : null}
        <span
          className={cn(
            "font-medium text-text-primary underline-offset-4 group-hover:underline",
            compact
              ? "line-clamp-2 min-h-[1.625rem] text-[0.625rem] leading-snug"
              : "text-body",
          )}
        >
          {name}
        </span>
        {typeof priceAmount === "number" ? (
          <span className="mt-auto">
            <ProductPrice
              priceAmount={priceAmount}
              compareAtAmount={compareAtAmount}
              size={compact ? "xs" : "sm"}
            />
          </span>
        ) : price ? (
          <span className="mt-auto flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            {compareAtPrice ? (
              <>
                <span
                  className={cn(
                    "text-text-secondary line-through",
                    compact ? "text-[0.5625rem]" : "text-caption",
                  )}
                  data-numeric
                >
                  {compareAtPrice}
                </span>
                <span
                  className={cn(
                    "tracking-[-0.01em] text-text-primary",
                    compact
                      ? "text-[0.5625rem] font-medium"
                      : "text-body font-medium",
                  )}
                  data-numeric
                >
                  {price}
                </span>
              </>
            ) : (
              <span
                className={cn(
                  "tracking-[-0.01em]",
                  compact
                    ? "text-[0.5625rem] text-text-secondary"
                    : "text-body text-text-primary",
                )}
                data-numeric
              >
                {price}
              </span>
            )}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export { Tile };
