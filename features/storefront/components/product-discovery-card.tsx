import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { ProductListItem } from "@/features/catalog/types";
import { ProductPrice } from "@/features/storefront/components/product-price";
import { cn } from "@/lib/utils";

export type ProductDiscoveryCardProps = {
  product: ProductListItem;
  /** Optional merchandising rating (0–5). Hidden when omitted. */
  rating?: number | null;
  priority?: boolean;
  sizes?: string;
  className?: string;
};

/**
 * Compact discovery card — square image, name, and price.
 * Hover: soft lift, image zoom, and a hairline wash — no overlay actions.
 */
export function ProductDiscoveryCard({
  product,
  rating = null,
  priority = false,
  sizes = "(min-width: 1280px) 15vw, (min-width: 768px) 22vw, 42vw",
  className,
}: ProductDiscoveryCardProps) {
  const href = `/products/${product.slug}`;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col gap-2 md:gap-1.5",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[var(--radius-lg)] bg-surface-muted md:rounded-md",
          "shadow-[0_1px_2px_rgb(28_25_23/0.04)] transition-[transform,box-shadow] duration-(--dur-move) ease-brand md:shadow-none",
          "motion-safe:group-active:scale-[0.985] motion-safe:group-hover:-translate-y-1 motion-safe:group-focus-within:-translate-y-1",
          "group-hover:shadow-[0_8px_20px_-14px_rgb(28_25_23/0.18)] group-focus-within:shadow-[0_8px_20px_-14px_rgb(28_25_23/0.18)]",
        )}
      >
        <Link
          href={href}
          className="relative block aspect-square w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label={product.name}
        >
          {product.primaryImageUrl ? (
            <Image
              src={product.primaryImageUrl}
              alt=""
              fill
              sizes={sizes}
              priority={priority}
              loading={priority ? undefined : "lazy"}
              className="object-cover transition-transform duration-(--dur-move) ease-brand motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-within:scale-[1.04]"
              unoptimized={product.primaryImageUrl.startsWith("/uploads/")}
            />
          ) : (
            <span className="absolute inset-0 flex items-end p-2.5 text-eyebrow text-text-secondary uppercase">
              {product.name}
            </span>
          )}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-text-primary/0 transition-colors duration-(--dur-move) ease-brand group-hover:bg-text-primary/[0.04] group-focus-within:bg-text-primary/[0.04]"
          />
        </Link>
      </div>

      <div className="flex min-w-0 flex-col gap-0.5 transition-transform duration-(--dur-move) ease-brand motion-safe:group-hover:translate-y-px motion-safe:group-focus-within:translate-y-px">
        <Link
          href={href}
          className="line-clamp-2 text-[0.875rem] leading-snug font-medium tracking-tight text-text-primary underline-offset-2 transition-colors duration-(--dur-tap) ease-brand group-hover:underline group-focus-within:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:truncate md:text-[0.8125rem]"
        >
          {product.name}
        </Link>
        <div className="flex items-start justify-between gap-2">
          <ProductPrice
            priceAmount={product.priceAmount}
            compareAtAmount={product.compareAtAmount}
            size="sm"
            className="min-w-0"
          />
          {rating != null && rating > 0 ? (
            <p
              className="inline-flex shrink-0 items-center gap-0.5 text-[0.6875rem] text-text-secondary tabular-nums"
              data-numeric
            >
              <Star
                className="size-3 fill-current"
                strokeWidth={0}
                aria-hidden
              />
              <span>{rating.toFixed(1)}</span>
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
