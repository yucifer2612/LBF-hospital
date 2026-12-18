import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import { getHospitalHealthMetrics } from "@/lib/adminStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (session.role !== "superadmin" && session.role !== "cofounder") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const health = await getHospitalHealthMetrics();
  return NextResponse.json({ ok: true, health });
}
