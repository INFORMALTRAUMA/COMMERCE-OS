import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InventoryHistory,
  StockAdjustForm,
} from "@/features/inventory/components";
import {
  getInventoryItem,
  listInventoryHistory,
} from "@/features/inventory/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

type InventoryDetailPageProps = {
  params: Promise<{ inventoryItemId: string }>;
};

/**
 * Inventory detail — adjust stock + history.
 */
export default async function InventoryDetailPage({
  params,
}: InventoryDetailPageProps) {
  const { inventoryItemId } = await params;
  const identity = await requireAuthenticatedIdentity();

  let item;
  try {
    item = await getInventoryItem(identity, inventoryItemId);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const history = await listInventoryHistory(identity, inventoryItemId);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            {item.productName}
          </h1>
          <p className="text-body text-text-secondary">
            {item.sku ?? "No SKU"} · {item.warehouseName}
          </p>
          {item.isLowStock ? (
            <Badge variant="warning">Low stock</Badge>
          ) : (
            <Badge variant="success">In stock</Badge>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/inventory">Back</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/admin/products/${item.productId}`}>Product</Link>
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div>
          <dt className="text-caption text-text-secondary">On hand</dt>
          <dd className="text-card-title font-semibold text-text-primary">
            {item.onHand}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-text-secondary">Reserved</dt>
          <dd className="text-card-title font-semibold text-text-primary">
            {item.reserved}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-text-secondary">Available</dt>
          <dd className="text-card-title font-semibold text-text-primary">
            {item.available}
          </dd>
        </div>
      </dl>

      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className="text-card-title font-semibold text-text-primary">
          Adjust stock
        </h2>
        <div className="mt-4">
          <StockAdjustForm
            inventoryItemId={item.id}
            currentOnHand={item.onHand}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-card-title font-semibold text-text-primary">
          History
        </h2>
        <InventoryHistory movements={history} />
      </section>
    </main>
  );
}
