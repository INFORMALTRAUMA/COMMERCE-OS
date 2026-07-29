import { setCategoryImage } from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { ValidationError } from "@/lib/errors";
import { HTTP_STATUS } from "@/config/constants";

type RouteContext = {
  params: Promise<{ categoryId: string }>;
};

/**
 * POST /api/categories/:categoryId/image — multipart upload
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { categoryId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      throw new ValidationError("Choose an image to upload");
    }

    const alt = String(formData.get("alt") ?? "");
    const category = await setCategoryImage(identity, categoryId, file, alt);
    return apiSuccess(category, HTTP_STATUS.CREATED);
  } catch (error) {
    return apiError(error);
  }
}
