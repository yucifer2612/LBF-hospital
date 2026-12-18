import { NextResponse } from "next/server";
import {
  appendAudit,
  findPublishedReportForPatient,
  loadHospitalSnapshot,
  saveHospitalSnapshot,
} from "@/lib/adminStore";
import {
  checkRateLimit,
  clearRateLimit,
  extractClientIp,
  PATIENT_SESSION_COOKIE,
  recordRateLimitFailure,
  signPatientSession,
} from "@/lib/patientAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Isolated Zero-Account Patient Portal Unlock:
 * - Rate-limited (5 failed attempts / 15 min per IP)
 * - Issues a short-lived 30-min HttpOnly Patient Session strictly scoped to THIS report only
 * - Never exposes any other patient's report or appointment
 */
export async function POST(request: Request) {
  try {
    const ip = extractClientIp(request);
    const rlKey = `portal_lookup:${ip}`;
    const rl = await checkRateLimit(rlKey, 5);
    if (!rl.allowed) {
      return NextResponse.json(
        { found: false, error: "rate_limited", retryAfterSec: rl.retryAfterSec },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      code?: string;
      birthDate?: string;
    };
    const code = (body.code || "").trim().toUpperCase();
    const birthDate = (body.birthDate || "").trim();

    if (!code) {
      return NextResponse.json({ found: false }, { status: 400 });
    }

    const result = await findPublishedReportForPatient(code, birthDate);
    if (!result) {
      await recordRateLimitFailure(rlKey, 15);
      return NextResponse.json({ found: false });
    }

    await clearRateLimit(rlKey);

    const token = signPatientSession({
      reportId: result.report.id,
      accessCode: result.report.accessCode,
      patientName: result.report.patientName,
      birthDate: result.report.birthDate,
    });

    // Audit patient portal access
    const snap = await loadHospitalSnapshot();
    appendAudit(snap, {
      actorName: result.report.patientName,
      actorRole: "diagnostic",
      actionFr: `Accès sécurisé Espace Patient (${result.report.accessCode})`,
      actionAr: `ولوج آمن لفضاء المريض (${result.report.accessCode})`,
      target: result.report.accessCode,
      severity: "info",
    });
    await saveHospitalSnapshot(snap, "diagnostic_v");

    const res = NextResponse.json({
      found: true,
      report: result.report,
      appointments: result.appointments,
      hasPrivateFile: Boolean(result.report.fileKey),
    });

    res.cookies.set(PATIENT_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 60, // Strict 30 minutes
    });
    return res;
  } catch {
    return NextResponse.json({ found: false }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PATIENT_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
