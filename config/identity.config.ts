/**
 * Identity / store configuration — configuration-first (not hardcoded behaviour).
 * White-label deployments own a single store (Architecture Decision 002).
 */
export const identityConfig = {
  /** Slug for the deployment store. Override via STORE_SLUG. */
  storeSlug: process.env.STORE_SLUG ?? "default",
  /** Display name for the deployment store. Override via STORE_NAME. */
  storeName: process.env.STORE_NAME ?? "Commerce OS Store",
  /**
   * Bootstrap role for the first member of an empty store.
   * Subsequent members receive CUSTOMER until Roles/RBAC is implemented.
   * This is membership linkage for Authentication — not permission checks.
   */
  firstMemberRole: "OWNER" as const,
  defaultMemberRole: "CUSTOMER" as const,
} as const;
