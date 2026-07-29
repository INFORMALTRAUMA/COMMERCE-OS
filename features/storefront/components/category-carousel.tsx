import type { CSSProperties } from "react";

import type { CategoryListItem } from "@/features/catalog/types";
import { CategoryCard } from "@/features/storefront/components/category-card";
import { cn } from "@/lib/utils";

export type CategoryCarouselProps = {
  categories: CategoryListItem[];
  showCount?: boolean;
  itemStyle?: (index: number) => CSSProperties | undefined;
  "aria-label"?: string;
  className?: string;
};

/**
 * Compact category rail — reserved for tight spaces outside the spotlight grid.
 */
export function CategoryCarousel({
  categories,
  showCount = false,
  itemStyle,
  "aria-label": ariaLabel = "Shop by category",
  className,
}: CategoryCarouselProps) {
  return (
    <ul
      role="list"
      aria-label={ariaLabel}
      className={cn(
        "-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth px-4 pb-1",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {categories.map((category, index) => (
        <li
          key={category.id}
          className="w-[5.5rem] shrink-0 snap-start sm:w-24"
          style={itemStyle?.(index)}
        >
          <CategoryCard
            category={category}
            showCount={showCount}
            priority={index < 6}
            sizes="96px"
          />
        </li>
      ))}
    </ul>
  );
}
