import { Suspense } from "react";

import { OrderList, OrderSearch } from "@/features/orders/components";
import { listAdminOrders } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

type AdminOrdersPageProps = {
  searchParams: Promise<{
    query?: string;
    status?: string;
    page?: string;
  }>;
};

/**
 * Admin orders list — thin page; business rules in Orders feature.
 */
export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const identity = await requireAuthenticatedIdentity();
  const params = await searchParams;
  const result = await listAdminOrders(identity, {
    query: params.query,
    status: params.status,
    page: params.page,
  });

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <h1 className="text-page-title font-semibold text-text-primary">
          Orders
        </h1>
        <p className="text-body text-text-secondary">
          Manage order lifecycle for {identity.membership.store.name}.
        </p>
      </div>

      <Suspense fallback={null}>
        <OrderSearch basePath="/admin/orders" />
      </Suspense>

      <OrderList
        items={result.items}
        detailBasePath="/admin/orders"
        actionLabel="Manage"
        emptyMessage="No orders yet. Orders appear here after checkout."
      />

      {result.totalPages > 1 ? (
        <p className="text-caption text-text-secondary">
          Page {result.page} of {result.totalPages} · {result.totalItems} orders
        </p>
      ) : null}
    </main>
  );
}
