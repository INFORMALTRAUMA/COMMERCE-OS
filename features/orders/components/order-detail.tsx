import type { ReactNode } from "react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import {
  orderStatusBadgeVariant,
  orderStatusLabel,
  paymentStatusLabel,
} from "@/features/orders/lib/order-labels";
import type { OrderView } from "@/features/orders/types";

type OrderDetailProps = {
  order: OrderView;
  actions?: ReactNode;
  invoiceSlot?: ReactNode;
};

export function OrderDetail({
  order,
  actions,
  invoiceSlot,
}: OrderDetailProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-page-title font-semibold text-text-primary">
              {order.orderNumber}
            </h1>
            <Badge variant={orderStatusBadgeVariant(order.status)}>
              {orderStatusLabel(order.status)}
            </Badge>
          </div>
          <p className="text-body text-text-secondary">
            Placed {new Date(order.createdAt).toLocaleString()} · Payment{" "}
            {paymentStatusLabel(order.paymentStatus)}
          </p>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-4">
        <div>
          <dt className="text-caption text-text-secondary">Total</dt>
          <dd className="text-card-title font-semibold text-text-primary">
            {formatMoneyMinor(order.totalAmount, order.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-text-secondary">Subtotal</dt>
          <dd className="font-medium text-text-primary">
            {formatMoneyMinor(order.subtotalAmount, order.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-text-secondary">Shipping</dt>
          <dd className="font-medium text-text-primary">
            {formatMoneyMinor(order.shippingAmount, order.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-text-secondary">Tax</dt>
          <dd className="font-medium text-text-primary">
            {formatMoneyMinor(order.taxAmount, order.currency)}
          </dd>
        </div>
      </dl>

      <section className="space-y-3">
        <h2 className="text-card-title font-semibold text-text-primary">
          Items
        </h2>
        <ul className="space-y-3">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex gap-3 rounded-2xl border border-border bg-surface p-3 shadow-sm"
            >
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">
                  {item.productName}
                </p>
                <p className="text-caption text-text-secondary">
                  {item.variantName}
                  {item.sku ? ` · ${item.sku}` : ""}
                </p>
                <p className="text-caption text-text-secondary">
                  Qty {item.quantity} ·{" "}
                  {formatMoneyMinor(item.lineTotalAmount, order.currency)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <h2 className="text-card-title font-semibold text-text-primary">
            Shipping
          </h2>
          <p className="mt-2 text-body text-text-primary">
            {order.shipping.fullName}
          </p>
          <p className="text-caption text-text-secondary">
            {order.shipping.line1}
            {order.shipping.line2 ? `, ${order.shipping.line2}` : ""}
          </p>
          <p className="text-caption text-text-secondary">
            {order.shipping.city}, {order.shipping.state}{" "}
            {order.shipping.postalCode}
          </p>
          <p className="mt-2 text-caption text-text-secondary">
            {order.shippingMethodLabel}
          </p>
        </section>
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <h2 className="text-card-title font-semibold text-text-primary">
            Contact
          </h2>
          <p className="mt-2 text-body text-text-primary">{order.email}</p>
          {order.phone ? (
            <p className="text-caption text-text-secondary">{order.phone}</p>
          ) : null}
          {order.customerNote ? (
            <p className="mt-3 text-caption text-text-secondary">
              Note: {order.customerNote}
            </p>
          ) : null}
        </section>
      </div>

      {invoiceSlot}
    </div>
  );
}
