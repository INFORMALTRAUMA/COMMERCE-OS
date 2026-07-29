import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

import { identityConfig } from "../../config/identity.config";
import { createLogger } from "../../lib/logging";
import { DEMO_VERSION } from "../../mock-data";
import { seedDemoCatalog } from "./demo";
import { createSeedPrisma } from "./prisma";

const log = createLogger("prisma.seed");

/**
 * Seed deployment store + Kiln & Cotton demo catalog from `/mock-data`.
 *
 * Env:
 * - DEMO_OVERWRITE_STORE_NAME=true — rename store to Kiln & Cotton
 * - SEED_HIGH_VOLUME=true — also insert ~80 procedural products
 */
export async function main() {
  const { prisma, disconnect } = createSeedPrisma();
  try {
    const storeName =
      process.env.DEMO_OVERWRITE_STORE_NAME === "true"
        ? "Kiln & Cotton"
        : identityConfig.storeName;

    const store = await prisma.store.upsert({
      where: { slug: identityConfig.storeSlug },
      create: {
        slug: identityConfig.storeSlug,
        name: storeName,
      },
      update: {
        ...(process.env.DEMO_OVERWRITE_STORE_NAME === "true"
          ? { name: storeName }
          : {}),
      },
    });

    const result = await seedDemoCatalog(prisma, store.id);
    log.info(
      {
        storeId: store.id,
        slug: store.slug,
        name: store.name,
        demoVersion: DEMO_VERSION,
        productCount: result.productCount,
        orderCount: result.orderCount,
      },
      "Demo seed completed",
    );
  } finally {
    await disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
