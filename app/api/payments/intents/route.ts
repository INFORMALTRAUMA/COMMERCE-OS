import { createPaymentIntent } from "@/features/payments/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/payments/intents — create/reuse payment intent for an order.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const session = await createPaymentIntent(body);
    return apiSuccess(session, 201);
  } catch (error) {
    return apiError(error);
  }
}
