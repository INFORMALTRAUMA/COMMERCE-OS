import type { StoreRole } from "@/generated/prisma/client";

import type { Permission } from "@/config/constants";
import {
  ADMIN_NAV_CAPABILITIES,
  ADMIN_ROUTE_CAPABILITIES,
  PERMISSION_GROUPS,
  ROLE_DEFINITIONS,
  ROLE_PERMISSIONS,
  type PermissionGroup,
  type RoleDefinition,
} from "@/config/rbac.config";
import type { AdminNavGroup, ShellNavItem } from "@/config/navigation";

/**
 * Pure RBAC helpers — capability evaluation (no I/O).
 */

export function getPermissionsForRole(role: StoreRole): Permission[] {
  return [...(ROLE_PERMISSIONS[role] ?? [])];
}

export function hasPermission(
  role: StoreRole,
  permission: Permission,
): boolean {
  return getPermissionsForRole(role).includes(permission);
}

export function hasAnyPermission(
  role: StoreRole,
  permissions: Permission[],
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function isStaffRole(role: StoreRole): boolean {
  return (
    ROLE_DEFINITIONS.find((definition) => definition.role === role)?.isStaff ??
    false
  );
}

export function canAccessAdmin(role: StoreRole): boolean {
  return isStaffRole(role) && getPermissionsForRole(role).length > 0;
}

export function getRoleDefinition(role: StoreRole): RoleDefinition | undefined {
  return ROLE_DEFINITIONS.find((definition) => definition.role === role);
}

export function listRoleDefinitions(): RoleDefinition[] {
  return ROLE_DEFINITIONS;
}

export function listPermissionGroups(): PermissionGroup[] {
  return PERMISSION_GROUPS;
}

export function resolveRoutePermission(
  pathname: string,
): Permission | "admin" | null {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  if (normalized === "/admin") {
    return "admin";
  }

  const match = ADMIN_ROUTE_CAPABILITIES.find((entry) =>
    normalized === entry.prefix || normalized.startsWith(`${entry.prefix}/`),
  );

  return match?.permission ?? (normalized.startsWith("/admin") ? "admin" : null);
}

export function canAccessAdminPath(role: StoreRole, pathname: string): boolean {
  if (!canAccessAdmin(role)) {
    return false;
  }

  const required = resolveRoutePermission(pathname);
  if (required === null) {
    return true;
  }
  if (required === "admin") {
    return true;
  }
  return hasPermission(role, required);
}

export function filterAdminNavItems(
  items: ShellNavItem[],
  role: StoreRole,
): ShellNavItem[] {
  if (!canAccessAdmin(role)) {
    return [];
  }

  return items.filter((item) => {
    const requirement = ADMIN_NAV_CAPABILITIES[item.id];
    if (!requirement) {
      return true;
    }
    if (requirement === "staff") {
      return true;
    }
    return hasPermission(role, requirement);
  });
}

export function filterAdminNavGroups(
  groups: AdminNavGroup[],
  role: StoreRole,
): AdminNavGroup[] {
  if (!canAccessAdmin(role)) {
    return [];
  }

  return groups
    .map((group) => ({
      ...group,
      items: filterAdminNavItems(group.items, role),
    }))
    .filter((group) => group.items.length > 0);
}

export function permissionLabel(permission: Permission): string {
  return permission;
}

export function groupPermissionsForRole(role: StoreRole): {
  group: PermissionGroup;
  granted: Permission[];
  missing: Permission[];
}[] {
  const grantedSet = new Set(getPermissionsForRole(role));
  return PERMISSION_GROUPS.map((group) => ({
    group,
    granted: group.permissions.filter((permission) =>
      grantedSet.has(permission),
    ),
    missing: group.permissions.filter(
      (permission) => !grantedSet.has(permission),
    ),
  }));
}
