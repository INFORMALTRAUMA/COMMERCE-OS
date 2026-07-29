import { describe, expect, it } from "vitest";

import { PERMISSIONS } from "@/config/constants";
import { mediaConfig } from "@/config/media.config";
import { assertMediaPermission } from "@/features/media/services/media-permissions";
import { validateImageUpload, validateImageUploads } from "@/features/media/lib/upload-validation";
import {
  parseReorderMedia,
  parseUploadMedia,
} from "@/features/media/validation";
import { ForbiddenError, ValidationError } from "@/lib/errors";

function makeFile(name: string, type: string, size: number): File {
  const buffer = new Uint8Array(Math.max(size, 1));
  return new File([buffer], name, { type });
}

describe("validateImageUpload", () => {
  it("accepts a valid jpeg under the size limit", () => {
    expect(() =>
      validateImageUpload(makeFile("shot.jpg", "image/jpeg", 1024)),
    ).not.toThrow();
  });

  it("rejects unsupported formats", () => {
    expect(() =>
      validateImageUpload(makeFile("doc.pdf", "application/pdf", 1024)),
    ).toThrow(ValidationError);
  });

  it("rejects oversized files", () => {
    expect(() =>
      validateImageUpload(
        makeFile("huge.jpg", "image/jpeg", mediaConfig.maxUploadBytes + 1),
      ),
    ).toThrow(ValidationError);
  });
});

describe("validateImageUploads", () => {
  it("rejects empty batches", () => {
    expect(() => validateImageUploads([])).toThrow(ValidationError);
  });

  it("rejects batches over the max file count", () => {
    const files = Array.from({ length: mediaConfig.maxFilesPerUpload + 1 }, (_, i) =>
      makeFile(`a${i}.jpg`, "image/jpeg", 10),
    );
    expect(() => validateImageUploads(files)).toThrow(ValidationError);
  });
});

describe("parseUploadMedia", () => {
  it("parses product upload metadata", () => {
    const parsed = parseUploadMedia({
      entityType: "PRODUCT",
      productId: "cjld2cjxh0000qzrmn831i7rn",
      alt: "Front",
    });
    expect(parsed.entityType).toBe("PRODUCT");
    expect(parsed.productId).toBe("cjld2cjxh0000qzrmn831i7rn");
    expect(parsed.alt).toBe("Front");
  });
});

describe("parseReorderMedia", () => {
  it("requires ordered ids", () => {
    expect(() =>
      parseReorderMedia({
        entityType: "PRODUCT",
        productId: "cjld2cjxh0000qzrmn831i7rn",
        orderedIds: [],
      }),
    ).toThrow();
  });
});

describe("assertMediaPermission", () => {
  it("allows owners to upload", () => {
    expect(() =>
      assertMediaPermission("OWNER", PERMISSIONS.MEDIA_UPLOAD),
    ).not.toThrow();
  });

  it("blocks customers from uploading", () => {
    expect(() =>
      assertMediaPermission("CUSTOMER", PERMISSIONS.MEDIA_UPLOAD),
    ).toThrow(ForbiddenError);
  });
});

describe("mediaConfig", () => {
  it("defines responsive variant widths", () => {
    expect(mediaConfig.variants.THUMBNAIL.width).toBe(150);
    expect(mediaConfig.variants.LARGE.width).toBe(1280);
  });
});
