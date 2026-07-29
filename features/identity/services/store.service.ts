import { identityConfig } from "@/config/identity.config";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("identity.store");

/**
 * Ensures the deployment store exists.
 * One store per client deployment (Architecture Decision 002).
 */
export async function ensureDeploymentStore() {
  const prisma = getPrisma();
  const slug = identityConfig.storeSlug;
  const name = identityConfig.storeName;

  const store = await prisma.store.upsert({
    where: { slug },
    update: { name },
    create: { slug, name },
  });

  log.info({ storeId: store.id, slug: store.slug }, "Deployment store ensured");

  return store;
}
