import type { Permission, Role } from "@/config/constants";
import type { AuthenticatedIdentity } from "@/features/identity/types";

/**
 * Shared identity contracts.
 * Prefer feature-owned types from `@/features/identity/types` for new code.
 */
export type AuthUser = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string | null;
};

export type StoreMembership = {
  userId: string;
  storeId: string;
  role: Role;
  permissions: Permission[];
};

export type { AuthenticatedIdentity };
