import { appConfig } from "@/config/app.config";
import { PERMISSIONS } from "@/config/constants";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import {
  availableStock,
  isLowStock,
} from "@/features/inventory/lib/stock-math";
import { assertAnalyticsPermission } from "@/features/analytics/services/analytics-permissions";
import type {
  BusinessDashboardView,
  DashboardInsight,
  DashboardInventoryAlert,
  DashboardPopularProduct,
  DashboardRecentOrder,
  DashboardSalesSummary,
  RevenuePeriodCard,
  SalesDayPoint,
} from "@/features/analytics/types";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("analytics.dashboard");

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

async function sumRevenue(
  storeId: string,
  from: Date,
  to: Date,
): Promise<{ revenue: number; orders: number }> {
  const prisma = getPrisma();
  const result = await prisma.order.aggregate({
    where: {
      storeId,
      status: { in: [...PAID_STATUSES] },
      createdAt: { gte: from, lt: to },
    },
    _sum: { totalAmount: true },
    _count: { _all: true },
  });
  return {
    revenue: result._sum.totalAmount ?? 0,
    orders: result._count._all,
  };
}

function buildInsights(input: {
  summary: DashboardSalesSummary;
  inventoryAlerts: DashboardInventoryAlert[];
  popularProducts: DashboardPopularProduct[];
  recentOrders: DashboardRecentOrder[];
}): DashboardInsight[] {
  const insights: DashboardInsight[] = [];

  if (input.summary.awaitingPaymentCount > 0) {
    insights.push({
      id: "awaiting-payment",
      tone: "warning",
      title: `${input.summary.awaitingPaymentCount} order${input.summary.awaitingPaymentCount === 1 ? "" : "s"} waiting for payment`,
      body: "Follow up so reserved stock is not held longer than needed.",
      href: "/admin/orders?status=PENDING_PAYMENT",
    });
  }

  if (input.inventoryAlerts.length > 0) {
    insights.push({
      id: "low-stock",
      tone: "warning",
      title: `${input.inventoryAlerts.length} inventory alert${input.inventoryAlerts.length === 1 ? "" : "s"}`,
      body: "Top sellers may go out of stock — restock or adjust thresholds.",
      href: "/admin/inventory?lowStockOnly=true",
    });
  }

  if (input.summary.fulfillingCount > 0) {
    insights.push({
      id: "fulfilling",
      tone: "info",
      title: `${input.summary.fulfillingCount} order${input.summary.fulfillingCount === 1 ? "" : "s"} to pack`,
      body: "Mark fulfilling orders as shipped when labels are ready.",
      href: "/admin/orders?status=FULFILLING",
    });
  }

  if (
    input.summary.revenueLast7Days > input.summary.revenuePrevious7Days &&
    input.summary.revenuePrevious7Days > 0
  ) {
    insights.push({
      id: "revenue-up",
      tone: "success",
      title: "Revenue is up vs last week",
      body: "Keep momentum with popular products and timely fulfillment.",
      href: "/admin/products",
    });
  }

  if (input.popularProducts[0]) {
    insights.push({
      id: "top-product",
      tone: "info",
      title: `${input.popularProducts[0].productName} is leading sales`,
      body: "Check stock and merchandising for your top mover.",
      href: "/admin/products",
    });
  }

  if (
    insights.length === 0 &&
    input.recentOrders.length === 0 &&
    input.summary.revenueLast30Days === 0
  ) {
    insights.push({
      id: "get-started",
      tone: "neutral",
      title: "Your store is ready for its first sale",
      body: "Add products, stock inventory, then share your storefront.",
      href: "/admin/products/new",
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "steady",
      tone: "success",
      title: "Nothing urgent right now",
      body: "Orders and stock look steady. Review recent sales when you have a moment.",
      href: "/admin/orders",
    });
  }

  return insights.slice(0, 4);
}

/**
 * Business owner dashboard — answers “What does my business need today?”
 */
export async function getBusinessDashboard(
  identity: AuthenticatedIdentity,
): Promise<BusinessDashboardView> {
  assertAnalyticsPermission(
    identity.membership.role,
    PERMISSIONS.ANALYTICS_VIEW,
  );

  const storeId = identity.membership.store.id;
  const currency = appConfig.defaultCurrency;
  const prisma = getPrisma();
  const now = new Date();
  const today = startOfUtcDay(now);
  const tomorrow = addUtcDays(today, 1);
  const yesterday = addUtcDays(today, -1);
  const day7 = addUtcDays(today, -7);
  const day14 = addUtcDays(today, -14);
  const day30 = addUtcDays(today, -30);
  const seriesStart = addUtcDays(today, -13);

  const [
    todayStats,
    yesterdayStats,
    weekStats,
    prevWeekStats,
    monthStats,
    awaitingPayment,
    fulfillingCount,
    shippedCount,
    recentOrderRecords,
    inventoryRecords,
    paidOrderItems,
    seriesOrders,
  ] = await Promise.all([
    sumRevenue(storeId, today, tomorrow),
    sumRevenue(storeId, yesterday, today),
    sumRevenue(storeId, day7, tomorrow),
    sumRevenue(storeId, day14, day7),
    sumRevenue(storeId, day30, tomorrow),
    prisma.order.aggregate({
      where: { storeId, status: "PENDING_PAYMENT" },
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.order.count({ where: { storeId, status: "FULFILLING" } }),
    prisma.order.count({ where: { storeId, status: "SHIPPED" } }),
    prisma.order.findMany({
      where: { storeId },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        email: true,
        totalAmount: true,
        currency: true,
        createdAt: true,
      },
    }),
    prisma.inventoryItem.findMany({
      where: { storeId, trackInventory: true },
      include: {
        variant: { include: { product: true } },
      },
      take: 200,
    }),
    prisma.orderItem.findMany({
      where: {
        order: {
          storeId,
          status: { in: [...PAID_STATUSES] },
          createdAt: { gte: day30 },
        },
      },
      select: {
        productId: true,
        productName: true,
        quantity: true,
        lineTotalAmount: true,
      },
    }),
    prisma.order.findMany({
      where: {
        storeId,
        status: { in: [...PAID_STATUSES] },
        createdAt: { gte: seriesStart, lt: tomorrow },
      },
      select: { createdAt: true, totalAmount: true },
    }),
  ]);

  const summary: DashboardSalesSummary = {
    currency,
    revenueToday: todayStats.revenue,
    revenueYesterday: yesterdayStats.revenue,
    revenueLast7Days: weekStats.revenue,
    revenuePrevious7Days: prevWeekStats.revenue,
    revenueLast30Days: monthStats.revenue,
    ordersToday: todayStats.orders,
    ordersLast7Days: weekStats.orders,
    awaitingPaymentCount: awaitingPayment._count._all,
    awaitingPaymentAmount: awaitingPayment._sum.totalAmount ?? 0,
    fulfillingCount,
    shippedCount,
    averageOrderValue7Days:
      weekStats.orders > 0
        ? Math.round(weekStats.revenue / weekStats.orders)
        : 0,
  };

  const revenueCards: RevenuePeriodCard[] = [
    {
      id: "today",
      label: "Today",
      amount: summary.revenueToday,
      currency,
      hint: `${summary.ordersToday} paid order${summary.ordersToday === 1 ? "" : "s"}`,
      deltaPercent: percentDelta(
        summary.revenueToday,
        summary.revenueYesterday,
      ),
    },
    {
      id: "week",
      label: "Last 7 days",
      amount: summary.revenueLast7Days,
      currency,
      hint:
        summary.ordersLast7Days > 0
          ? `${summary.ordersLast7Days} paid orders`
          : "No paid orders yet",
      deltaPercent: percentDelta(
        summary.revenueLast7Days,
        summary.revenuePrevious7Days,
      ),
    },
    {
      id: "month",
      label: "Last 30 days",
      amount: summary.revenueLast30Days,
      currency,
      hint: "Paid order revenue",
      deltaPercent: null,
    },
    {
      id: "awaiting_payment",
      label: "Awaiting payment",
      amount: summary.awaitingPaymentAmount,
      currency,
      hint: `${summary.awaitingPaymentCount} open order${summary.awaitingPaymentCount === 1 ? "" : "s"}`,
      deltaPercent: null,
    },
  ];

  const seriesMap = new Map<string, SalesDayPoint>();
  for (let i = 0; i < 14; i += 1) {
    const day = addUtcDays(seriesStart, i);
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

  const recentOrders: DashboardRecentOrder[] = recentOrderRecords.map(
    (order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      email: order.email,
      totalAmount: order.totalAmount,
      currency: order.currency,
      createdAt: order.createdAt.toISOString(),
    }),
  );

  const inventoryAlerts: DashboardInventoryAlert[] = inventoryRecords
    .filter((item) =>
      isLowStock(item.onHand, item.reserved, item.lowStockThreshold),
    )
    .map((item) => ({
      id: item.id,
      productName: item.variant.product.name,
      variantName: item.variant.name,
      sku: item.variant.sku,
      available: availableStock(item.onHand, item.reserved),
      onHand: item.onHand,
      threshold: item.lowStockThreshold ?? 0,
    }))
    .sort((a, b) => a.available - b.available)
    .slice(0, 6);

  const popularMap = new Map<
    string,
    { productName: string; unitsSold: number; revenue: number }
  >();
  for (const line of paidOrderItems) {
    const current = popularMap.get(line.productId) ?? {
      productName: line.productName,
      unitsSold: 0,
      revenue: 0,
    };
    current.unitsSold += line.quantity;
    current.revenue += line.lineTotalAmount;
    current.productName = line.productName;
    popularMap.set(line.productId, current);
  }
  const popularProducts: DashboardPopularProduct[] = [...popularMap.entries()]
    .map(([productId, value]) => ({
      productId,
      productName: value.productName,
      unitsSold: value.unitsSold,
      revenue: value.revenue,
      currency,
    }))
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
    .slice(0, 5);

  const insights = buildInsights({
    summary,
    inventoryAlerts,
    popularProducts,
    recentOrders,
  });

  const isEmpty =
    summary.revenueLast30Days === 0 &&
    recentOrders.length === 0 &&
    inventoryAlerts.length === 0;

  log.info(
    {
      storeId,
      revenueToday: summary.revenueToday,
      awaitingPayment: summary.awaitingPaymentCount,
      lowStock: inventoryAlerts.length,
    },
    "Business dashboard loaded",
  );

  return {
    storeName: identity.membership.store.name,
    generatedAt: now.toISOString(),
    summary,
    revenueCards,
    salesSeries,
    recentOrders,
    inventoryAlerts,
    popularProducts,
    insights,
    quickActions: [
      {
        id: "new-product",
        label: "Add product",
        description: "List something new to sell",
        href: "/admin/products/new",
      },
      {
        id: "orders",
        label: "Manage orders",
        description: "Fulfill and ship",
        href: "/admin/orders",
      },
      {
        id: "inventory",
        label: "Check inventory",
        description: "Review stock levels",
        href: "/admin/inventory",
      },
      {
        id: "analytics",
        label: "View analytics",
        description: "Trends and conversion",
        href: "/admin/analytics",
      },
      {
        id: "storefront",
        label: "Open storefront",
        description: "See the customer experience",
        href: "/",
      },
    ],
    isEmpty,
  };
}
