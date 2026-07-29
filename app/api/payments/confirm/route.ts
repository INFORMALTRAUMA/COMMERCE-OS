import { confirmPaymentSuccess } from "@/features/payments/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/payments/confirm — verify provider intent then mark order paid.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await confirmPaymentSuccess(body);
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
