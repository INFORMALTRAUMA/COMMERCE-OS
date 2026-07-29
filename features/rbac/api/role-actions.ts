"use server";

import { revalidatePath } from "next/cache";

import { assignMemberRole } from "@/features/rbac/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

export type AssignRoleActionState = {
  ok: boolean;
  message: string;
};

/**
 * Server action — assign a store role to a team member.
 */
export async function assignRoleAction(
  _prev: AssignRoleActionState,
  formData: FormData,
): Promise<AssignRoleActionState> {
  try {
    const identity = await requireAuthenticatedIdentity();
    await assignMemberRole(identity, {
      membershipId: String(formData.get("membershipId") ?? ""),
      role: String(formData.get("role") ?? ""),
    });
    revalidatePath("/admin/roles");
    return { ok: true, message: "Role updated" };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Could not update this role. Try again.";
    return { ok: false, message };
  }
}
