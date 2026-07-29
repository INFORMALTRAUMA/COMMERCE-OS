import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import type { CategoryListItem } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

export type CategoryCardProps = {
  category: CategoryListItem;
  showCount?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Compact category chip — bordered thumbnail + label.
 */
export function CategoryCard({
  category,
  showCount = false,
  priority = false,
  sizes = "(min-width: 1280px) 7vw, (min-width: 768px) 9vw, 18vw",
  className,
  style,
}: CategoryCardProps) {
  const countLabel =
    category.productCount === 1
      ? "1 product"
      : `${category.productCount} products`;

  return (
    <Link
      href={`/categories/${category.slug}`}
      aria-label={
        showCount
          ? `Shop ${category.name}, ${countLabel}`
          : `Shop ${category.name}`
      }
      style={style}
      className={cn(
        "group flex min-h-11 cursor-pointer flex-col items-center gap-2 text-center md:gap-1.5",
        "rounded-md transition-transform duration-(--dur-move) ease-brand",
        "motion-safe:active:scale-[0.98] motion-safe:hover:-translate-y-0.5",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
        className,
      )}
    >
      <div className="relative aspect-square w-full max-w-none overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[0_1px_2px_rgb(28_25_23/0.04)] md:max-w-[5.25rem] md:rounded-md md:shadow-none">
        {category.imageUrl ? (
          <Image
            src={category.imageUrl}
            alt=""
            fill
            priority={priority}
            loading={priority ? undefined : "lazy"}
            sizes={sizes}
            className="object-cover transition-transform duration-(--dur-move) ease-brand motion-safe:group-hover:scale-[1.04]"
            unoptimized={category.imageUrl.startsWith("/uploads/")}
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center bg-surface-muted"
            aria-hidden
          >
            <span className="text-caption font-medium text-text-secondary">
              {category.name.slice(0, 1)}
            </span>
          </div>
        )}
      </div>

      <div className="flex w-full flex-col items-center gap-0.5 px-0.5">
        <span className="line-clamp-2 text-[0.8125rem] leading-snug font-medium tracking-tight text-text-primary underline-offset-2 transition-colors duration-(--dur-tap) ease-brand group-hover:underline md:text-[0.75rem]">
          {category.name}
        </span>
        {showCount ? (
          <span
            className="text-[0.625rem] text-text-secondary tabular-nums"
            data-numeric
          >
            {countLabel}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
