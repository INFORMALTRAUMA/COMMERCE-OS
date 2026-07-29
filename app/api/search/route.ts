import { searchProducts } from "@/features/search/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/search?q=… — typo-tolerant product search (provider-agnostic).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await searchProducts({
      q: searchParams.get("q") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
      categorySlug: searchParams.get("categorySlug") ?? undefined,
      minPrice: searchParams.get("minPrice") ?? undefined,
      maxPrice: searchParams.get("maxPrice") ?? undefined,
    });
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
