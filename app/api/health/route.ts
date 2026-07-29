import { NextResponse } from "next/server";

import { HTTP_STATUS } from "@/config/constants";
import { appConfig } from "@/config/app.config";

/**
 * Health check — infrastructure only, no business logic.
 */
export function GET() {
  return NextResponse.json(
    {
      success: true,
      data: {
        status: "ok",
        service: appConfig.name,
        version: appConfig.version,
      },
    },
    { status: HTTP_STATUS.OK },
  );
}
