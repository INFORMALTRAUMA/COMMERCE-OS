import { lookupPublicOrderTracking } from "@/features/orders/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/orders/track — public order number + email lookup
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tracking = await lookupPublicOrderTracking(body);
    return apiSuccess(tracking);
  } catch (error) {
    return apiError(error);
  }
}
