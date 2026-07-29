/**
 * Identity feature — Authentication ownership.
 *
 * Owns: Better Auth session resolution, local user records, store membership.
 * Does not own: RBAC permission checks, products, orders, or commerce flows.
 */
export { featureName } from "./feature-meta";
export {
  getAuthenticatedIdentity,
  requireAuthenticatedIdentity,
} from "./services";
export { AuthControls } from "./components";
export type { AuthenticatedIdentity, IdentityUser } from "./types";
