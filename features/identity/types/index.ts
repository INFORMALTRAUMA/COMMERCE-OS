import type { StoreRole } from "@/generated/prisma/client";

/**
 * Identity-owned types for Authentication.
 * Authorization / permission evaluation is out of scope for this feature slice.
 */

export type IdentityUser = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  name: string;
};

export type IdentityStore = {
  id: string;
  slug: string;
  name: string;
};

export type IdentityMembership = {
  id: string;
  role: StoreRole;
  store: IdentityStore;
};

export type AuthenticatedIdentity = {
  user: IdentityUser;
  membership: IdentityMembership;
};
