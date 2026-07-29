import { getBusinessDashboard } from "@/features/analytics/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/admin/dashboard — business owner dashboard payload
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const dashboard = await getBusinessDashboard(identity);
    return apiSuccess(dashboard);
  } catch (error) {
    return apiError(error);
  }
}
