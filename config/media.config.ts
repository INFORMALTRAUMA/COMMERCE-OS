/**
 * Media configuration — configuration-first image processing + limits.
 */
export const mediaConfig = {
  maxUploadBytes: 5 * 1024 * 1024,
  maxFilesPerUpload: 10,
  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ] as const,
  /** Output format after optimisation (ORIGINAL kept as WebP too for size). */
  outputMimeType: "image/webp" as const,
  outputExtension: "webp" as const,
  quality: 82,
  /** Max edge for the ORIGINAL variant (downscale oversized uploads). */
  originalMaxEdge: 2400,
  variants: {
    THUMBNAIL: { width: 150, quality: 75 },
    SMALL: { width: 320, quality: 80 },
    MEDIUM: { width: 640, quality: 82 },
    LARGE: { width: 1280, quality: 82 },
  },
} as const;

export type MediaMimeType = (typeof mediaConfig.allowedMimeTypes)[number];
