/**
 * Auth module public surface.
 * Route protection lives in proxy.ts; RBAC lives in features/rbac.
 */
export { auth } from "./auth";
export type { Session, AuthUser } from "./auth";
export {
  getSession,
  requireSession,
  getAuthSession,
  getCurrentAuthUser,
  requireAuthSession,
} from "./server";
export { permissionsForRole, roleHasPermission } from "./permissions";
