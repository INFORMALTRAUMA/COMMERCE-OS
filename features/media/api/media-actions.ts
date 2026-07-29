"use server";

import { revalidatePath } from "next/cache";

import {
  deleteMedia,
  reorderMedia,
  replaceMedia,
  updateMedia,
  uploadManyMedia,
  uploadMedia,
} from "@/features/media/services/media.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("media.actions");

export type MediaActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<MediaActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }

    log.error({ err: toErrorMessage(error) }, "Media action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateEntity(input: {
  entityType: string;
  productId?: string | null;
  categoryId?: string | null;
}) {
  if (input.entityType === "PRODUCT" && input.productId) {
    revalidatePath(`/admin/products/${input.productId}`);
    revalidatePath("/admin/products");
  }
  if (input.entityType === "CATEGORY" && input.categoryId) {
    revalidatePath(`/admin/categories/${input.categoryId}`);
    revalidatePath("/admin/categories");
  }
}

export async function uploadMediaAction(
  formData: FormData,
): Promise<MediaActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError("Choose an image to upload", {
        code: "VALIDATION_ERROR",
        statusCode: 422,
      });
    }

    const entityType = String(formData.get("entityType") ?? "");
    const productId = String(formData.get("productId") ?? "") || undefined;
    const categoryId = String(formData.get("categoryId") ?? "") || undefined;
    const alt = String(formData.get("alt") ?? "") || undefined;

    const asset = await uploadMedia(identity, file, {
      entityType,
      productId,
      categoryId,
      alt,
    });

    revalidateEntity(asset);
    return { id: asset.id };
  });
}

export async function uploadManyMediaAction(
  formData: FormData,
): Promise<MediaActionResult<{ ids: string[] }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    const entityType = String(formData.get("entityType") ?? "");
    const productId = String(formData.get("productId") ?? "") || undefined;
    const categoryId = String(formData.get("categoryId") ?? "") || undefined;

    const assets = await uploadManyMedia(identity, files, {
      entityType,
      productId,
      categoryId,
    });

    revalidateEntity({
      entityType,
      productId,
      categoryId,
    });
    return { ids: assets.map((asset) => asset.id) };
  });
}

export async function replaceMediaAction(
  assetId: string,
  formData: FormData,
): Promise<MediaActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      throw new AppError("Choose an image to upload", {
        code: "VALIDATION_ERROR",
        statusCode: 422,
      });
    }

    const alt = String(formData.get("alt") ?? "") || undefined;
    const asset = await replaceMedia(identity, assetId, file, alt);
    revalidateEntity(asset);
    return { id: asset.id };
  });
}

export async function deleteMediaAction(
  assetId: string,
  context?: {
    entityType?: string;
    productId?: string;
    categoryId?: string;
  },
): Promise<MediaActionResult> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    await deleteMedia(identity, assetId);
    if (context?.entityType) {
      revalidateEntity({
        entityType: context.entityType,
        productId: context.productId,
        categoryId: context.categoryId,
      });
    } else {
      revalidatePath("/admin/products");
      revalidatePath("/admin/categories");
    }
    return undefined;
  });
}

export async function reorderMediaAction(
  input: unknown,
): Promise<MediaActionResult> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const assets = await reorderMedia(identity, input);
    const first = assets[0];
    if (first) {
      revalidateEntity(first);
    }
    return undefined;
  });
}

export async function updateMediaAction(
  assetId: string,
  input: unknown,
): Promise<MediaActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const asset = await updateMedia(identity, assetId, input);
    revalidateEntity(asset);
    return { id: asset.id };
  });
}
