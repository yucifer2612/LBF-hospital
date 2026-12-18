import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import { getSyncPulse } from "@/lib/adminStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ultra-lightweight (< 100 bytes) Smart Delta Pulse endpoint.
 * Reads ONLY 1 row from `sync_versions` so open staff tabs fetch full data ONLY when something actually changed!
 */
export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const pulse = await getSyncPulse();
  return NextResponse.json(pulse, {
    headers: { "Cache-Control": "no-store" },
  });
}
