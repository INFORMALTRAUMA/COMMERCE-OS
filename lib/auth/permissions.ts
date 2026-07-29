import type { StoreRole } from "@/generated/prisma/client";

import { getPermissionsForRole } from "@/features/rbac/services/permissions";
import type { Permission } from "@/config/constants";

/**
 * Auth-layer permission helpers.
 * Capability evaluation stays in features/rbac; this module is the auth-facing API.
 */
export function permissionsForRole(role: StoreRole): Permission[] {
  return getPermissionsForRole(role);
}

export function roleHasPermission(
  role: StoreRole,
  permission: Permission,
): boolean {
  return permissionsForRole(role).includes(permission);
}
