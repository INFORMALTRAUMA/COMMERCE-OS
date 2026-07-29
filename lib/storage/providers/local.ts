import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { createLogger } from "@/lib/logging";

import type { ObjectStorageProvider, PutObjectInput, StoredObject } from "../types";

const log = createLogger("storage.local");

/**
 * Local filesystem provider — client-owned / offline development.
 * Writes under public/uploads so Next can serve files statically.
 */
export function createLocalStorageProvider(
  publicBaseUrl?: string,
): ObjectStorageProvider {
  const base = (publicBaseUrl ?? "").replace(/\/$/, "");

  return {
    name: "local",

    async putObject(input: PutObjectInput): Promise<StoredObject> {
      const absoluteDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        path.dirname(input.storageKey),
      );
      await mkdir(absoluteDir, { recursive: true });

      const absolutePath = path.join(
        process.cwd(),
        "public",
        "uploads",
        input.storageKey,
      );
      await writeFile(absolutePath, input.body);

      const relativeUrl = `/uploads/${input.storageKey}`;
      const url = base ? `${base}${relativeUrl}` : relativeUrl;

      log.info({ storageKey: input.storageKey }, "Object stored locally");

      return {
        storageKey: input.storageKey,
        url,
        byteSize: input.body.byteLength,
        contentType: input.contentType,
      };
    },

    async deleteObject(storageKey: string): Promise<void> {
      const filePath = path.join(
        process.cwd(),
        "public",
        "uploads",
        storageKey,
      );
      try {
        await unlink(filePath);
      } catch {
        log.warn({ storageKey }, "Local object already missing");
      }
    },

    getPublicUrl(storageKey: string): string {
      const relativeUrl = `/uploads/${storageKey}`;
      return base ? `${base}${relativeUrl}` : relativeUrl;
    },
  };
}
