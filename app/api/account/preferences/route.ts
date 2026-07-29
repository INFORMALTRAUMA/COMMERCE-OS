import {
  getCustomerPreferences,
  updateCustomerPreferences,
} from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/account/preferences
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const preferences = await getCustomerPreferences(identity);
    return apiSuccess(preferences);
  } catch (error) {
    return apiError(error);
  }
}

/**
 * PATCH /api/account/preferences
 */
export async function PATCH(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body = await request.json();
    const preferences = await updateCustomerPreferences(identity, body);
    return apiSuccess(preferences);
  } catch (error) {
    return apiError(error);
  }
}
