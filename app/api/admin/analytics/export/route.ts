import { exportAnalyticsCsv } from "@/features/analytics/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError } from "@/lib/api";

/**
 * GET /api/admin/analytics/export — CSV export for the selected range
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const url = new URL(request.url);
    const { filename, csv } = await exportAnalyticsCsv(identity, {
      preset: url.searchParams.get("preset") ?? "30d",
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
    });

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
