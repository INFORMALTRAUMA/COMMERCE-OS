import { getAnalyticsDashboard } from "@/features/analytics/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/admin/analytics — date-filtered analytics dashboard payload
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const url = new URL(request.url);
    const dashboard = await getAnalyticsDashboard(identity, {
      preset: url.searchParams.get("preset") ?? "30d",
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
    });
    return apiSuccess(dashboard);
  } catch (error) {
    return apiError(error);
  }
}
