import { reorderMedia } from "@/features/media/services/media.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * POST /api/media/reorder
 */
export async function POST(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const items = await reorderMedia(identity, body);
    return apiSuccess({ items });
  } catch (error) {
    return apiError(error);
  }
}
