import { getPublicVariantAvailability } from "@/features/inventory/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ variantId: string }>;
};

/**
 * GET /api/inventory/availability/:variantId — public stock for storefront PDP.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { variantId } = await context.params;
    const availability = await getPublicVariantAvailability(variantId);
    return apiSuccess(availability);
  } catch (error) {
    return apiError(error);
  }
}
