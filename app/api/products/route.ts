import { HTTP_STATUS } from "@/config/constants";
import { listProducts } from "@/features/catalog/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { createProduct } from "@/features/catalog/services";

/**
 * GET /api/products — list + search
 * POST /api/products — create
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const { searchParams } = new URL(request.url);

    const result = await listProducts(identity, {
      query: searchParams.get("query") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });

    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body: unknown = await request.json();
    const product = await createProduct(identity, body);
    return apiSuccess(product, HTTP_STATUS.CREATED);
  } catch (error) {
    return apiError(error);
  }
}
