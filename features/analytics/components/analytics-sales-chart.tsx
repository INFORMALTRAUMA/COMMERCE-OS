"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { SalesDayPoint } from "@/features/analytics/types/analytics-explorer";

type AnalyticsSalesChartProps = {
  series: SalesDayPoint[];
  currency: string;
  rangeLabel: string;
};

export function AnalyticsSalesChart({
  series,
  currency,
  rangeLabel,
}: AnalyticsSalesChartProps) {
  const hasData = series.some((point) => point.revenue > 0 || point.orders > 0);

  if (!hasData) {
    return (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-6 text-center">
        <p className="text-body text-text-secondary">
          Sales trends appear after paid orders in this range.
        </p>
      </div>
    );
  }

  const chartData = series.map((point) => ({
    ...point,
    revenueMajor: point.revenue / 100,
  }));

  const dense = series.length > 45;

  return (
    <div className="w-full min-w-0 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-card-title font-semibold text-text-primary">
          Sales trends
        </p>
        <p className="text-caption text-text-secondary">{rangeLabel}</p>
      </div>
      <div className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="analyticsRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={dense ? "preserveStartEnd" : 0}
              minTickGap={dense ? 28 : 16}
              hide={series.length > 60}
            />
            <YAxis
              yAxisId="revenue"
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={52}
              tickFormatter={(value: number) =>
                formatMoneyMinor(Math.round(value * 100), currency).replace(
                  /\.00$/,
                  "",
                )
              }
            />
            <YAxis
              yAxisId="orders"
              orientation="right"
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={32}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "0.75rem",
              }}
              labelStyle={{ color: "var(--text-primary)" }}
              formatter={(value: number, name: string) => {
                if (name === "Revenue") {
                  return [
                    formatMoneyMinor(Math.round(value * 100), currency),
                    name,
                  ];
                }
                return [String(value), name];
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }}
            />
            <Area
              yAxisId="revenue"
              type="monotone"
              dataKey="revenueMajor"
              stroke="var(--chart-1)"
              fill="url(#analyticsRevenueFill)"
              strokeWidth={2}
              name="Revenue"
            />
            <Bar
              yAxisId="orders"
              dataKey="orders"
              fill="var(--chart-2)"
              opacity={0.55}
              name="Orders"
              radius={[4, 4, 0, 0]}
              maxBarSize={18}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
