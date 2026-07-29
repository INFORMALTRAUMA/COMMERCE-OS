"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useRef,
  useState,
  useTransition,
  type DragEvent,
} from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { mediaConfig } from "@/config/media.config";
import {
  deleteMediaAction,
  reorderMediaAction,
  replaceMediaAction,
  uploadManyMediaAction,
} from "@/features/media/api/media-actions";
import type { MediaAsset, MediaEntityType } from "@/features/media/types";
import { cn } from "@/lib/utils";

type MediaUploaderProps = {
  entityType: MediaEntityType;
  productId?: string;
  categoryId?: string;
  assets: MediaAsset[];
  /** Categories default to 1; products allow many. */
  maxFiles?: number;
  title?: string;
};

/**
 * Production media uploader — drag/drop, multi-file, preview, order, replace, delete.
 */
export function MediaUploader({
  entityType,
  productId,
  categoryId,
  assets,
  maxFiles = entityType === "CATEGORY" ? 1 : mediaConfig.maxFilesPerUpload,
  title = "Images",
}: MediaUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [dragging, setDragging] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  function clearPreviews() {
    setPreviews((current) => {
      current.forEach((url) => URL.revokeObjectURL(url));
      return [];
    });
  }

  function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((file) => file.size > 0);
    if (files.length === 0) return;

    if (assets.length + files.length > maxFiles) {
      toast.error(`You can upload at most ${maxFiles} image(s)`);
      return;
    }

    const objectUrls = files.map((file) => URL.createObjectURL(file));
    setPreviews(objectUrls);

    const formData = new FormData();
    formData.set("entityType", entityType);
    if (productId) formData.set("productId", productId);
    if (categoryId) formData.set("categoryId", categoryId);
    for (const file of files) {
      formData.append("files", file);
    }

    startTransition(async () => {
      const result = await uploadManyMediaAction(formData);
      clearPreviews();
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        files.length === 1 ? "Image uploaded" : `${files.length} images uploaded`,
      );
      refresh();
      if (inputRef.current) inputRef.current.value = "";
    });
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files?.length) {
      uploadFiles(event.dataTransfer.files);
    }
  }

  function move(assetId: string, direction: -1 | 1) {
    const index = assets.findIndex((asset) => asset.id === assetId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= assets.length) return;

    const orderedIds = assets.map((asset) => asset.id);
    const [moved] = orderedIds.splice(index, 1);
    if (!moved) return;
    orderedIds.splice(target, 0, moved);

    startTransition(async () => {
      const result = await reorderMediaAction({
        entityType,
        productId,
        categoryId,
        orderedIds,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Order updated");
      refresh();
    });
  }

  function onDelete(assetId: string) {
    const confirmed = window.confirm("Delete this image?");
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteMediaAction(assetId, {
        entityType,
        productId,
        categoryId,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Image deleted");
      refresh();
    });
  }

  function onReplace(assetId: string, fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.set("file", file);

    startTransition(async () => {
      const result = await replaceMediaAction(assetId, formData);
      setReplacingId(null);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Image replaced");
      refresh();
      if (replaceInputRef.current) replaceInputRef.current.value = "";
    });
  }

  const canUploadMore = assets.length < maxFiles;

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-card-title font-semibold text-text-primary">
          {title}
        </h2>
        <p className="mt-1 text-caption text-text-secondary">
          JPEG, PNG, WebP, or GIF up to{" "}
          {Math.round(mediaConfig.maxUploadBytes / (1024 * 1024))}MB. Optimised
          WebP thumbnails are generated automatically.
        </p>
      </div>

      {canUploadMore ? (
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragging(false);
          }}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-8 text-center transition-colors",
            dragging
              ? "border-primary bg-primary/5"
              : "border-border bg-surface-muted/40 hover:border-primary/40",
            pending && "pointer-events-none opacity-60",
          )}
        >
          {pending ? (
            <Spinner className="size-6" />
          ) : (
            <ImagePlus className="size-8 text-text-secondary" />
          )}
          <p className="text-body font-medium text-text-primary">
            {pending ? "Uploading…" : "Drag and drop images here"}
          </p>
          <p className="text-caption text-text-secondary">
            or click to browse
            {maxFiles > 1 ? ` · up to ${maxFiles - assets.length} more` : ""}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept={mediaConfig.allowedMimeTypes.join(",")}
            multiple={maxFiles > 1}
            className="sr-only"
            disabled={pending}
            onChange={(event) => {
              if (event.target.files) uploadFiles(event.target.files);
            }}
          />
        </div>
      ) : null}

      {previews.length > 0 ? (
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-caption text-text-secondary">
            <Loader2 className="size-4 animate-spin" />
            Preparing {previews.length} preview
            {previews.length === 1 ? "" : "s"}…
          </p>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {previews.map((preview) => (
              <li
                key={preview}
                className="relative aspect-square overflow-hidden rounded-xl bg-surface-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Upload preview"
                  className="size-full object-cover opacity-70"
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {assets.length === 0 && previews.length === 0 ? (
        <p className="text-body text-text-secondary">No images yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {assets.map((asset, index) => (
            <li
              key={asset.id}
              className="overflow-hidden rounded-xl border border-border bg-surface-muted"
            >
              <div className="relative aspect-square">
                <Image
                  src={asset.thumbnailUrl || asset.url}
                  alt={asset.alt ?? "Media"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, 200px"
                  unoptimized={
                    asset.thumbnailUrl.startsWith("/uploads/") ||
                    asset.url.startsWith("/uploads/")
                  }
                />
                {pending ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <Spinner className="size-6 text-white" />
                  </div>
                ) : null}
              </div>
              <div className="space-y-2 p-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-small text-text-secondary">
                    {asset.isPrimary ? "Primary" : `Image ${index + 1}`}
                  </span>
                  {maxFiles > 1 ? (
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pending || index === 0}
                        aria-label="Move earlier"
                        onClick={() => move(asset.id, -1)}
                      >
                        <ChevronLeft className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pending || index === assets.length - 1}
                        aria-label="Move later"
                        onClick={() => move(asset.id, 1)}
                      >
                        <ChevronRight className="size-4" />
                      </Button>
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => {
                      setReplacingId(asset.id);
                      replaceInputRef.current?.click();
                    }}
                  >
                    Replace
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={pending}
                    onClick={() => onDelete(asset.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={replaceInputRef}
        type="file"
        accept={mediaConfig.allowedMimeTypes.join(",")}
        className="sr-only"
        disabled={pending}
        onChange={(event) => {
          if (replacingId) {
            onReplace(replacingId, event.target.files);
          }
        }}
      />
    </section>
  );
}
