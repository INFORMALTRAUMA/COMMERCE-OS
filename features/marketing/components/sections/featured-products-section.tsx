import { Rule } from "@/components/editorial";
import {
  getPublicProductsByIds,
  listPublicProducts,
} from "@/features/catalog/services/storefront-catalog.service";
import type { FeaturedProductsContent } from "@/features/marketing/types";
import { ProductBrowseTabs } from "@/features/storefront/components/product-browse-tabs";
import { ProductEmptyState } from "@/features/storefront/components";

type FeaturedProductsSectionProps = {
  /** One or more curated collections — multiple become a tab strip. */
  collections: FeaturedProductsContent[];
};

async function loadCollection(content: FeaturedProductsContent) {
  const limit = Math.min(Math.max(content.limit || 8, 2), 8);
  const products =
    content.productIds.length > 0
      ? await getPublicProductsByIds(content.productIds.slice(0, limit))
      : (
          await listPublicProducts({
            page: 1,
            pageSize: limit,
            sort: "newest",
          })
        ).items;

  return {
    id: content.title,
    label: content.title.replace(/\s+now$/i, "").trim(),
    title: content.title,
    subtitle: content.subtitle,
    products,
    viewAllHref: "/products",
  };
}

/**
 * Homepage product discovery — tabbed strip when several collections exist.
 *
 * Consecutive FEATURED_PRODUCTS sections are composed into one short row so
 * shoppers switch Trending / New Arrivals / Best Sellers without scrolling.
 */
export async function FeaturedProductsSection({
  collections,
}: FeaturedProductsSectionProps) {
  if (collections.length === 0) return null;

  const tabs = await Promise.all(collections.map(loadCollection));
  const usable = tabs.filter((tab) => tab.products.length > 0);

  if (usable.length === 0) {
    return (
      <section className="flex flex-col gap-4">
        <Rule label={collections[0]?.title ?? "Products"} />
        <ProductEmptyState
          title="Products coming soon"
          description="Add products in admin, or pick featured products in the homepage builder."
          actionHref="/products"
          actionLabel="Browse products"
        />
      </section>
    );
  }

  return <ProductBrowseTabs tabs={usable} />;
}
