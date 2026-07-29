import { getPublicProductDetail } from "@/features/catalog/services/storefront-catalog.service";
import { apiError, apiSuccess } from "@/lib/api";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

/**
 * GET /api/catalog/products/:slug — public product detail (PDP payload).
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const detail = await getPublicProductDetail(slug);
    return apiSuccess(detail);
  } catch (error) {
    return apiError(error);
  }
}
