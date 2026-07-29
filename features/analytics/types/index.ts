export type RevenuePeriodCard = {
  id: "today" | "week" | "month" | "awaiting_payment";
  label: string;
  amount: number;
  currency: string;
  hint: string;
  deltaPercent: number | null;
};

export type SalesDayPoint = {
  date: string;
  label: string;
  revenue: number;
  orders: number;
};

export type DashboardRecentOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  email: string;
  totalAmount: number;
  currency: string;
  createdAt: string;
};

export type DashboardInventoryAlert = {
  id: string;
  productName: string;
  variantName: string;
  sku: string | null;
  available: number;
  onHand: number;
  threshold: number;
};

export type DashboardPopularProduct = {
  productId: string;
  productName: string;
  unitsSold: number;
  revenue: number;
  currency: string;
};

export type DashboardInsight = {
  id: string;
  tone: "info" | "warning" | "success" | "neutral";
  title: string;
  body: string;
  href?: string;
};

export type DashboardQuickAction = {
  id: string;
  label: string;
  description: string;
  href: string;
};

export type DashboardSalesSummary = {
  currency: string;
  revenueToday: number;
  revenueYesterday: number;
  revenueLast7Days: number;
  revenuePrevious7Days: number;
  revenueLast30Days: number;
  ordersToday: number;
  ordersLast7Days: number;
  awaitingPaymentCount: number;
  awaitingPaymentAmount: number;
  fulfillingCount: number;
  shippedCount: number;
  averageOrderValue7Days: number;
};

export type BusinessDashboardView = {
  storeName: string;
  generatedAt: string;
  summary: DashboardSalesSummary;
  revenueCards: RevenuePeriodCard[];
  salesSeries: SalesDayPoint[];
  recentOrders: DashboardRecentOrder[];
  inventoryAlerts: DashboardInventoryAlert[];
  popularProducts: DashboardPopularProduct[];
  insights: DashboardInsight[];
  quickActions: DashboardQuickAction[];
  isEmpty: boolean;
};
