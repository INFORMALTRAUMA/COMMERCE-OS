import { Suspense } from "react";

import {
  AnalyticsInsightsPanel,
  AnalyticsTopProductsPanel,
  ConversionMetricsPanel,
  CustomersOverviewPanel,
  OrdersOverviewPanel,
  OverviewMetricCards,
} from "@/features/analytics/components/analytics-panels";
import { AnalyticsFilters } from "@/features/analytics/components/analytics-filters";
import { AnalyticsSalesChart } from "@/features/analytics/components/analytics-sales-chart";
import type { AnalyticsDashboardView } from "@/features/analytics/types/analytics-explorer";

type AnalyticsDashboardProps = {
  dashboard: AnalyticsDashboardView;
};

function buildExportHref(dashboard: AnalyticsDashboardView): string {
  const params = new URLSearchParams({
    preset: dashboard.range.preset,
  });
  if (dashboard.range.preset === "custom") {
    params.set("from", dashboard.range.from.slice(0, 10));
    params.set("to", new Date(new Date(dashboard.range.to).getTime() - 1)
      .toISOString()
      .slice(0, 10));
  }
  return `/api/admin/analytics/export?${params.toString()}`;
}

/**
 * Analytics explorer — insight-led business metrics for a date range.
 */
export function AnalyticsDashboard({ dashboard }: AnalyticsDashboardProps) {
  const customFrom =
    dashboard.range.preset === "custom"
      ? dashboard.range.from.slice(0, 10)
      : undefined;
  const customTo =
    dashboard.range.preset === "custom"
      ? new Date(new Date(dashboard.range.to).getTime() - 1)
          .toISOString()
          .slice(0, 10)
      : undefined;

  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={null}>
        <AnalyticsFilters
          preset={dashboard.range.preset}
          from={customFrom}
          to={customTo}
          exportHref={buildExportHref(dashboard)}
        />
      </Suspense>

      <OverviewMetricCards metrics={dashboard.revenueOverview} />

      <AnalyticsSalesChart
        series={dashboard.salesSeries}
        currency={dashboard.currency}
        rangeLabel={dashboard.range.label}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <OrdersOverviewPanel
          overview={dashboard.ordersOverview}
          currency={dashboard.currency}
        />
        <CustomersOverviewPanel overview={dashboard.customersOverview} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ConversionMetricsPanel conversion={dashboard.conversion} />
        <AnalyticsTopProductsPanel products={dashboard.topProducts} />
      </div>

      <AnalyticsInsightsPanel insights={dashboard.insights} />

      <p className="text-caption text-text-secondary">
        Updated {new Date(dashboard.generatedAt).toLocaleString()} · comparisons
        use the equal-length period before {dashboard.range.label.toLowerCase()}.
      </p>
    </div>
  );
}
