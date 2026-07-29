import {
  getPublicCategoriesByIds,
  listPublicCategories,
} from "@/features/catalog/services/storefront-catalog.service";
import type { CategoriesContent } from "@/features/marketing/types";
import { CategoryShowcase } from "@/features/storefront/components/category-showcase";

type CategoriesSectionProps = {
  content: CategoriesContent;
};

const MAX_CATEGORIES = 16;

/**
 * Shop by Category — compact showcase under the hero.
 *
 * Fetches curated or auto-selected departments, then hands presentation to
 * CategoryShowcase. Limits stay in the 10–16 range so the band stays scannable.
 */
export async function CategoriesSection({ content }: CategoriesSectionProps) {
  const limit = Math.min(
    Math.max(content.limit || 12, 2),
    MAX_CATEGORIES,
  );

  const categories =
    content.categoryIds.length > 0
      ? await getPublicCategoriesByIds(content.categoryIds.slice(0, limit))
      : (await listPublicCategories())
          .filter(
            (category) =>
              category.parentId === null &&
              category.productCount > 0 &&
              Boolean(category.imageUrl),
          )
          .slice(0, limit);

  if (categories.length === 0) {
    return null;
  }

  return (
    <CategoryShowcase
      title={content.title || "Shop by Category"}
      subtitle={content.subtitle ?? "Browse the collections"}
      categories={categories}
    />
  );
}
