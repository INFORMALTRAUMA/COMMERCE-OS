import { NextResponse } from "next/server";

import { lookupIndianPin } from "@/features/checkout/lib/pin-lookup";

type RouteContext = {
  params: Promise<{ pin: string }>;
};

/**
 * PIN lookup proxy — keeps the third-party call server-side (no CORS, cacheable).
 */
export async function GET(_request: Request, context: RouteContext) {
  const { pin } = await context.params;
  const result = await lookupIndianPin(pin);
  if (!result) {
    return NextResponse.json(
      { success: false, error: { message: "PIN not found" } },
      { status: 404 },
    );
  }
  return NextResponse.json({ success: true, data: result });
}
