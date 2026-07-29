import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CategoryForm } from "@/features/catalog/components";
import { listCategories } from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

type NewCategoryPageProps = {
  searchParams: Promise<{ parentId?: string }>;
};

/**
 * Create category — Catalog owns the form behaviour.
 */
export default async function NewCategoryPage({
  searchParams,
}: NewCategoryPageProps) {
  const identity = await requireAuthenticatedIdentity();
  const params = await searchParams;
  const parents = await listCategories(identity, {
    pageSize: 100,
  });

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            Add category
          </h1>
          <p className="text-body text-text-secondary">
            Nest under a parent or create a top-level category.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/categories">Back</Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <CategoryForm
          mode="create"
          parentOptions={parents.items}
          defaultParentId={params.parentId ?? null}
        />
      </div>
    </main>
  );
}
