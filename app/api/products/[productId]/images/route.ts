import { addProductImage } from "@/features/catalog/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { ValidationError } from "@/lib/errors";
import { HTTP_STATUS } from "@/config/constants";

type RouteContext = {
  params: Promise<{ productId: string }>;
};

/**
 * POST /api/products/:productId/images — multipart upload
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { productId } = await context.params;
    const identity = await requireAuthenticatedIdentity();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      throw new ValidationError("Choose an image to upload");
    }

    const alt = String(formData.get("alt") ?? "");
    const product = await addProductImage(identity, productId, file, alt);
    return apiSuccess(product, HTTP_STATUS.CREATED);
  } catch (error) {
    return apiError(error);
  }
}
