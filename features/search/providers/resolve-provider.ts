import { env } from "@/config/env";
import { featureFlags } from "@/config/feature-flags";
import {
  isMeilisearchConfigured,
  meilisearchSearchProvider,
} from "@/features/search/providers/meilisearch.provider";
import { postgresSearchProvider } from "@/features/search/providers/postgres.provider";
import type { ProductSearchProvider } from "@/features/search/types";
import { createLogger } from "@/lib/logging";

const log = createLogger("search.resolve");

/**
 * Resolve the active search provider.
 * Postgres is the default replaceable implementation; Meilisearch flips on via flag + env.
 */
export function resolveSearchProvider(): ProductSearchProvider {
  if (featureFlags.meilisearch) {
    try {
      const serverEnv = env.server();
      if (isMeilisearchConfigured(serverEnv)) {
        log.info("Using Meilisearch search provider");
        return meilisearchSearchProvider;
      }
      log.warn(
        "meilisearch flag enabled but MEILI_HOST/MEILI_API_KEY missing — falling back to postgres",
      );
    } catch {
      log.warn(
        "Unable to read env for Meilisearch — falling back to postgres",
      );
    }
  }

  return postgresSearchProvider;
}
