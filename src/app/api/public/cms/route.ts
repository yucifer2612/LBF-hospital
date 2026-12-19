import { NextResponse } from "next/server";
import { loadHospitalSnapshot } from "@/lib/adminStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public read-only CMS & Live Consultation Schedule Overrides endpoint.
 * Strictly returns ONLY public non-clinical settings & public CMS media/content overrides.
 * Cached at Vercel CDN edge for 30s to keep Free Tier reads ultra-light while reflecting Admin edits fast.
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
        hero: cms.hero || {},
        contact: cms.contact || {},
        pmaSection: cms.pmaSection || {},
        galleryImageOverrides: cms.galleryImageOverrides || {},
        customGalleryPhotos: cms.customGalleryPhotos || [],
        doctorOverrides: cms.doctorOverrides || {},
        customTestimonials: cms.customTestimonials || [],
        hiddenTestimonialIds: cms.hiddenTestimonialIds || [],
        updatedAt: snap.updatedAt,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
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
        hero: {},
        contact: {},
        pmaSection: {},
        galleryImageOverrides: {},
        customGalleryPhotos: [],
        doctorOverrides: {},
        customTestimonials: [],
        hiddenTestimonialIds: [],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=15",
        },
      }
    );
  }
}
