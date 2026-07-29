import type { StoreRole } from "@/generated/prisma/client";

import { PERMISSIONS } from "@/config/constants";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { assertPermission, assertTeamManage } from "@/features/rbac/services/assert";
import {
  getPermissionsForRole,
  getRoleDefinition,
  groupPermissionsForRole,
  listPermissionGroups,
  listRoleDefinitions,
} from "@/features/rbac/services/permissions";
import { parseAssignRoleInput } from "@/features/rbac/validation";
import type {
  RbacBoardView,
  TeamMemberView,
} from "@/features/rbac/types";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("rbac.team");

function toMemberView(row: {
  id: string;
  role: StoreRole;
  createdAt: Date;
  user: {
    id: string;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    image: string | null;
  };
}): TeamMemberView {
  const definition = getRoleDefinition(row.role);
  return {
    membershipId: row.id,
    userId: row.user.id,
    email: row.user.email,
    firstName: row.user.firstName,
    lastName: row.user.lastName,
    imageUrl: row.user.image,
    role: row.role,
    roleLabel: definition?.label ?? row.role,
    joinedAt: row.createdAt.toISOString(),
    permissionCount: getPermissionsForRole(row.role).length,
  };
}

/**
 * Roles board — definitions, permission groups, team members.
 */
export async function getRbacBoard(
  identity: AuthenticatedIdentity,
): Promise<RbacBoardView> {
  assertPermission(identity.membership.role, PERMISSIONS.TEAM_VIEW);

  const prisma = getPrisma();
  const storeId = identity.membership.store.id;

  const members = await prisma.storeMembership.findMany({
    where: { storeId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          image: true,
        },
      },
    },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  const roles = listRoleDefinitions().map((definition) => ({
    ...definition,
    permissions: getPermissionsForRole(definition.role),
    groups: groupPermissionsForRole(definition.role).map((entry) => ({
      id: entry.group.id,
      label: entry.group.label,
      description: entry.group.description,
      granted: entry.granted,
      total: entry.group.permissions.length,
    })),
  }));

  return {
    storeName: identity.membership.store.name,
    actorRole: identity.membership.role,
    canManage: getPermissionsForRole(identity.membership.role).includes(
      PERMISSIONS.TEAM_MANAGE,
    ),
    roles,
    permissionGroups: listPermissionGroups(),
    members: members.map(toMemberView),
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Assign a store role to a membership (capability: Team.Manage).
 */
export async function assignMemberRole(
  identity: AuthenticatedIdentity,
  input: unknown,
): Promise<TeamMemberView> {
  assertTeamManage(identity.membership.role);

  const data = parseAssignRoleInput(input);
  const prisma = getPrisma();
  const storeId = identity.membership.store.id;

  const membership = await prisma.storeMembership.findFirst({
    where: { id: data.membershipId, storeId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          image: true,
        },
      },
    },
  });

  if (!membership) {
    throw new NotFoundError("Team member not found");
  }

  if (membership.role === "OWNER" && data.role !== "OWNER") {
    const ownerCount = await prisma.storeMembership.count({
      where: { storeId, role: "OWNER" },
    });
    if (ownerCount <= 1) {
      throw new ConflictError(
        "Keep at least one owner. Promote someone else before changing this role.",
      );
    }
  }

  if (
    membership.userId === identity.user.id &&
    data.role !== "OWNER" &&
    membership.role === "OWNER"
  ) {
    const ownerCount = await prisma.storeMembership.count({
      where: { storeId, role: "OWNER" },
    });
    if (ownerCount <= 1) {
      throw new ConflictError(
        "You are the only owner. Promote another owner before changing your role.",
      );
    }
  }

  if (data.role === "OWNER" && identity.membership.role !== "OWNER") {
    throw new ConflictError("Only an owner can promote someone to owner");
  }

  const updated = await prisma.storeMembership.update({
    where: { id: membership.id },
    data: { role: data.role },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          image: true,
        },
      },
    },
  });

  log.info(
    {
      actorUserId: identity.user.id,
      membershipId: updated.id,
      from: membership.role,
      to: updated.role,
    },
    "Team member role assigned",
  );

  return toMemberView(updated);
}
