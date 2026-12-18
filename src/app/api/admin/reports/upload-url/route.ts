import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import { ROLE_DEFINITIONS } from "@/lib/adminTypes";
import {
  ALLOWED_MEDICAL_MIMES,
  buildSafeMedicalObjectKey,
  createR2PresignedUrl,
  isR2Configured,
  MAX_MEDICAL_FILE_BYTES,
} from "@/lib/r2Storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Generates a 60-second Direct-to-Cloudflare-R2 Presigned PUT URL for medical PDFs/images.
 * Files bypass Vercel completely = 0 bytes Vercel Egress & unlimited free R2 download transfer.
 */
export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const perms = ROLE_DEFINITIONS[session.role];
  if (!perms.canPublishReports && session.role !== "superadmin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      {
        error: "r2_not_configured",
        message: "Cloudflare R2 storage bucket is not connected yet.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      accessCode?: string;
      fileName?: string;
      fileSize?: number;
      contentType?: string;
    };

    const fileName = String(body.fileName || "rapport-lbf.pdf").trim();
    const fileSize = Number(body.fileSize || 0);
    const contentType = String(body.contentType || "application/pdf").toLowerCase();
    const accessCode = String(body.accessCode || `LBF-2026-${Math.floor(910 + Math.random() * 85)}`)
      .trim()
      .toUpperCase();

    if (!ALLOWED_MEDICAL_MIMES.has(contentType)) {
      return NextResponse.json(
        { error: "unsupported_mime", allowed: Array.from(ALLOWED_MEDICAL_MIMES) },
        { status: 400 }
      );
    }

    if (fileSize <= 0 || fileSize > MAX_MEDICAL_FILE_BYTES) {
      return NextResponse.json(
        { error: "file_too_large", maxBytes: MAX_MEDICAL_FILE_BYTES },
        { status: 400 }
      );
    }

    const fileKey = buildSafeMedicalObjectKey(accessCode, fileName);
    const uploadUrl = createR2PresignedUrl({
      method: "PUT",
      key: fileKey,
      expiresSeconds: 60,
      contentType,
    });

    if (!uploadUrl) {
      return NextResponse.json({ error: "presign_failed" }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      uploadUrl,
      fileKey,
      accessCode,
      expiresIn: 60,
      maxBytes: MAX_MEDICAL_FILE_BYTES,
    });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
