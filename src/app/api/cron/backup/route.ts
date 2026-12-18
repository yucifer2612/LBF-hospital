import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import {
  appendAudit,
  loadHospitalSnapshot,
  recordBackupMetadata,
  saveHospitalSnapshot,
} from "@/lib/adminStore";
import { encryptBackupPayload } from "@/lib/backupCrypto";
import {
  deleteR2Object,
  isR2Configured,
  listR2Objects,
  uploadEncryptedBackupToR2,
} from "@/lib/r2Storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Automated Daily Encrypted Backup (Vercel Cron at 02:00 UTC = 03:00 Tipaza).
 * - Compresses + encrypts full hospital state with AES-256-GCM
 * - Uploads to Cloudflare R2 `backups/daily/lbf-backup-YYYY-MM-DD.enc.gz`
 * - Enforces 30-day rolling retention so backups stay well under ~50 MB total!
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization") || "";
  const expectedCron = process.env.CRON_SECRET?.trim();
  const isCronAuthorized =
    Boolean(expectedCron) && authHeader === `Bearer ${expectedCron}`;
  const adminSession = await getServerAdminSession();
  const isSuperAdmin = adminSession?.role === "superadmin";

  if (!isCronAuthorized && !isSuperAdmin) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const snap = await loadHospitalSnapshot();
    const encrypted = encryptBackupPayload({
      hospital: "LBF Private Hospital — Tipaza",
      exportedAt: new Date().toISOString(),
      schemaVersion: 2,
      snapshot: snap,
    });

    const dateTag = new Date().toISOString().slice(0, 10);
    const backupKey = `backups/daily/lbf-backup-${dateTag}.enc.gz`;
    let uploadedToR2 = false;
    let prunedCount = 0;

    if (isR2Configured()) {
      uploadedToR2 = await uploadEncryptedBackupToR2(backupKey, encrypted);
      if (uploadedToR2) {
        // 30-day rolling retention cleanup
        const existing = await listR2Objects("backups/daily/");
        if (existing && existing.length > 30) {
          const sorted = [...existing].sort((a, b) =>
            a.key.localeCompare(b.key)
          );
          const toDelete = sorted.slice(0, sorted.length - 30);
          for (const oldObj of toDelete) {
            if (await deleteR2Object(oldObj.key)) {
              prunedCount += 1;
            }
          }
        }
      }
    }

    await recordBackupMetadata(backupKey);
    appendAudit(snap, {
      actorName: isCronAuthorized
        ? "Cron Sauvegarde Automatique (03h00)"
        : adminSession?.nameFr || "Super Admin",
      actorRole: "superadmin",
      actionFr: uploadedToR2
        ? `Sauvegarde chiffrée AES-256 archivée sur R2 (${Math.round(encrypted.length / 1024)} Ko)`
        : `Sauvegarde chiffrée AES-256 générée (${Math.round(encrypted.length / 1024)} Ko)`,
      actionAr: uploadedToR2
        ? `نسخة احتياطية مشفّرة AES-256 محفوظة على R2 (${Math.round(encrypted.length / 1024)} ك.ب)`
        : `توليد نسخة احتياطية مشفّرة AES-256 (${Math.round(encrypted.length / 1024)} ك.ب)`,
      target: backupKey,
      severity: "sensitive",
    });
    await saveHospitalSnapshot(snap, "global_v");

    return NextResponse.json({
      ok: true,
      backupKey,
      bytes: encrypted.length,
      uploadedToR2,
      prunedCount,
    });
  } catch {
    return NextResponse.json({ error: "backup_failed" }, { status: 500 });
  }
}

/**
 * 1-Click Manual Offline Encrypted Backup Download (Super Admin ONLY).
 */
export async function POST() {
  const session = await getServerAdminSession();
  if (!session || session.role !== "superadmin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const snap = await loadHospitalSnapshot();
  const encrypted = encryptBackupPayload({
    hospital: "LBF Private Hospital — Tipaza",
    exportedAt: new Date().toISOString(),
    exportedBy: session.email,
    schemaVersion: 2,
    snapshot: snap,
  });

  const dateTag = new Date().toISOString().slice(0, 10);
  const fileName = `lbf-hospital-backup-${dateTag}.enc.gz`;

  await recordBackupMetadata(`manual/${fileName}`);
  appendAudit(snap, {
    actorName: session.nameFr,
    actorRole: session.role,
    actionFr: `Export manuel chiffré AES-256-GCM (${Math.round(encrypted.length / 1024)} Ko)`,
    actionAr: `تحميل نسخة احتياطية مشفّرة AES-256-GCM يدوياً`,
    target: fileName,
    severity: "critical",
  });
  await saveHospitalSnapshot(snap, "global_v");

  return new NextResponse(new Uint8Array(encrypted), {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
