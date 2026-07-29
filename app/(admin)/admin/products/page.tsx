import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import {
  ProductList,
  ProductSearch,
} from "@/features/catalog/components";
import { listProducts } from "@/features/catalog/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

type ProductsPageProps = {
  searchParams: Promise<{ query?: string; page?: string; status?: string }>;
};

/**
 * Admin products list — thin page; logic in Catalog feature.
 */
export default async function AdminProductsPage({
  searchParams,
}: ProductsPageProps) {
  const identity = await requireAuthenticatedIdentity();
  const params = await searchParams;
  const result = await listProducts(identity, {
    query: params.query,
    status: params.status,
    page: params.page,
  });

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            Products
          </h1>
          <p className="text-body text-text-secondary">
            Manage your catalogue for {identity.membership.store.name}.
          </p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </div>

      <Suspense fallback={null}>
        <ProductSearch />
      </Suspense>

      <ProductList items={result.items} />

      {result.totalPages > 1 ? (
        <p className="text-caption text-text-secondary">
          Page {result.page} of {result.totalPages} · {result.totalItems}{" "}
          products
        </p>
      ) : null}
    </main>
  );
}
