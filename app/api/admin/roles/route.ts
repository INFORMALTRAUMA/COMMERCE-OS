import { getRbacBoard, assignMemberRole } from "@/features/rbac/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/admin/roles — RBAC board payload
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const board = await getRbacBoard(identity);
    return apiSuccess(board);
  } catch (error) {
    return apiError(error);
  }
}

/**
 * PATCH /api/admin/roles — assign a member role
 */
export async function PATCH(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body = await request.json();
    const member = await assignMemberRole(identity, body);
    return apiSuccess(member);
  } catch (error) {
    return apiError(error);
  }
}
