import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";
import { listPublicCategories } from "@/features/catalog/services";
import {
  CategoryBrowseList,
  ProductEmptyState,
} from "@/features/storefront/components";

export const metadata: Metadata = {
  title: "Categories",
  description: `Browse product categories at ${appConfig.name}.`,
  openGraph: {
    title: `Categories · ${appConfig.name}`,
    description: `Shop by category at ${appConfig.name}.`,
  },
};

export default async function CategoriesPage() {
  const categories = await listPublicCategories();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 md:py-10">
      <header className="space-y-2">
        <h1 className="text-page-title font-semibold text-text-primary">
          Categories
        </h1>
        <p className="text-body text-text-secondary">
          Explore the catalogue by category.
        </p>
      </header>

      {categories.length === 0 ? (
        <ProductEmptyState
          title="No categories yet"
          description="Categories will appear here once they are published."
          actionHref="/products"
          actionLabel="Browse products"
        />
      ) : (
        <CategoryBrowseList categories={categories} />
      )}

      <Button asChild variant="outline" className="min-h-11 w-fit">
        <Link href="/products">All products</Link>
      </Button>
    </main>
  );
}
