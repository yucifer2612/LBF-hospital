import { NextResponse } from "next/server";
import { loadHospitalSnapshot } from "@/lib/adminStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Allows the public Espace Patient portal to unlock reports published from /admin!
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      code?: string;
      birthDate?: string;
    };
    const code = (body.code || "").trim().toUpperCase();
    const birthDate = (body.birthDate || "").trim();

    if (!code) {
      return NextResponse.json({ found: false }, { status: 400 });
    }

    const snap = await loadHospitalSnapshot();
    const matched = snap.diagnosticReports.find(
      (r) =>
        r.status === "published" &&
        r.accessCode.toUpperCase() === code &&
        (!birthDate || !r.birthDate || r.birthDate === birthDate)
    );

    if (!matched) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json({ found: true, report: matched });
  } catch {
    return NextResponse.json({ found: false }, { status: 500 });
  }
}
