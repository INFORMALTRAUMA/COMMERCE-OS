import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

import { PrismaClient } from "../../generated/prisma/client";

/**
 * Prisma client for CLI seeds — avoids `server-only` from `lib/db`.
 */
export function createSeedPrisma(): {
  prisma: PrismaClient;
  disconnect: () => Promise<void>;
} {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to seed");
  }

  const pool = new pg.Pool({ connectionString });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  return {
    prisma,
    disconnect: async () => {
      await prisma.$disconnect();
      await pool.end();
    },
  };
}
