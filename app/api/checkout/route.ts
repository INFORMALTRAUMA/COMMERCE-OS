import { getCheckoutPreview } from "@/features/checkout/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/checkout?shippingMethodId=&couponCode= — preview totals for current cart.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const preview = await getCheckoutPreview({
      shippingMethodId: searchParams.get("shippingMethodId") ?? undefined,
      couponCode: searchParams.get("couponCode") ?? undefined,
    });
    return apiSuccess(preview);
  } catch (error) {
    return apiError(error);
  }
}
