import { recordPaymentFailure } from "@/features/payments/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/payments/fail — record a failed payment attempt (retryable).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await recordPaymentFailure(body);
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
