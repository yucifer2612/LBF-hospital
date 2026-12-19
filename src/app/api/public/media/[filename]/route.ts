import { NextResponse } from "next/server";
import { getR2Object, isR2Configured } from "@/lib/r2Storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]{4,120}$/;

function detectContentType(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

/**
 * Public edge-cached CMS image delivery route.
 * Strictly reads ONLY from `public-media/` prefix in Cloudflare R2 —
 * never allows accessing `reports/`, `vault/`, or `backups/`.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!filename || !SAFE_FILENAME_RE.test(filename) || filename.includes("..")) {
    return new NextResponse("Not Found", { status: 404 });
  }
  if (!isR2Configured()) {
    return new NextResponse("Media Storage Unavailable", { status: 503 });
  }

  const data = await getR2Object(`public-media/${filename}`);
  if (!data) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": detectContentType(filename),
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
