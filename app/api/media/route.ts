import { HTTP_STATUS } from "@/config/constants";
import {
  listMediaForEntity,
  uploadManyMedia,
  uploadMedia,
} from "@/features/media/services/media.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { ValidationError } from "@/lib/errors";

/**
 * GET /api/media?entityType=&productId=|&categoryId=
 * POST /api/media — multipart upload (file or files)
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { searchParams } = new URL(request.url);

    const assets = await listMediaForEntity(identity, {
      entityType: searchParams.get("entityType") ?? undefined,
      productId: searchParams.get("productId") ?? undefined,
      categoryId: searchParams.get("categoryId") ?? undefined,
    });

    return apiSuccess({ items: assets });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const formData = await request.formData();

    const entityType = String(formData.get("entityType") ?? "");
    const productId = String(formData.get("productId") ?? "") || undefined;
    const categoryId = String(formData.get("categoryId") ?? "") || undefined;
    const alt = String(formData.get("alt") ?? "") || undefined;

    const many = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (many.length > 0) {
      const assets = await uploadManyMedia(identity, many, {
        entityType,
        productId,
        categoryId,
        alt,
      });
      return apiSuccess({ items: assets }, HTTP_STATUS.CREATED);
    }

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      throw new ValidationError("Choose an image to upload");
    }

    const asset = await uploadMedia(identity, file, {
      entityType,
      productId,
      categoryId,
      alt,
    });

    return apiSuccess(asset, HTTP_STATUS.CREATED);
  } catch (error) {
    return apiError(error);
  }
}
