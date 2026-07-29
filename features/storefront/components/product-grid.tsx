"use client";

import type { ProductListItem } from "@/features/catalog/types";
import { ProductCard } from "@/features/storefront/components/product-card";
import {
  type CatalogueViewMode,
  useCatalogueViewMode,
} from "@/features/storefront/components/product-listing-filters";

type ProductGridProps = {
  products: ProductListItem[];
  priorityCount?: number;
  /** Override catalogue toolbar view mode when used outside the listing chrome. */
  viewMode?: CatalogueViewMode;
};

/**
 * Dense catalogue grid sized to the reference PLP:
 * ~250–280px cards, 20–24px gaps, 6 columns on large desktops.
 */
export function ProductGrid({
  products,
  priorityCount = 6,
  viewMode: viewModeProp,
}: ProductGridProps) {
  const contextViewMode = useCatalogueViewMode();
  const viewMode = viewModeProp ?? contextViewMode;

  if (viewMode === "list") {
    return (
      <ul className="flex flex-col divide-y divide-rule border-y border-rule">
        {products.map((product, index) => (
          <li key={product.id} className="py-4">
            <ProductCard
              product={product}
              priority={index < 2}
              layout="list"
              sizes="120px"
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="grid grid-cols-2 items-stretch gap-x-2 gap-y-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 min-[1800px]:grid-cols-8">
      {products.map((product, index) => (
        <li key={product.id} className="min-w-0">
          <ProductCard
            product={product}
            priority={index < priorityCount}
            sizes="(min-width: 1800px) 10vw, (min-width: 1536px) 11vw, (min-width: 1280px) 13vw, (min-width: 1024px) 16vw, (min-width: 768px) 22vw, (min-width: 640px) 30vw, 47vw"
          />
        </li>
      ))}
    </ul>
  );
}
