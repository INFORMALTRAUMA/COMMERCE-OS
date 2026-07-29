"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  assignRoleAction,
  type AssignRoleActionState,
} from "@/features/rbac/api/role-actions";
import type { RbacBoardView } from "@/features/rbac/types";
import { ASSIGNABLE_ROLES } from "@/config/rbac.config";
import { cn } from "@/lib/utils";

const initialState: AssignRoleActionState = { ok: false, message: "" };

type RbacBoardProps = {
  board: RbacBoardView;
};

function memberName(member: RbacBoardView["members"][number]): string {
  const name = [member.firstName, member.lastName].filter(Boolean).join(" ");
  return name || member.email || "Team member";
}

/**
 * Roles, permission groups, and team assignment for store owners.
 */
export function RbacBoard({ board }: RbacBoardProps) {
  const [tab, setTab] = useState<"roles" | "groups" | "team">("roles");
  const [state, action, pending] = useActionState(assignRoleAction, initialState);
  const [selectedRole, setSelectedRole] = useState(board.roles[0]?.role ?? "OWNER");

  const activeRole =
    board.roles.find((role) => role.role === selectedRole) ?? board.roles[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["roles", "Roles"],
            ["groups", "Permission groups"],
            ["team", "Team"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "min-h-11 rounded-xl border px-4 text-caption font-medium transition-colors",
              tab === id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-text-primary hover:bg-surface-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "roles" && activeRole ? (
        <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
          <ul className="space-y-2">
            {board.roles.map((role) => (
              <li key={role.role}>
                <button
                  type="button"
                  onClick={() => setSelectedRole(role.role)}
                  className={cn(
                    "w-full min-h-11 rounded-xl border px-3 py-2 text-left text-caption transition-colors",
                    selectedRole === role.role
                      ? "border-primary bg-primary/10 text-text-primary"
                      : "border-border bg-surface text-text-secondary hover:bg-surface-muted",
                  )}
                >
                  <span className="block font-medium text-text-primary">
                    {role.label}
                  </span>
                  <span className="text-caption">
                    {role.permissions.length} capabilities
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
            <h2 className="text-card-title font-semibold text-text-primary">
              {activeRole.label}
            </h2>
            <p className="mt-1 text-body text-text-secondary">
              {activeRole.description}
            </p>
            <p className="mt-2 text-caption text-text-secondary">
              {activeRole.isStaff
                ? "Can access admin"
                : "Storefront only — no admin access"}
            </p>

            <ul className="mt-6 space-y-4">
              {activeRole.groups.map((group) => (
                <li key={group.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-medium text-text-primary">{group.label}</p>
                    <p className="text-caption text-text-secondary">
                      {group.granted.length}/{group.total}
                    </p>
                  </div>
                  <p className="text-caption text-text-secondary">
                    {group.description}
                  </p>
                  {group.granted.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {group.granted.map((permission) => (
                        <li
                          key={permission}
                          className="rounded-lg bg-surface-muted px-2 py-1 text-caption text-text-primary"
                        >
                          {permission}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-caption text-text-secondary">
                      No capabilities in this group
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {tab === "groups" ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {board.permissionGroups.map((group) => (
            <li
              key={group.id}
              className="rounded-2xl border border-border bg-surface p-4 shadow-sm"
            >
              <h2 className="text-card-title font-semibold text-text-primary">
                {group.label}
              </h2>
              <p className="mt-1 text-caption text-text-secondary">
                {group.description}
              </p>
              <ul className="mt-3 space-y-1">
                {group.permissions.map((permission) => (
                  <li
                    key={permission}
                    className="text-caption font-medium text-text-primary"
                  >
                    {permission}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : null}

      {tab === "team" ? (
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
          <h2 className="text-card-title font-semibold text-text-primary">
            Team members
          </h2>
          <p className="mt-1 text-caption text-text-secondary">
            Assign capability roles to people in {board.storeName}. Permissions
            follow the role matrix — not individual pages.
          </p>

          {!board.canManage ? (
            <p className="mt-4 rounded-xl border border-border bg-surface-muted/40 px-4 py-3 text-body text-text-secondary">
              You can view the team. Only an owner can change roles.
            </p>
          ) : null}

          {state.message ? (
            <p
              className={cn(
                "mt-4 text-caption",
                state.ok ? "text-success" : "text-error",
              )}
            >
              {state.message}
            </p>
          ) : null}

          <ul className="mt-6 space-y-4">
            {board.members.map((member) => (
              <li
                key={member.membershipId}
                className="flex flex-col gap-3 border-b border-border pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-text-primary">
                    {memberName(member)}
                  </p>
                  <p className="text-caption text-text-secondary">
                    {member.email ?? "No email"} · {member.roleLabel} ·{" "}
                    {member.permissionCount} capabilities
                  </p>
                </div>

                {board.canManage ? (
                  <form action={action} className="flex flex-wrap items-center gap-2">
                    <input
                      type="hidden"
                      name="membershipId"
                      value={member.membershipId}
                    />
                    <select
                      name="role"
                      defaultValue={member.role}
                      className="min-h-11 rounded-xl border border-border bg-surface px-3 text-caption text-text-primary"
                    >
                      {ASSIGNABLE_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {board.roles.find((row) => row.role === role)?.label ??
                            role}
                        </option>
                      ))}
                      <option value="CUSTOMER">Customer</option>
                    </select>
                    <Button
                      type="submit"
                      variant="outline"
                      className="min-h-11"
                      disabled={pending}
                    >
                      Save
                    </Button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
