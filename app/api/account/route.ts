import { getAccountSummary } from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/account — account summary hub payload
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const summary = await getAccountSummary(identity);
    return apiSuccess(summary);
  } catch (error) {
    return apiError(error);
  }
}
