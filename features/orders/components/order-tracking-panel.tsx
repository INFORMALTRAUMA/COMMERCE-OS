import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  orderStatusBadgeVariant,
  orderStatusLabel,
  paymentStatusLabel,
} from "@/features/orders/lib/order-labels";
import { OrderTimeline } from "@/features/orders/components/order-timeline";
import type { OrderTrackingView } from "@/features/orders/types";

type OrderTrackingPanelProps = {
  tracking: OrderTrackingView;
  showDestination?: boolean;
};

function shipmentStatusLabel(status: string): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function OrderTrackingPanel({
  tracking,
  showDestination = true,
}: OrderTrackingPanelProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-caption text-text-secondary">Order status</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant={orderStatusBadgeVariant(tracking.orderStatus)}>
              {orderStatusLabel(tracking.orderStatus)}
            </Badge>
            <span className="text-caption text-text-secondary">
              Payment {paymentStatusLabel(tracking.paymentStatus)}
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-caption text-text-secondary">Delivery estimate</p>
          <p className="mt-2 text-body font-medium text-text-primary">
            {tracking.deliveryEstimateLabel ?? "Estimate pending"}
          </p>
          <p className="mt-1 text-caption text-text-secondary">
            {tracking.shippingMethodLabel}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-card-title font-semibold text-text-primary">
              Shipment
            </h2>
            {tracking.shipment ? (
              <p className="mt-1 text-caption text-text-secondary">
                {shipmentStatusLabel(tracking.shipment.status)}
                {tracking.shipment.carrier
                  ? ` · ${tracking.shipment.carrier}`
                  : ""}
              </p>
            ) : (
              <p className="mt-1 text-caption text-text-secondary">
                Not shipped yet
              </p>
            )}
          </div>
          {tracking.shipment?.trackingNumber ? (
            <div className="space-y-2 text-left sm:text-right">
              <p className="font-mono text-caption text-text-primary">
                {tracking.shipment.trackingNumber}
              </p>
              {tracking.shipment.trackingUrl ? (
                <Button asChild variant="outline" className="min-h-11">
                  <a
                    href={tracking.shipment.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open carrier tracking
                  </a>
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        {showDestination ? (
          <p className="mb-4 text-caption text-text-secondary">
            Heading to {tracking.shippingCity}, {tracking.shippingState}{" "}
            {tracking.shippingCountry}
          </p>
        ) : null}

        <h3 className="mb-3 text-body font-medium text-text-primary">
          Timeline
        </h3>
        <OrderTimeline events={tracking.timeline} />
      </div>
    </div>
  );
}
