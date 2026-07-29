import type { CategoryListItem, ProductListItem } from "@/features/catalog/types";
import { CollectionHero } from "@/features/storefront/components/collection-hero";
import { ProductCatalogueSidebar } from "@/features/storefront/components/product-listing-filters";
import { ProductEmptyState } from "@/features/storefront/components/product-empty-state";
import { ProductGrid } from "@/features/storefront/components/product-grid";
import { ProductPagination } from "@/features/storefront/components/product-pagination";

type ProductListingProps = {
  products: ProductListItem[];
  categories: CategoryListItem[];
  page: number;
  totalPages: number;
  totalItems: number;
  queryString: string;
  basePath?: string;
  lockedCategorySlug?: string;
  title: string;
  description?: string;
  /**
   * Curated collections keep a hero. The general catalogue uses a slim toolbar instead.
   */
  showHero?: boolean;
};

function buildHref(basePath: string, queryString: string, page: number): string {
  const params = new URLSearchParams(queryString);
  if (page <= 1) {
    params.delete("page");
  } else {
    params.set("page", String(page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/**
 * Focused catalogue — toolbar, filters, grid, pagination. Nothing else.
 */
export function ProductListing({
  products,
  categories,
  page,
  totalPages,
  totalItems,
  queryString,
  basePath = "/products",
  lockedCategorySlug,
  title,
  description,
  showHero = false,
}: ProductListingProps) {
  return (
    <div className="flex w-full min-h-[calc(100dvh-3.5rem)] flex-1 flex-col md:min-h-[calc(100dvh-4rem)]">
      {showHero ? (
        <CollectionHero
          title={title}
          description={description}
          totalItems={totalItems}
        />
      ) : null}

      <ProductCatalogueSidebar
        categories={categories}
        basePath={basePath}
        lockedCategorySlug={lockedCategorySlug}
        title={title}
        description={description}
        totalItems={totalItems}
        page={page}
        totalPages={totalPages}
        showHero={showHero}
      >
        {products.length === 0 ? (
          <ProductEmptyState />
        ) : (
          <div className="flex flex-col gap-6 md:gap-8">
            <ProductGrid products={products} />
            <ProductPagination
              page={page}
              totalPages={totalPages}
              buildHref={(nextPage) =>
                buildHref(basePath, queryString, nextPage)
              }
            />
          </div>
        )}
      </ProductCatalogueSidebar>
    </div>
  );
}
