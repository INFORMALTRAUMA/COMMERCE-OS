import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

import { PrismaClient } from "../../generated/prisma/client";

/**
 * Prisma client access — PostgreSQL driver adapter (Prisma 7 requirement).
 * Call getPrisma() from services/repositories only. Never from UI.
 *
 * Always reuse one client (+ pool) per process. Skipping the global cache in
 * production leaked connections during `next build` static generation.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: pg.Pool | undefined;
};

/** Keep build/dev workers from exhausting local Postgres max_connections. */
const POOL_MAX = process.env.NODE_ENV === "production" ? 2 : 5;

export function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is required to initialise the Prisma client.",
    );
  }

  const pool =
    globalForPrisma.pgPool ??
    new pg.Pool({
      connectionString,
      max: POOL_MAX,
    });

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  globalForPrisma.pgPool = pool;
  globalForPrisma.prisma = client;

  return client;
}

export type { PrismaClient };
