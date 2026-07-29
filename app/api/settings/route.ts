import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  getStoreSettings,
  updateStoreSettings,
} from "@/features/settings/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/settings — store settings
 * PATCH /api/settings — update store settings
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const settings = await getStoreSettings(identity);
    return apiSuccess(settings);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const settings = await updateStoreSettings(identity, body);
    return apiSuccess(settings);
  } catch (error) {
    return apiError(error);
  }
}
