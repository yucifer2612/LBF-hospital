import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import { ROLE_DEFINITIONS } from "@/lib/adminTypes";
import { isR2Configured, putR2Object } from "@/lib/r2Storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_CMS_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB raw input cap
const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

/**
 * Authenticated Admin CMS Image Uploader:
 * - Resizes & optimizes uploaded phone/camera images via sharp into crisp WebP (~80–160KB)
 * - Stores cleanly under `public-media/` in Cloudflare R2 (100% isolated from private patient reports!)
 * - Returns an immutable edge-cached URL `/api/public/media/<filename>`
 */
export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const perms = ROLE_DEFINITIONS[session.role];
  if (!perms.canEditCms && session.role !== "superadmin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!isR2Configured()) {
    return NextResponse.json({ error: "r2_not_configured" }, { status: 503 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "missing_file" }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: "unsupported_format" },
        { status: 400 }
      );
    }
    if (file.size <= 0 || file.size > MAX_CMS_IMAGE_BYTES) {
      return NextResponse.json({ error: "file_too_large" }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    let outputBuffer: Buffer = inputBuffer;
    let ext = "jpg";
    let contentType = file.type;

    try {
      const sharpMod = await import("sharp");
      const sharp = sharpMod.default;
      const optimized = await sharp(inputBuffer)
        .rotate() // Respect phone EXIF orientation automatically!
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      outputBuffer = optimized;
      ext = "webp";
      contentType = "image/webp";
    } catch {
      if (file.type === "image/png") ext = "png";
      else if (file.type === "image/webp") ext = "webp";
    }

    const rand = crypto.randomBytes(5).toString("hex");
    const filename = `cms-${Date.now()}-${rand}.${ext}`;
    const key = `public-media/${filename}`;

    const uploaded = await putR2Object(key, outputBuffer, contentType);
    if (!uploaded) {
      return NextResponse.json({ error: "r2_upload_failed" }, { status: 502 });
    }

    return NextResponse.json({
      ok: true,
      url: `/api/public/media/${filename}`,
      filename,
      size: outputBuffer.length,
      contentType,
    });
  } catch {
    return NextResponse.json({ error: "upload_error" }, { status: 500 });
  }
}
