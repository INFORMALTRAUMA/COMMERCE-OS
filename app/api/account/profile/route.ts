import {
  getCustomerProfile,
  updateCustomerProfile,
} from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/account/profile
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const profile = await getCustomerProfile(identity);
    return apiSuccess(profile);
  } catch (error) {
    return apiError(error);
  }
}

/**
 * PATCH /api/account/profile
 */
export async function PATCH(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body = await request.json();
    const profile = await updateCustomerProfile(identity, body);
    return apiSuccess(profile);
  } catch (error) {
    return apiError(error);
  }
}
