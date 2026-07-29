import type { StoreRole } from "@/generated/prisma/client";

import { ForbiddenError } from "@/lib/errors";
import { assertPermission } from "@/features/rbac/services/assert";
import type { Permission } from "@/config/constants";

/**
 * Thin catalog gate — delegates to central RBAC.
 */
export function assertProductPermission(
  role: StoreRole,
  permission: Permission,
): void {
  try {
    assertPermission(role, permission);
  } catch {
    throw new ForbiddenError(
      "You do not have permission for this product action",
    );
  }
}
