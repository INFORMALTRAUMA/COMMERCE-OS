import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import {
  orderStatusBadgeVariant,
  orderStatusLabel,
} from "@/features/orders/lib/order-labels";
import type { DashboardRecentOrder } from "@/features/analytics/types";
import type { OrderStatus } from "@/features/orders/types";

type RecentOrdersPanelProps = {
  orders: DashboardRecentOrder[];
};

export function RecentOrdersPanel({ orders }: RecentOrdersPanelProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-card-title font-semibold text-text-primary">
          Recent orders
        </h2>
        <Button asChild variant="outline" size="sm" className="min-h-11">
          <Link href="/admin/orders">View all</Link>
        </Button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-body text-text-secondary">
            No orders yet. When customers checkout, they show up here.
          </p>
          <Button asChild className="mt-4 min-h-11">
            <Link href="/">Open storefront</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="block truncate font-medium text-text-primary"
                >
                  {order.orderNumber}
                </Link>
                <p className="truncate text-caption text-text-secondary">
                  {order.email}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <Badge
                  variant={orderStatusBadgeVariant(order.status as OrderStatus)}
                >
                  {orderStatusLabel(order.status as OrderStatus)}
                </Badge>
                <p className="mt-1 text-caption font-medium text-text-primary">
                  {formatMoneyMinor(order.totalAmount, order.currency)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
