import { Suspense } from "react";

import {
  InventoryList,
  InventorySearch,
} from "@/features/inventory/components";
import { listInventory } from "@/features/inventory/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

type InventoryPageProps = {
  searchParams: Promise<{
    query?: string;
    page?: string;
    lowStockOnly?: string;
  }>;
};

/**
 * Admin inventory list — thin page; stock logic in Inventory feature.
 */
export default async function AdminInventoryPage({
  searchParams,
}: InventoryPageProps) {
  const identity = await requireAuthenticatedIdentity();
  const params = await searchParams;
  const result = await listInventory(identity, {
    query: params.query,
    page: params.page,
    lowStockOnly: params.lowStockOnly,
  });

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <h1 className="text-page-title font-semibold text-text-primary">
          Inventory
        </h1>
        <p className="text-body text-text-secondary">
          Track on-hand, reserved, and available stock for{" "}
          {identity.membership.store.name}.
        </p>
      </div>

      <Suspense fallback={null}>
        <InventorySearch />
      </Suspense>

      <InventoryList items={result.items} />

      {result.totalPages > 1 ? (
        <p className="text-caption text-text-secondary">
          Page {result.page} of {result.totalPages} · {result.totalItems} items
        </p>
      ) : null}
    </main>
  );
}
