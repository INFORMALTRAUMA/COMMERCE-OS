import { ProductCard } from "@/features/storefront/components/product-card";
import type { SearchHit } from "@/features/search/types";

type SearchResultsGridProps = {
  hits: SearchHit[];
};

/**
 * Ranked search hits as a product grid.
 */
export function SearchResultsGrid({ hits }: SearchResultsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {hits.map((hit, index) => (
        <ProductCard
          key={hit.item.id}
          product={hit.item}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
