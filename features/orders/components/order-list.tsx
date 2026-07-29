import Link from "next/link";

import { Rows } from "@/components/editorial";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import {
  orderStatusBadgeVariant,
  orderStatusLabel,
  paymentStatusLabel,
} from "@/features/orders/lib/order-labels";
import type { OrderListItem } from "@/features/orders/types";

type OrderListProps = {
  items: OrderListItem[];
  detailBasePath: string;
  emptyMessage?: string;
  actionLabel?: string;
  /**
   * `ledger` — rule-separated rows for the customer account (one DOM, no cards).
   * `compact-ledger` — denser version for the shopping-account workspace.
   * `table` — admin-oriented table with a mobile card fallback.
   */
  layout?: "compact-ledger" | "ledger" | "table";
};

export function OrderList({
  items,
  detailBasePath,
  emptyMessage = "No orders yet.",
  actionLabel = "View",
  layout = "table",
}: OrderListProps) {
  if (items.length === 0) {
    return (
      <div
        className={
          layout === "ledger"
            ? "border-t border-rule py-8"
            : "border-t border-rule py-8 text-center"
        }
      >
        <p className="text-body text-text-secondary">{emptyMessage}</p>
      </div>
    );
  }

  if (layout === "ledger" || layout === "compact-ledger") {
    return (
      <Rows aria-label="Orders" compact={layout === "compact-ledger"}>
        {items.map((order) => (
          <Rows.Item
            key={order.id}
            href={`${detailBasePath}/${order.id}`}
            title={order.orderNumber}
            meta={`${orderStatusLabel(order.status)} · ${new Date(order.createdAt).toLocaleDateString()} · ${order.itemCount} ${order.itemCount === 1 ? "item" : "items"}`}
            trailing={
              <span data-numeric>
                {formatMoneyMinor(order.totalAmount, order.currency)}
              </span>
            }
          />
        ))}
      </Rows>
    );
  }

  return (
    <>
      <ul className="border-b border-rule md:hidden">
        {items.map((order) => (
          <li
            key={order.id}
            className="border-t border-rule py-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <Link
                  href={`${detailBasePath}/${order.id}`}
                  className="block truncate font-medium text-text-primary"
                >
                  {order.orderNumber}
                </Link>
                <p className="text-caption text-text-secondary">{order.email}</p>
              </div>
              <Badge variant={orderStatusBadgeVariant(order.status)}>
                {orderStatusLabel(order.status)}
              </Badge>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-caption">
              <div>
                <dt className="text-text-secondary">Total</dt>
                <dd className="font-medium text-text-primary">
                  {formatMoneyMinor(order.totalAmount, order.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-text-secondary">Items</dt>
                <dd className="font-medium text-text-primary">
                  {order.itemCount}
                </dd>
              </div>
              <div>
                <dt className="text-text-secondary">Payment</dt>
                <dd className="font-medium text-text-primary">
                  {paymentStatusLabel(order.paymentStatus)}
                </dd>
              </div>
              <div>
                <dt className="text-text-secondary">Placed</dt>
                <dd className="font-medium text-text-primary">
                  {new Date(order.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
            <Button asChild variant="outline" className="mt-4 min-h-11 w-full">
              <Link href={`${detailBasePath}/${order.id}`}>{actionLabel}</Link>
            </Button>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto border border-rule md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <p className="font-medium text-text-primary">
                    {order.orderNumber}
                  </p>
                  <p className="text-caption text-text-secondary">
                    {new Date(order.createdAt).toLocaleString()} ·{" "}
                    {order.itemCount} items
                  </p>
                </TableCell>
                <TableCell className="text-caption text-text-secondary">
                  {order.email}
                </TableCell>
                <TableCell>
                  <Badge variant={orderStatusBadgeVariant(order.status)}>
                    {orderStatusLabel(order.status)}
                  </Badge>
                </TableCell>
                <TableCell className="text-caption">
                  {paymentStatusLabel(order.paymentStatus)}
                </TableCell>
                <TableCell className="text-right font-medium" data-numeric>
                  {formatMoneyMinor(order.totalAmount, order.currency)}
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`${detailBasePath}/${order.id}`}>
                      {actionLabel}
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
