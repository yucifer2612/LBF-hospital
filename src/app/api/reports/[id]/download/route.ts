import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import {
  appendAudit,
  findDiagnosticReportById,
  loadHospitalSnapshot,
  saveHospitalSnapshot,
} from "@/lib/adminStore";
import { getServerPatientSession } from "@/lib/patientAuth";
import { createR2PresignedUrl, isR2Configured } from "@/lib/r2Storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Private Medical File Access Endpoint:
 * - Authorized Staff (Super Admin, Co-Founders, Doctor, Diagnostic, PMA — NEVER Reception!)
 * - OR Isolated Patient with verified 30-minute HttpOnly cookie matching THIS exact reportId!
 * - Generates a 120-second expiring Cloudflare R2 Presigned GET URL (0 bytes Vercel Egress!)
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const staffSession = await getServerAdminSession();
  const patientSession = await getServerPatientSession();

  const staffAllowed =
    staffSession &&
    ["superadmin", "cofounder", "doctor", "diagnostic", "pma_lab"].includes(
      staffSession.role
    );
  const patientAllowed = patientSession && patientSession.reportId === id;

  if (!staffAllowed && !patientAllowed) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const report = await findDiagnosticReportById(id);
  if (!report) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (!report.fileKey || !isR2Configured()) {
    return NextResponse.json({ error: "no_file_attached" }, { status: 404 });
  }

  const downloadUrl = createR2PresignedUrl({
    method: "GET",
    key: report.fileKey,
    expiresSeconds: 120,
    downloadFilename: report.fileName || `${report.accessCode}.pdf`,
  });

  if (!downloadUrl) {
    return NextResponse.json({ error: "presign_failed" }, { status: 500 });
  }

  const snap = await loadHospitalSnapshot();
  appendAudit(snap, {
    actorName: staffSession
      ? staffSession.nameFr
      : `${patientSession?.patientName || "Patient"} (Espace Patient)`,
    actorRole: staffSession ? staffSession.role : "diagnostic",
    actionFr: `Téléchargement sécurisé PDF R2 (lien 120s)`,
    actionAr: `تحميل آمن لملف PDF من R2 (رابط مؤقت 120 ثانية)`,
    target: report.accessCode,
    severity: "sensitive",
  });
  await saveHospitalSnapshot(snap, "diagnostic_v");

  const urlObj = new URL(request.url);
  if (urlObj.searchParams.get("redirect") === "1") {
    return NextResponse.redirect(downloadUrl, { status: 302 });
  }

  return NextResponse.json({
    ok: true,
    downloadUrl,
    fileName: report.fileName || `${report.accessCode}.pdf`,
    expiresIn: 120,
  });
}
