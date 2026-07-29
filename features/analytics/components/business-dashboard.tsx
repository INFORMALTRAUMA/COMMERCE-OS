import Link from "next/link";

import { Button } from "@/components/ui/button";
import { BusinessInsightsPanel } from "@/features/analytics/components/business-insights-panel";
import { InventoryAlertsPanel } from "@/features/analytics/components/inventory-alerts-panel";
import { PopularProductsPanel } from "@/features/analytics/components/popular-products-panel";
import { QuickActionsPanel } from "@/features/analytics/components/quick-actions-panel";
import { RecentOrdersPanel } from "@/features/analytics/components/recent-orders-panel";
import { RevenueCards } from "@/features/analytics/components/revenue-cards";
import { SalesChart } from "@/features/analytics/components/sales-chart";
import type { BusinessDashboardView } from "@/features/analytics/types";

type BusinessDashboardProps = {
  dashboard: BusinessDashboardView;
};

export function BusinessDashboard({ dashboard }: BusinessDashboardProps) {
  if (dashboard.isEmpty) {
    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center shadow-sm">
          <h2 className="text-card-title font-semibold text-text-primary">
            What does {dashboard.storeName} need today?
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-body text-text-secondary">
            No sales yet. Add products, set inventory, and open your storefront
            to start seeing revenue, orders, and stock alerts here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild className="min-h-11">
              <Link href="/admin/products/new">Add product</Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/admin/inventory">Set inventory</Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/">View storefront</Link>
            </Button>
          </div>
        </section>
        <QuickActionsPanel actions={dashboard.quickActions} />
        <BusinessInsightsPanel insights={dashboard.insights} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <RevenueCards cards={dashboard.revenueCards} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <SalesChart
          series={dashboard.salesSeries}
          currency={dashboard.summary.currency}
        />
        <BusinessInsightsPanel insights={dashboard.insights} />
      </div>

      <QuickActionsPanel actions={dashboard.quickActions} />

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <RecentOrdersPanel orders={dashboard.recentOrders} />
        <InventoryAlertsPanel alerts={dashboard.inventoryAlerts} />
        <PopularProductsPanel products={dashboard.popularProducts} />
      </div>
    </div>
  );
}
