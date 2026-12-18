import { NextResponse } from "next/server";
import { loadHospitalSnapshot } from "@/lib/adminStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public read-only CMS & Live Consultation Schedule Overrides endpoint.
 * Strictly returns ONLY public non-clinical settings (announcement banner + schedule overrides).
 * Cached at Vercel CDN edge for 60s to keep Free Tier reads ultra-light.
 */
export async function GET() {
  try {
    const snap = await loadHospitalSnapshot();
    const cms = snap.cmsSettings;

    return NextResponse.json(
      {
        ok: true,
        announcementEnabled: Boolean(cms.announcementEnabled),
        announcementFr: cms.announcementFr || "",
        announcementAr: cms.announcementAr || "",
        hematologyNoteFr: cms.hematologyNoteFr || "",
        hematologyNoteAr: cms.hematologyNoteAr || "",
        scheduleOverrides: cms.scheduleOverrides || {},
        updatedAt: snap.updatedAt,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        ok: true,
        announcementEnabled: false,
        announcementFr: "",
        announcementAr: "",
        hematologyNoteFr: "",
        hematologyNoteAr: "",
        scheduleOverrides: {},
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30",
        },
      }
    );
  }
}
