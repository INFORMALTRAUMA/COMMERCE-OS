import { HTTP_STATUS } from "@/config/constants";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  createPromotion,
  listPromotions,
} from "@/features/promotions/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/promotions — list
 * POST /api/promotions — create
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { searchParams } = new URL(request.url);
    const result = await listPromotions(identity, {
      query: searchParams.get("query") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const promotion = await createPromotion(identity, body);
    return apiSuccess(promotion, HTTP_STATUS.CREATED);
  } catch (error) {
    return apiError(error);
  }
}
