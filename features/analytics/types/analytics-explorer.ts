export type AnalyticsPreset =
  | "7d"
  | "14d"
  | "30d"
  | "90d"
  | "custom";

export type AnalyticsRange = {
  preset: AnalyticsPreset;
  from: string;
  to: string;
  label: string;
  previousFrom: string;
  previousTo: string;
};

export type OverviewMetric = {
  id: string;
  label: string;
  value: string;
  hint: string;
  deltaPercent: number | null;
  tone?: "default" | "success" | "warning";
};

export type CustomersOverview = {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  repeatRatePercent: number;
  hint: string;
};

export type OrdersOverview = {
  totalOrders: number;
  paidOrders: number;
  pendingPayment: number;
  cancelled: number;
  fulfilling: number;
  shipped: number;
  completed: number;
  averageOrderValue: number;
  hint: string;
};

export type ConversionMetrics = {
  /** Paid orders / all orders created in range */
  paymentConversionPercent: number;
  /** Completed+shipped / paid orders */
  fulfillmentRatePercent: number;
  /** Returning customers / total customers */
  repeatPurchasePercent: number;
  averageOrderValue: number;
  currency: string;
  hint: string;
};

export type SalesDayPoint = {
  date: string;
  label: string;
  revenue: number;
  orders: number;
};

export type AnalyticsTopProduct = {
  productId: string;
  productName: string;
  unitsSold: number;
  revenue: number;
  currency: string;
  sharePercent: number;
};

export type AnalyticsInsight = {
  id: string;
  tone: "info" | "warning" | "success" | "neutral";
  title: string;
  body: string;
  href?: string;
};

export type AnalyticsDashboardView = {
  storeName: string;
  generatedAt: string;
  currency: string;
  range: AnalyticsRange;
  revenueOverview: OverviewMetric[];
  ordersOverview: OrdersOverview;
  customersOverview: CustomersOverview;
  conversion: ConversionMetrics;
  salesSeries: SalesDayPoint[];
  topProducts: AnalyticsTopProduct[];
  insights: AnalyticsInsight[];
  totals: {
    revenue: number;
    previousRevenue: number;
    orders: number;
    previousOrders: number;
  };
};
