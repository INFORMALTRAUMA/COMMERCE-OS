import { StoreRole } from "@/generated/prisma/client";

import { identityConfig } from "@/config/identity.config";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

import { ensureDeploymentStore } from "@/features/identity/services/store.service";

const log = createLogger("identity.membership");

const ROLE_MAP = {
  OWNER: StoreRole.OWNER,
  CUSTOMER: StoreRole.CUSTOMER,
} as const;

/**
 * Ensures the authenticated user belongs to exactly one store.
 * Role assignment here is membership bootstrap only — not RBAC enforcement.
 */
export async function ensureStoreMembership(userId: string) {
  const prisma = getPrisma();

  const existing = await prisma.storeMembership.findUnique({
    where: { userId },
    include: { store: true },
  });

  if (existing) {
    return existing;
  }

  const store = await ensureDeploymentStore();
  const memberCount = await prisma.storeMembership.count({
    where: { storeId: store.id },
  });

  const role =
    memberCount === 0
      ? ROLE_MAP[identityConfig.firstMemberRole]
      : ROLE_MAP[identityConfig.defaultMemberRole];

  const membership = await prisma.storeMembership.create({
    data: {
      userId,
      storeId: store.id,
      role,
    },
    include: { store: true },
  });

  log.info(
    {
      membershipId: membership.id,
      userId,
      storeId: store.id,
      role: membership.role,
    },
    "Store membership created",
  );

  return membership;
}
