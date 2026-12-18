import { NextResponse } from "next/server";
import { SPECIALTIES, type SpecialtyId } from "@/data/hospitalData";
import { addPublicAppointmentToStore } from "@/lib/adminStore";
import type { AppointmentSource } from "@/lib/adminTypes";
import { normalizeDayKey, normalizeSpecialtyId } from "@/lib/conciergeActions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public appointment intake endpoint called by BookingModal and LBF Care (Chat/Voice).
 * Feeds every patient booking directly into the Admin Panel Reception & Doctor queues!
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      reference?: string;
      specialtyId?: string;
      doctorId?: string;
      doctorName?: string;
      preferredDay?: string;
      timeSlot?: "morning" | "afternoon";
      specificTime?: string;
      patientName?: string;
      patientPhone?: string;
      notes?: string;
      isUrgent?: boolean;
      source?: AppointmentSource;
    };

    const specId: SpecialtyId =
      normalizeSpecialtyId(body.specialtyId) || "gynecologie";
    const spec = SPECIALTIES[specId];
    const patientName = (body.patientName || "").trim();
    const patientPhone = (body.patientPhone || "").trim();

    if (!patientName || !patientPhone) {
      return NextResponse.json(
        { ok: false, error: "missing_patient_fields" },
        { status: 400 }
      );
    }

    const reference =
      body.reference?.trim() ||
      `RDV-LBF-${Math.floor(1000 + Math.random() * 9000)}`;

    const created = await addPublicAppointmentToStore({
      reference,
      specialtyId: specId,
      specialtyFr: spec.name.fr,
      specialtyAr: spec.name.ar,
      doctorId: body.doctorId,
      doctorName: body.doctorName,
      preferredDay: body.preferredDay?.trim() || "Prochain créneau",
      dayKey: normalizeDayKey(body.preferredDay),
      timeSlot: body.timeSlot === "afternoon" ? "afternoon" : "morning",
      specificTime: body.specificTime,
      patientName,
      patientPhone,
      notes: body.notes?.trim() || undefined,
      isUrgent: Boolean(body.isUrgent),
      source: body.source || "website_modal",
    });

    return NextResponse.json({ ok: true, appointment: created });
  } catch {
    return NextResponse.json(
      { ok: false, error: "server_error" },
      { status: 500 }
    );
  }
}
