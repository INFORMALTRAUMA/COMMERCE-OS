"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { SalesDayPoint } from "@/features/analytics/types";

type SalesChartProps = {
  series: SalesDayPoint[];
  currency: string;
};

export function SalesChart({ series, currency }: SalesChartProps) {
  const hasData = series.some((point) => point.revenue > 0 || point.orders > 0);

  if (!hasData) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-6 text-center">
        <p className="text-body text-text-secondary">
          Sales will appear here after your first paid order.
        </p>
      </div>
    );
  }

  const chartData = series.map((point) => ({
    ...point,
    revenueMajor: point.revenue / 100,
  }));

  return (
    <div className="h-64 w-full min-w-0 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:p-4">
      <p className="mb-3 text-card-title font-semibold text-text-primary">
        Revenue · 14 days
      </p>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(value: number) =>
                formatMoneyMinor(Math.round(value * 100), currency).replace(
                  /\.00$/,
                  "",
                )
              }
            />
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "0.75rem",
              }}
              labelStyle={{ color: "var(--text-primary)" }}
              formatter={(value: number) => [
                formatMoneyMinor(Math.round(value * 100), currency),
                "Revenue",
              ]}
            />
            <Area
              type="monotone"
              dataKey="revenueMajor"
              stroke="var(--chart-1)"
              fill="url(#revenueFill)"
              strokeWidth={2}
              name="Revenue"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
