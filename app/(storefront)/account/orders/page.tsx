import { Suspense } from "react";

import { AccountShell } from "@/features/customers/components";
import { OrderList, OrderSearch } from "@/features/orders/components";
import { listCustomerOrders } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

type AccountOrdersPageProps = {
  searchParams: Promise<{
    query?: string;
    status?: string;
    page?: string;
  }>;
};

/**
 * Customer order history — integrated into account shell.
 */
export default async function AccountOrdersPage({
  searchParams,
}: AccountOrdersPageProps) {
  const identity = await requireAuthenticatedIdentity();
  const params = await searchParams;
  const result = await listCustomerOrders(identity, {
    query: params.query,
    status: params.status,
    page: params.page,
  });

  return (
    <AccountShell
      currentPath="/account/orders"
      title="Your orders"
      description="Track status, invoices, and past purchases."
    >
      <Suspense fallback={null}>
        <OrderSearch basePath="/account/orders" />
      </Suspense>

      <OrderList
        items={result.items}
        detailBasePath="/account/orders"
        emptyMessage="You have not placed any orders yet."
        layout="compact-ledger"
      />

      {result.totalPages > 1 ? (
        <p className="text-caption text-text-secondary">
          Page {result.page} of {result.totalPages} · {result.totalItems} orders
        </p>
      ) : null}
    </AccountShell>
  );
}
