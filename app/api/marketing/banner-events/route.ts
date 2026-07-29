import { NextResponse } from "next/server";

import { recordBannerAnalyticsEvent } from "@/features/marketing/analytics/banner-analytics";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("api.banner-analytics");

/**
 * Fire-and-forget banner analytics hook endpoint.
 * Clients POST impression/click events; sinks to structured logs (extensible).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const event = recordBannerAnalyticsEvent(body);
    return NextResponse.json({ ok: true, type: event.type });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.statusCode },
      );
    }
    log.error({ err: toErrorMessage(error) }, "Banner analytics failed");
    return NextResponse.json(
      { ok: false, error: "Invalid event" },
      { status: 400 },
    );
  }
}
