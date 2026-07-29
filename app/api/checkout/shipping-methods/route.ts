import { listShippingMethods } from "@/features/checkout/lib/pricing";
import { apiSuccess } from "@/lib/api";

/**
 * GET /api/checkout/shipping-methods
 */
export async function GET() {
  return apiSuccess({ methods: listShippingMethods() });
}
