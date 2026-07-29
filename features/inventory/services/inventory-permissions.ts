import type { StoreRole } from "@/generated/prisma/client";

import type { Permission } from "@/config/constants";
import { assertPermission } from "@/features/rbac/services/assert";
import { ForbiddenError } from "@/lib/errors";

/** Thin inventory gate — delegates to central RBAC. */
export function assertInventoryPermission(
  role: StoreRole,
  permission: Permission,
): void {
  try {
    assertPermission(role, permission);
  } catch {
    throw new ForbiddenError(
      "You do not have permission for this inventory action",
    );
  }
}
