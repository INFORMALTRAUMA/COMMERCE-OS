import {
  createCustomerAddress,
  listCustomerAddresses,
} from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/account/addresses
 */
export async function GET() {
  try {
    const identity = await requireAuthenticatedIdentity();
    const addresses = await listCustomerAddresses(identity);
    return apiSuccess({ items: addresses });
  } catch (error) {
    return apiError(error);
  }
}

/**
 * POST /api/account/addresses
 */
export async function POST(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body = await request.json();
    const address = await createCustomerAddress(identity, body);
    return apiSuccess(address);
  } catch (error) {
    return apiError(error);
  }
}
