import { placeCheckout } from "@/features/checkout/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/checkout/place — create order + reserve stock (payment deferred).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await placeCheckout(body);
    return apiSuccess(result, 201);
  } catch (error) {
    return apiError(error);
  }
}
