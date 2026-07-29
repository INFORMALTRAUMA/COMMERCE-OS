/**
 * Feature: rbac
 * Capability-based roles, permission groups, team assignment, route gates.
 */
export const featureName = "rbac" as const;

export {
  getPermissionsForRole,
  hasPermission,
  hasAnyPermission,
  isStaffRole,
  canAccessAdmin,
  canAccessAdminPath,
  resolveRoutePermission,
  filterAdminNavItems,
  filterAdminNavGroups,
  getRoleDefinition,
  assertPermission,
  assertAdminAccess,
  assertAdminPathAccess,
  getRbacBoard,
  assignMemberRole,
} from "./services";

export type { RbacBoardView, TeamMemberView, RoleBoardRow } from "./types";
