import { NextResponse } from "next/server";
import { loadHospitalSnapshot } from "@/lib/adminStore";
import {
  checkRateLimit,
  clearRateLimit,
  extractClientIp,
  recordRateLimitFailure,
} from "@/lib/patientAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Privacy-safe Public Appointment Tracker (/suivi).
 * Requires BOTH the RDV reference (RDV-LBF-XXXX) AND the last 4 digits of the patient's phone.
 * Rate-limited (5 failed attempts / 15 min per IP) and NEVER leaks SOAP notes, allergies, or full phone numbers.
 */
export async function POST(request: Request) {
  try {
    const ip = extractClientIp(request);
    const rlKey = `apt_track:${ip}`;
    const rl = await checkRateLimit(rlKey, 5);
    if (!rl.allowed) {
      return NextResponse.json(
        { found: false, error: "rate_limited", retryAfterSec: rl.retryAfterSec },
        { status: 429 }
      );
    }

    const body = (await request.json()) as {
      reference?: string;
      phoneLast4?: string;
    };

    const ref = (body.reference || "").trim().toUpperCase();
    const last4 = (body.phoneLast4 || "").replace(/\D/g, "").slice(-4);

    if (!ref || last4.length !== 4) {
      return NextResponse.json(
        { found: false, error: "invalid_input" },
        { status: 400 }
      );
    }

    const snap = await loadHospitalSnapshot();
    const matched = snap.appointments.find((a) => {
      const refMatches = a.reference.toUpperCase() === ref;
      const phoneDigits = a.patientPhone.replace(/\D/g, "");
      return refMatches && phoneDigits.endsWith(last4);
    });

    if (!matched) {
      await recordRateLimitFailure(rlKey, 15);
      return NextResponse.json({ found: false }, { status: 404 });
    }

    await clearRateLimit(rlKey);

    // Mask full name to first token / initials for gentle privacy
    const firstToken = matched.patientName.trim().split(/\s+/)[0] || "Patient";

    return NextResponse.json({
      found: true,
      appointment: {
        reference: matched.reference,
        specialtyId: matched.specialtyId,
        specialtyFr: matched.specialtyFr,
        specialtyAr: matched.specialtyAr,
        doctorName: matched.doctorName || null,
        preferredDay: matched.preferredDay,
        timeSlot: matched.timeSlot,
        specificTime: matched.specificTime || null,
        status: matched.status,
        isUrgent: matched.isUrgent,
        createdAt: matched.createdAt,
        patientFirstName: firstToken,
      },
    });
  } catch {
    return NextResponse.json({ found: false, error: "server_error" }, { status: 500 });
  }
}
