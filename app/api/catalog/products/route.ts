import { listPublicProducts } from "@/features/catalog/services/storefront-catalog.service";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/catalog/products — public ACTIVE product listing (Product module API).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await listPublicProducts({
      query: searchParams.get("query") ?? undefined,
      categorySlug: searchParams.get("categorySlug") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      minPrice: searchParams.get("minPrice") ?? undefined,
      maxPrice: searchParams.get("maxPrice") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
    });
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
