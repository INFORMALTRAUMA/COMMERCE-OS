import type { StoreRole } from "@/generated/prisma/client";

import { PERMISSIONS, type Permission } from "@/config/constants";
import {
  canAccessAdmin,
  canAccessAdminPath,
  hasPermission,
} from "@/features/rbac/services/permissions";
import { ForbiddenError } from "@/lib/errors";

/**
 * Feature-level permission assertions — single enforcement surface.
 */

export function assertPermission(
  role: StoreRole,
  permission: Permission,
  message = "You do not have permission for this action",
): void {
  if (!hasPermission(role, permission)) {
    throw new ForbiddenError(message);
  }
}

export function assertAdminAccess(role: StoreRole): void {
  if (!canAccessAdmin(role)) {
    throw new ForbiddenError("You do not have access to the admin area");
  }
}

export function assertAdminPathAccess(role: StoreRole, pathname: string): void {
  assertAdminAccess(role);
  if (!canAccessAdminPath(role, pathname)) {
    throw new ForbiddenError("You do not have permission to open this page");
  }
}

export function assertTeamManage(role: StoreRole): void {
  assertPermission(
    role,
    PERMISSIONS.TEAM_MANAGE,
    "Only store owners can assign roles",
  );
}
