import { retryPayment } from "@/features/payments/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/payments/retry — cancel dead intent and create a new one.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const session = await retryPayment(body);
    return apiSuccess(session);
  } catch (error) {
    return apiError(error);
  }
}
