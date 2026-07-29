import { HTTP_STATUS } from "@/config/constants";
import {
  getBrandTheme,
  updateBrandTheme,
} from "@/features/branding/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/branding — current theme
 * PATCH /api/branding — persist theme
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const theme = await getBrandTheme(identity);
    return apiSuccess(theme);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const theme = await updateBrandTheme(identity, body);
    return apiSuccess(theme, HTTP_STATUS.OK);
  } catch (error) {
    return apiError(error);
  }
}
