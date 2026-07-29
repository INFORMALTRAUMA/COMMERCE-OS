"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { uploadMedia } from "@/features/media/services/media.service";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("branding.media");

export type BrandUploadResult =
  | { success: true; data: { url: string; assetId: string } }
  | { success: false; error: string };

/**
 * Upload a STORE-scoped brand asset and return its public URL.
 */
export async function uploadBrandAssetAction(
  formData: FormData,
): Promise<BrandUploadResult> {
  try {
    const identity = await requireAuthenticatedIdentity();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      throw new AppError("Choose an image to upload", {
        code: "VALIDATION_ERROR",
        statusCode: 422,
      });
    }
    const alt = String(formData.get("alt") ?? "") || "Brand asset";
    const asset = await uploadMedia(identity, file, {
      entityType: "STORE",
      alt,
    });
    revalidatePath("/admin/settings/branding");
    return {
      success: true,
      data: { url: asset.url, assetId: asset.id },
    };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Brand asset upload failed");
    return { success: false, error: "Upload failed" };
  }
}
