import { resolveStoreCurrency } from "@/features/settings/services";
import { PERMISSIONS } from "@/config/constants";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { assertAnalyticsPermission } from "@/features/analytics/services/analytics-permissions";
import {
  parseAnalyticsRangeQuery,
  presetLabel,
} from "@/features/analytics/validation";
import type {
  AnalyticsDashboardView,
  AnalyticsInsight,
  AnalyticsPreset,
  AnalyticsRange,
  AnalyticsTopProduct,
  ConversionMetrics,
  CustomersOverview,
  OrdersOverview,
  OverviewMetric,
  SalesDayPoint,
} from "@/features/analytics/types/analytics-explorer";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";

const log = createLogger("analytics.explorer");

const PAID_STATUSES = ["PAID", "FULFILLING", "SHIPPED", "COMPLETED"] as const;

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function addUtcDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function percentDelta(current: number, previous: number): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

function dayLabel(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function resolveRange(input: {
  preset: AnalyticsPreset;
  from?: string;
  to?: string;
}): AnalyticsRange {
  const now = new Date();
  const today = startOfUtcDay(now);
  const tomorrow = addUtcDays(today, 1);

  let from: Date;
  let to: Date = tomorrow;

  switch (input.preset) {
    case "7d":
      from = addUtcDays(today, -6);
      break;
    case "14d":
      from = addUtcDays(today, -13);
      break;
    case "90d":
      from = addUtcDays(today, -89);
      break;
    case "custom":
      from = new Date(`${input.from!}T00:00:00.000Z`);
      to = addUtcDays(new Date(`${input.to!}T00:00:00.000Z`), 1);
      break;
    case "30d":
    default:
      from = addUtcDays(today, -29);
      break;
  }

  const durationMs = to.getTime() - from.getTime();
  const previousTo = from;
  const previousFrom = new Date(from.getTime() - durationMs);

  return {
    preset: input.preset,
    from: from.toISOString(),
    to: to.toISOString(),
    label:
      input.preset === "custom"
        ? `${from.toISOString().slice(0, 10)} → ${addUtcDays(to, -1).toISOString().slice(0, 10)}`
        : presetLabel(input.preset),
    previousFrom: previousFrom.toISOString(),
    previousTo: previousTo.toISOString(),
  };
}

function buildExplorerInsights(input: {
  revenue: number;
  previousRevenue: number;
  ordersOverview: OrdersOverview;
  customers: CustomersOverview;
  conversion: ConversionMetrics;
  topProducts: AnalyticsTopProduct[];
}): AnalyticsInsight[] {
  const insights: AnalyticsInsight[] = [];

  if (input.ordersOverview.pendingPayment > 0) {
    insights.push({
      id: "pending-payment",
      tone: "warning",
      title: `${input.ordersOverview.pendingPayment} unpaid order${input.ordersOverview.pendingPayment === 1 ? "" : "s"} in this period`,
      body: "Recover revenue by following up before reservations expire.",
      href: "/admin/orders?status=PENDING_PAYMENT",
    });
  }

  if (input.conversion.paymentConversionPercent < 60 && input.ordersOverview.totalOrders >= 5) {
    insights.push({
      id: "low-payment-conversion",
      tone: "warning",
      title: "Payment conversion is soft",
      body: `${input.conversion.paymentConversionPercent}% of orders become paid. Simplify checkout or nudge abandoned checkouts.`,
      href: "/admin/settings/store",
    });
  }

  if (input.revenue > input.previousRevenue && input.previousRevenue > 0) {
    insights.push({
      id: "revenue-growth",
      tone: "success",
      title: "Revenue grew vs the previous period",
      body: "Double down on top products and keep fulfillment fast.",
      href: "/admin/products",
    });
  } else if (
    input.revenue < input.previousRevenue &&
    input.previousRevenue > 0
  ) {
    insights.push({
      id: "revenue-down",
      tone: "warning",
      title: "Revenue dipped vs the previous period",
      body: "Review promotions, stockouts, and traffic to your bestsellers.",
      href: "/admin/promotions",
    });
  }

  if (input.customers.repeatRatePercent >= 25) {
    insights.push({
      id: "loyal-customers",
      tone: "success",
      title: "Healthy repeat purchases",
      body: `${input.customers.repeatRatePercent}% of buyers ordered more than once — reward loyalty with offers.`,
      href: "/admin/promotions",
    });
  } else if (
    input.customers.totalCustomers >= 5 &&
    input.customers.repeatRatePercent < 10
  ) {
    insights.push({
      id: "low-repeat",
      tone: "info",
      title: "Most buyers are first-time",
      body: "Win a second purchase with email follow-ups or a welcome coupon.",
      href: "/admin/promotions/new",
    });
  }

  if (input.topProducts[0]) {
    insights.push({
      id: "hero-product",
      tone: "info",
      title: `${input.topProducts[0].productName} drives ${input.topProducts[0].sharePercent}% of units`,
      body: "Protect stock and feature it on the homepage.",
      href: "/admin/marketing",
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "steady",
      tone: "neutral",
      title: "Steady period — no urgent flags",
      body: "Use the charts to spot quieter days and plan campaigns.",
      href: "/admin/orders",
    });
  }

  return insights.slice(0, 5);
}

/**
 * Analytics explorer — date-filtered insights for business owners.
 */
export async function getAnalyticsDashboard(
  identity: AuthenticatedIdentity,
  input: unknown = {},
): Promise<AnalyticsDashboardView> {
  assertAnalyticsPermission(
    identity.membership.role,
    PERMISSIONS.ANALYTICS_VIEW,
  );

  const query = parseAnalyticsRangeQuery(input);
  const range = resolveRange(query);
  const storeId = identity.membership.store.id;
  const currency = await resolveStoreCurrency();
  const prisma = getPrisma();

  const from = new Date(range.from);
  const to = new Date(range.to);
  const previousFrom = new Date(range.previousFrom);
  const previousTo = new Date(range.previousTo);

  const [
    periodAgg,
    previousAgg,
    statusGroups,
    periodOrders,
    previousOrders,
    seriesOrders,
    orderItems,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: {
        storeId,
        status: { in: [...PAID_STATUSES] },
        createdAt: { gte: from, lt: to },
      },
      _sum: { totalAmount: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: {
        storeId,
        status: { in: [...PAID_STATUSES] },
        createdAt: { gte: previousFrom, lt: previousTo },
      },
      _sum: { totalAmount: true },
      _count: { _all: true },
    }),
    prisma.order.groupBy({
      by: ["status"],
      where: { storeId, createdAt: { gte: from, lt: to } },
      _count: { _all: true },
    }),
    prisma.order.findMany({
      where: { storeId, createdAt: { gte: from, lt: to } },
      select: { email: true },
    }),
    prisma.order.findMany({
      where: { storeId, createdAt: { gte: previousFrom, lt: previousTo } },
      select: { email: true },
    }),
    prisma.order.findMany({
      where: {
        storeId,
        status: { in: [...PAID_STATUSES] },
        createdAt: { gte: from, lt: to },
      },
      select: { createdAt: true, totalAmount: true },
    }),
    prisma.orderItem.findMany({
      where: {
        order: {
          storeId,
          status: { in: [...PAID_STATUSES] },
          createdAt: { gte: from, lt: to },
        },
      },
      select: {
        productId: true,
        productName: true,
        quantity: true,
        lineTotalAmount: true,
      },
    }),
  ]);


  const countByStatus = (groups: typeof statusGroups, status: string) =>
    groups.find((row) => row.status === status)?._count._all ?? 0;

  const revenue = periodAgg._sum.totalAmount ?? 0;
  const previousRevenue = previousAgg._sum.totalAmount ?? 0;
  const paidOrders = periodAgg._count._all;
  const previousPaidOrders = previousAgg._count._all;

  const totalOrders = periodOrders.length;
  const pendingPayment = countByStatus(statusGroups, "PENDING_PAYMENT");

  const cancelled = countByStatus(statusGroups, "CANCELLED");
  const fulfilling = countByStatus(statusGroups, "FULFILLING");
  const shipped = countByStatus(statusGroups, "SHIPPED");
  const completed = countByStatus(statusGroups, "COMPLETED");
  const paidLike =
    countByStatus(statusGroups, "PAID") + fulfilling + shipped + completed;

  const averageOrderValue =
    paidOrders > 0 ? Math.round(revenue / paidOrders) : 0;

  const ordersOverview: OrdersOverview = {
    totalOrders,
    paidOrders: paidLike,
    pendingPayment,
    cancelled,
    fulfilling,
    shipped,
    completed,
    averageOrderValue,
    hint:
      totalOrders === 0
        ? "No orders in this range yet"
        : `${pendingPayment} still awaiting payment`,
  };

  const customerOrderCounts = new Map<string, number>();
  for (const order of periodOrders) {
    const key = order.email.trim().toLowerCase();
    if (!key) continue;
    customerOrderCounts.set(key, (customerOrderCounts.get(key) ?? 0) + 1);
  }
  const totalCustomers = customerOrderCounts.size;
  const returningCustomers = [...customerOrderCounts.values()].filter(
    (count) => count > 1,
  ).length;
  const previousCustomerSet = new Set(
    previousOrders
      .map((order) => order.email.trim().toLowerCase())
      .filter(Boolean),
  );
  let newCustomers = 0;
  for (const email of customerOrderCounts.keys()) {
    if (!previousCustomerSet.has(email)) {
      newCustomers += 1;
    }
  }
  const repeatRatePercent =
    totalCustomers > 0
      ? Math.round((returningCustomers / totalCustomers) * 100)
      : 0;

  const customersOverview: CustomersOverview = {
    totalCustomers,
    newCustomers,
    returningCustomers,
    repeatRatePercent,
    hint:
      totalCustomers === 0
        ? "Customer insights appear after checkout"
        : `${newCustomers} new vs prior period`,
  };

  const paymentConversionPercent =
    totalOrders > 0 ? Math.round((paidLike / totalOrders) * 100) : 0;
  const fulfillmentRatePercent =
    paidLike > 0
      ? Math.round(((shipped + completed) / paidLike) * 100)
      : 0;

  const conversion: ConversionMetrics = {
    paymentConversionPercent,
    fulfillmentRatePercent,
    repeatPurchasePercent: repeatRatePercent,
    averageOrderValue,
    currency,
    hint:
      totalOrders === 0
        ? "Conversion metrics need order volume"
        : "Based on orders in this range (not website sessions)",
  };

  const revenueOverview: OverviewMetric[] = [
    {
      id: "revenue",
      label: "Revenue",
      value: formatMoneyMinor(revenue, currency),
      hint: "Paid orders in range",
      deltaPercent: percentDelta(revenue, previousRevenue),
      tone: revenue >= previousRevenue ? "success" : "warning",
    },
    {
      id: "orders",
      label: "Paid orders",
      value: String(paidOrders),
      hint: `of ${totalOrders} placed`,
      deltaPercent: percentDelta(paidOrders, previousPaidOrders),
    },
    {
      id: "aov",
      label: "Average order",
      value: formatMoneyMinor(averageOrderValue, currency),
      hint: "Per paid order",
      deltaPercent: null,
    },
    {
      id: "customers",
      label: "Customers",
      value: String(totalCustomers),
      hint: `${returningCustomers} returning`,
      deltaPercent: percentDelta(totalCustomers, previousCustomerSet.size),
    },
  ];

  const seriesMap = new Map<string, SalesDayPoint>();
  const cursor = startOfUtcDay(from);
  const endExclusive = startOfUtcDay(to);
  for (
    let day = cursor;
    day < endExclusive;
    day = addUtcDays(day, 1)
  ) {
    const key = day.toISOString().slice(0, 10);
    seriesMap.set(key, {
      date: key,
      label: dayLabel(key),
      revenue: 0,
      orders: 0,
    });
  }
  for (const order of seriesOrders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const point = seriesMap.get(key);
    if (point) {
      point.revenue += order.totalAmount;
      point.orders += 1;
    }
  }
  const salesSeries = [...seriesMap.values()];

  const popularMap = new Map<
    string,
    { productName: string; unitsSold: number; revenue: number }
  >();
  let totalUnits = 0;
  for (const line of orderItems) {
    const current = popularMap.get(line.productId) ?? {
      productName: line.productName,
      unitsSold: 0,
      revenue: 0,
    };
    current.unitsSold += line.quantity;
    current.revenue += line.lineTotalAmount;
    current.productName = line.productName;
    popularMap.set(line.productId, current);
    totalUnits += line.quantity;
  }
  const topProducts: AnalyticsTopProduct[] = [...popularMap.entries()]
    .map(([productId, value]) => ({
      productId,
      productName: value.productName,
      unitsSold: value.unitsSold,
      revenue: value.revenue,
      currency,
      sharePercent:
        totalUnits > 0
          ? Math.round((value.unitsSold / totalUnits) * 100)
          : 0,
    }))
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
    .slice(0, 8);

  const insights = buildExplorerInsights({
    revenue,
    previousRevenue,
    ordersOverview,
    customers: customersOverview,
    conversion,
    topProducts,
  });

  log.info(
    {
      storeId,
      preset: range.preset,
      revenue,
      orders: totalOrders,
    },
    "Analytics dashboard loaded",
  );

  return {
    storeName: identity.membership.store.name,
    generatedAt: new Date().toISOString(),
    currency,
    range,
    revenueOverview,
    ordersOverview,
    customersOverview,
    conversion,
    salesSeries,
    topProducts,
    insights,
    totals: {
      revenue,
      previousRevenue,
      orders: paidOrders,
      previousOrders: previousPaidOrders,
    },
  };
}

/**
 * CSV export rows for the selected analytics range.
 */
export async function exportAnalyticsCsv(
  identity: AuthenticatedIdentity,
  input: unknown = {},
): Promise<{ filename: string; csv: string }> {
  const dashboard = await getAnalyticsDashboard(identity, input);
  const lines = [
    ["Metric", "Value", "Notes"],
    ["Range", dashboard.range.label, `${dashboard.range.from} → ${dashboard.range.to}`],
    ["Revenue", String(dashboard.totals.revenue), dashboard.currency],
    [
      "Previous period revenue",
      String(dashboard.totals.previousRevenue),
      dashboard.currency,
    ],
    ["Paid orders", String(dashboard.totals.orders), ""],
    [
      "Payment conversion %",
      String(dashboard.conversion.paymentConversionPercent),
      dashboard.conversion.hint,
    ],
    [
      "Fulfillment rate %",
      String(dashboard.conversion.fulfillmentRatePercent),
      "",
    ],
    [
      "Customers",
      String(dashboard.customersOverview.totalCustomers),
      `${dashboard.customersOverview.returningCustomers} returning`,
    ],
    [
      "Average order value",
      String(dashboard.conversion.averageOrderValue),
      dashboard.currency,
    ],
    [],
    ["Date", "Revenue", "Orders"],
    ...dashboard.salesSeries.map((point) => [
      point.date,
      String(point.revenue),
      String(point.orders),
    ]),
    [],
    ["Product", "Units", "Revenue", "Share %"],
    ...dashboard.topProducts.map((product) => [
      product.productName,
      String(product.unitsSold),
      String(product.revenue),
      String(product.sharePercent),
    ]),
  ];

  const csv = lines
    .map((row) =>
      row
        .map((cell) => {
          const value = cell ?? "";
          if (/[",\n]/.test(value)) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        })
        .join(","),
    )
    .join("\n");

  const filename = `analytics-${dashboard.range.preset}-${dashboard.range.from.slice(0, 10)}.csv`;
  return { filename, csv };
}
