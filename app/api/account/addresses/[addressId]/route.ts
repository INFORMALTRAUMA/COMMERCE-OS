import {
  deleteCustomerAddress,
  getCustomerAddress,
  updateCustomerAddress,
} from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ addressId: string }>;
};

/**
 * GET /api/account/addresses/:addressId
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { addressId } = await context.params;
    const address = await getCustomerAddress(identity, addressId);
    return apiSuccess(address);
  } catch (error) {
    return apiError(error);
  }
}

/**
 * PATCH /api/account/addresses/:addressId
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { addressId } = await context.params;
    const body = await request.json();
    const address = await updateCustomerAddress(identity, addressId, body);
    return apiSuccess(address);
  } catch (error) {
    return apiError(error);
  }
}

/**
 * DELETE /api/account/addresses/:addressId
 */
export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { addressId } = await context.params;
    await deleteCustomerAddress(identity, addressId);
    return apiSuccess({ deleted: true });
  } catch (error) {
    return apiError(error);
  }
}
