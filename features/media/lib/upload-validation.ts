import { mediaConfig } from "@/config/media.config";
import { ValidationError } from "@/lib/errors";

/**
 * Validate raw upload before processing.
 */
export function validateImageUpload(file: File): void {
  if (!(file instanceof File) || file.size === 0) {
    throw new ValidationError("Choose an image to upload");
  }

  if (
    !mediaConfig.allowedMimeTypes.includes(
      file.type as (typeof mediaConfig.allowedMimeTypes)[number],
    )
  ) {
    throw new ValidationError("Upload a JPEG, PNG, WebP, or GIF image");
  }

  if (file.size > mediaConfig.maxUploadBytes) {
    throw new ValidationError(
      `Image must be ${Math.round(mediaConfig.maxUploadBytes / (1024 * 1024))}MB or smaller`,
    );
  }
}

export function validateImageUploads(files: File[]): void {
  if (files.length === 0) {
    throw new ValidationError("Choose at least one image to upload");
  }

  if (files.length > mediaConfig.maxFilesPerUpload) {
    throw new ValidationError(
      `Upload at most ${mediaConfig.maxFilesPerUpload} images at once`,
    );
  }

  for (const file of files) {
    validateImageUpload(file);
  }
}

export async function fileToBuffer(file: File): Promise<Buffer> {
  return Buffer.from(await file.arrayBuffer());
}
