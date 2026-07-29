import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DashboardInventoryAlert } from "@/features/analytics/types";

type InventoryAlertsPanelProps = {
  alerts: DashboardInventoryAlert[];
};

export function InventoryAlertsPanel({ alerts }: InventoryAlertsPanelProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-card-title font-semibold text-text-primary">
          Inventory alerts
        </h2>
        <Button asChild variant="outline" size="sm" className="min-h-11">
          <Link href="/admin/inventory?lowStockOnly=true">Manage</Link>
        </Button>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-body text-text-secondary">
            No low-stock alerts. Stock levels look healthy.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface-muted/40 p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-text-primary">
                  {alert.productName}
                </p>
                <p className="text-caption text-text-secondary">
                  {alert.variantName}
                  {alert.sku ? ` · ${alert.sku}` : ""}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <Badge variant="warning">Low</Badge>
                <p className="mt-1 text-caption text-text-secondary">
                  {alert.available} available
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
