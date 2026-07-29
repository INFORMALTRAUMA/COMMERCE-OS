import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import {
  CategorySearch,
  CategoryTree,
} from "@/features/catalog/components";
import { listCategoryTree } from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

type CategoriesPageProps = {
  searchParams: Promise<{ query?: string; isActive?: string }>;
};

/**
 * Admin categories — nested tree with ordering.
 */
export default async function AdminCategoriesPage({
  searchParams,
}: CategoriesPageProps) {
  const identity = await requireAuthenticatedIdentity();
  const params = await searchParams;
  const tree = await listCategoryTree(identity, {
    query: params.query,
    isActive:
      params.isActive === undefined
        ? undefined
        : params.isActive === "true",
  });

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            Categories
          </h1>
          <p className="text-body text-text-secondary">
            Organise products with nested categories for{" "}
            {identity.membership.store.name}.
          </p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/admin/categories/new">Add category</Link>
        </Button>
      </div>

      <Suspense fallback={null}>
        <CategorySearch />
      </Suspense>

      <CategoryTree tree={tree} />
    </main>
  );
}
