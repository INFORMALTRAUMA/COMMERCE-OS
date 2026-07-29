import { z } from "zod";

import { ASSIGNABLE_ROLES } from "@/config/rbac.config";
import { ValidationError } from "@/lib/errors";

const storeRoleSchema = z.enum([
  "OWNER",
  "MANAGER",
  "MARKETING",
  "INVENTORY",
  "CUSTOMER_SUPPORT",
  "STAFF",
  "CUSTOMER",
]);

export const assignRoleSchema = z.object({
  membershipId: z.string().min(1, "Choose a team member"),
  role: storeRoleSchema.refine(
    (role) =>
      ASSIGNABLE_ROLES.includes(role) || role === "CUSTOMER",
    "Choose a valid role",
  ),
});

export type AssignRoleInput = z.infer<typeof assignRoleSchema>;

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid role assignment",
    );
  }
  return result.data;
}

export function parseAssignRoleInput(input: unknown): AssignRoleInput {
  return parseOrThrow(assignRoleSchema, input);
}
