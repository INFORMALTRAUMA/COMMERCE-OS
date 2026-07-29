import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  archivePromotion,
  getPromotion,
  updatePromotion,
} from "@/features/promotions/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = { params: Promise<{ promotionId: string }> };

/**
 * GET /api/promotions/[promotionId]
 * PATCH /api/promotions/[promotionId]
 * DELETE /api/promotions/[promotionId] — soft archive
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { promotionId } = await context.params;
    const promotion = await getPromotion(identity, promotionId);
    return apiSuccess(promotion);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { promotionId } = await context.params;
    const body: unknown = await request.json();
    const promotion = await updatePromotion(identity, promotionId, body);
    return apiSuccess(promotion);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { promotionId } = await context.params;
    const promotion = await archivePromotion(identity, promotionId);
    return apiSuccess(promotion);
  } catch (error) {
    return apiError(error);
  }
}
