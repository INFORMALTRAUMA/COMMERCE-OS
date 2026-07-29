import { suggestProducts } from "@/features/search/services";
import { apiError, apiSuccess } from "@/lib/api";

/**
 * GET /api/search/suggest?q=… — instant search suggestions.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await suggestProducts({
      q: searchParams.get("q") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    return apiSuccess(result);
  } catch (error) {
    return apiError(error);
  }
}
