import Link from "next/link";

import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type {
  AnalyticsInsight,
  AnalyticsTopProduct,
  ConversionMetrics,
  CustomersOverview,
  OrdersOverview,
  OverviewMetric,
} from "@/features/analytics/types/analytics-explorer";
import { cn } from "@/lib/utils";

export function OverviewMetricCards({ metrics }: { metrics: OverviewMetric[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <li
          key={metric.id}
          className="rounded-2xl border border-border bg-surface p-4 shadow-sm"
        >
          <p className="text-caption text-text-secondary">{metric.label}</p>
          <p className="mt-2 text-card-title font-semibold text-text-primary">
            {metric.value}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <p className="text-caption text-text-secondary">{metric.hint}</p>
            {metric.deltaPercent != null ? (
              <span
                className={cn(
                  "text-caption font-medium",
                  metric.deltaPercent > 0
                    ? "text-success"
                    : metric.deltaPercent < 0
                      ? "text-error"
                      : "text-text-secondary",
                )}
              >
                {metric.deltaPercent > 0 ? "+" : ""}
                {metric.deltaPercent}% vs prior
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function OrdersOverviewPanel({
  overview,
  currency,
}: {
  overview: OrdersOverview;
  currency: string;
}) {
  const rows = [
    { label: "Placed", value: overview.totalOrders },
    { label: "Paid", value: overview.paidOrders },
    { label: "Awaiting payment", value: overview.pendingPayment },
    { label: "Fulfilling", value: overview.fulfilling },
    { label: "Shipped", value: overview.shipped },
    { label: "Completed", value: overview.completed },
    { label: "Cancelled", value: overview.cancelled },
  ];

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="text-card-title font-semibold text-text-primary">
        Orders overview
      </h2>
      <p className="mt-1 text-caption text-text-secondary">{overview.hint}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label} className="rounded-xl bg-surface-muted/50 px-3 py-2">
            <dt className="text-caption text-text-secondary">{row.label}</dt>
            <dd className="mt-1 text-body font-semibold text-text-primary">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-caption text-text-secondary">
        AOV{" "}
        <span className="font-medium text-text-primary">
          {formatMoneyMinor(overview.averageOrderValue, currency)}
        </span>
      </p>
    </section>
  );
}

export function CustomersOverviewPanel({
  overview,
}: {
  overview: CustomersOverview;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="text-card-title font-semibold text-text-primary">
        Customers overview
      </h2>
      <p className="mt-1 text-caption text-text-secondary">{overview.hint}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-surface-muted/50 px-3 py-2">
          <dt className="text-caption text-text-secondary">Buyers</dt>
          <dd className="mt-1 text-body font-semibold text-text-primary">
            {overview.totalCustomers}
          </dd>
        </div>
        <div className="rounded-xl bg-surface-muted/50 px-3 py-2">
          <dt className="text-caption text-text-secondary">New</dt>
          <dd className="mt-1 text-body font-semibold text-text-primary">
            {overview.newCustomers}
          </dd>
        </div>
        <div className="rounded-xl bg-surface-muted/50 px-3 py-2">
          <dt className="text-caption text-text-secondary">Returning</dt>
          <dd className="mt-1 text-body font-semibold text-text-primary">
            {overview.returningCustomers}
          </dd>
        </div>
        <div className="rounded-xl bg-surface-muted/50 px-3 py-2">
          <dt className="text-caption text-text-secondary">Repeat rate</dt>
          <dd className="mt-1 text-body font-semibold text-text-primary">
            {overview.repeatRatePercent}%
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function ConversionMetricsPanel({
  conversion,
}: {
  conversion: ConversionMetrics;
}) {
  const rows = [
    {
      label: "Payment conversion",
      value: `${conversion.paymentConversionPercent}%`,
      hint: "Paid ÷ placed orders",
    },
    {
      label: "Fulfillment rate",
      value: `${conversion.fulfillmentRatePercent}%`,
      hint: "Shipped + completed ÷ paid",
    },
    {
      label: "Repeat purchase",
      value: `${conversion.repeatPurchasePercent}%`,
      hint: "Buyers with 2+ orders",
    },
    {
      label: "Average order value",
      value: formatMoneyMinor(conversion.averageOrderValue, conversion.currency),
      hint: "Per paid order",
    },
  ];

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="text-card-title font-semibold text-text-primary">
        Conversion metrics
      </h2>
      <p className="mt-1 text-caption text-text-secondary">{conversion.hint}</p>
      <ul className="mt-4 space-y-3">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
          >
            <div>
              <p className="font-medium text-text-primary">{row.label}</p>
              <p className="text-caption text-text-secondary">{row.hint}</p>
            </div>
            <p className="shrink-0 text-body font-semibold text-text-primary">
              {row.value}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AnalyticsTopProductsPanel({
  products,
}: {
  products: AnalyticsTopProduct[];
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="text-card-title font-semibold text-text-primary">
        Top products
      </h2>
      {products.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-body text-text-secondary">
            Top products appear after paid sales in this range.
          </p>
        </div>
      ) : (
        <ol className="mt-4 space-y-3">
          {products.map((product, index) => (
            <li key={product.productId} className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-caption font-medium text-text-secondary">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-text-primary">
                  {product.productName}
                </p>
                <p className="text-caption text-text-secondary">
                  {product.unitsSold} sold · {product.sharePercent}% of units ·{" "}
                  {formatMoneyMinor(product.revenue, product.currency)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

const toneClass: Record<AnalyticsInsight["tone"], string> = {
  info: "border-info/30 bg-info/5",
  warning: "border-warning/30 bg-warning/5",
  success: "border-success/30 bg-success/5",
  neutral: "border-border bg-surface-muted/40",
};

export function AnalyticsInsightsPanel({
  insights,
}: {
  insights: AnalyticsInsight[];
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="mb-4 text-card-title font-semibold text-text-primary">
        What to do next
      </h2>
      <ul className="space-y-3">
        {insights.map((insight) => {
          const content = (
            <>
              <p className="font-medium text-text-primary">{insight.title}</p>
              <p className="mt-1 text-caption text-text-secondary">
                {insight.body}
              </p>
            </>
          );
          return (
            <li
              key={insight.id}
              className={cn(
                "rounded-xl border px-4 py-3",
                toneClass[insight.tone],
              )}
            >
              {insight.href ? (
                <Link href={insight.href} className="block min-h-11">
                  {content}
                </Link>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
