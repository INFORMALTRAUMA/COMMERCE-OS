import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ProductForm } from "@/features/catalog/components";
import { listCategories } from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

/**
 * Create product — Catalog owns the form behaviour.
 */
export default async function NewProductPage() {
  const identity = await requireAuthenticatedIdentity();
  const categories = await listCategories(identity, { pageSize: 100 });

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            Add product
          </h1>
          <p className="text-body text-text-secondary">
            Create a draft or publish immediately.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/products">Back</Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <ProductForm mode="create" categoryOptions={categories.items} />
      </div>
    </main>
  );
}
