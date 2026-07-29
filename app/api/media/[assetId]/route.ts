import {
  deleteMedia,
  replaceMedia,
  updateMedia,
} from "@/features/media/services/media.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { ValidationError } from "@/lib/errors";
import { HTTP_STATUS } from "@/config/constants";

type RouteContext = {
  params: Promise<{ assetId: string }>;
};

/**
 * PATCH/DELETE /api/media/:assetId
 * POST /api/media/:assetId — replace (multipart)
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { assetId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const asset = await updateMedia(identity, assetId, body);
    return apiSuccess(asset);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { assetId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    await deleteMedia(identity, assetId);
    return apiSuccess({ deleted: true }, HTTP_STATUS.OK);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { assetId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      throw new ValidationError("Choose an image to upload");
    }

    const alt = String(formData.get("alt") ?? "") || undefined;
    const asset = await replaceMedia(identity, assetId, file, alt);
    return apiSuccess(asset);
  } catch (error) {
    return apiError(error);
  }
}
