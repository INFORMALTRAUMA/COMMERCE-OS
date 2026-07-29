/**
 * Feature: analytics
 * Business owner dashboard + date-filtered analytics explorer.
 */
export const featureName = "analytics" as const;

export {
  getBusinessDashboard,
  getAnalyticsDashboard,
  exportAnalyticsCsv,
} from "./services";
export type { BusinessDashboardView } from "./types";
export type { AnalyticsDashboardView } from "./types/analytics-explorer";
