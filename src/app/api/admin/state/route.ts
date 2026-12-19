import { NextResponse } from "next/server";
import { SPECIALTIES, type SpecialtyId } from "@/data/hospitalData";
import { getServerAdminSession } from "@/lib/adminAuth";
import {
  appendAudit,
  getSyncPulse,
  isTursoCloudConnected,
  loadHospitalSnapshot,
  saveHospitalSnapshot,
  scopeSnapshotForRole,
  updatePmaStageInSnapshot,
  updateRoomStatusInSnapshot,
  type SyncDomain,
} from "@/lib/adminStore";
import { isR2Configured } from "@/lib/r2Storage";
import {
  ROLE_DEFINITIONS,
  type AppointmentStatus,
  type DiagnosticStatus,
  type HospitalQuoteDevis,
  type InterFloorAlert,
  type PmaStage,
  type QuoteLineItem,
  type RoomStatus,
  type SoapClinicalNote,
} from "@/lib/adminTypes";
import {
  normalizeDayKey,
  normalizeSpecialtyId,
  resolveDoctorMatch,
} from "@/lib/conciergeActions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const snap = await loadHospitalSnapshot();
  const pulse = await getSyncPulse();
  const scoped = scopeSnapshotForRole(
    snap,
    session.role,
    session.doctorProfileId,
    session.specialtyId
  );

  return NextResponse.json({
    ok: true,
    session,
    tursoConnected: isTursoCloudConnected(),
    r2Connected: isR2Configured(),
    syncVersion: pulse.v,
    snapshot: scoped,
  });
}

export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const perms = ROLE_DEFINITIONS[session.role];

  try {
    const body = (await request.json()) as {
      action: string;
      payload?: Record<string, unknown>;
    };
    const payload = body.payload || {};
    const snap = await loadHospitalSnapshot();
    let syncDomain: SyncDomain = "global_v";

    switch (body.action) {
      case "create_appointment": {
        syncDomain = "appointments_v";
        if (!perms.canManageAppointments) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const specId: SpecialtyId =
          normalizeSpecialtyId(String(payload.specialtyId || "")) ||
          "gynecologie";
        const spec = SPECIALTIES[specId];
        const doc = resolveDoctorMatch(
          typeof payload.doctorName === "string"
            ? payload.doctorName
            : undefined,
          specId
        );
        const ref = `RDV-LBF-${Math.floor(1000 + Math.random() * 9000)}`;
        const created = {
          id: `apt-${Date.now()}`,
          reference: ref,
          specialtyId: specId,
          specialtyFr: spec.name.fr,
          specialtyAr: spec.name.ar,
          doctorId: doc?.id,
          doctorName: doc?.name || (typeof payload.doctorName === "string" ? payload.doctorName : undefined),
          preferredDay: String(payload.preferredDay || "Aujourd'hui"),
          dayKey: normalizeDayKey(String(payload.preferredDay || "")),
          timeSlot:
            payload.timeSlot === "afternoon"
              ? ("afternoon" as const)
              : ("morning" as const),
          specificTime:
            typeof payload.specificTime === "string"
              ? payload.specificTime
              : undefined,
          patientName: String(payload.patientName || "Patient LBF").trim(),
          patientPhone: String(payload.patientPhone || "").trim(),
          notes: typeof payload.notes === "string" ? payload.notes.trim() : undefined,
          isUrgent: Boolean(payload.isUrgent),
          status: (payload.status as AppointmentStatus) || "confirmed",
          source: "reception_desk" as const,
          createdAt: new Date().toISOString(),
        };
        snap.appointments = [created, ...snap.appointments].slice(0, 100);
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Création rendez-vous (${spec.name.fr})`,
          actionAr: `تسجيل موعد جديد (${spec.name.ar})`,
          target: ref,
          severity: created.isUrgent ? "critical" : "info",
        });
        break;
      }

      case "update_appointment": {
        syncDomain = "appointments_v";
        if (!perms.canManageAppointments) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const idOrRef = String(payload.id || payload.reference || "").trim();
        const target = snap.appointments.find(
          (a) =>
            a.id === idOrRef ||
            a.reference.toLowerCase() === idOrRef.toLowerCase() ||
            (typeof payload.patientQuery === "string" &&
              a.patientName
                .toLowerCase()
                .includes(payload.patientQuery.toLowerCase()))
        );
        if (!target) {
          return NextResponse.json({ error: "not_found" }, { status: 404 });
        }
        if (typeof payload.status === "string") {
          target.status = payload.status as AppointmentStatus;
        }
        if (typeof payload.clinicalNote === "string") {
          target.clinicalNote = payload.clinicalNote.trim();
        }
        if (typeof payload.specificTime === "string") {
          target.specificTime = payload.specificTime.trim();
        }
        if (typeof payload.isUrgent === "boolean") {
          target.isUrgent = payload.isUrgent;
        }
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Mise à jour dossier RDV → ${target.status}`,
          actionAr: `تحديث حالة الموعد ← ${target.status}`,
          target: target.reference,
          severity: "info",
        });
        break;
      }

      case "update_room": {
        syncDomain = "rooms_v";
        if (!perms.canManageBeds) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const updated = updateRoomStatusInSnapshot(
          snap,
          String(payload.roomNumber || payload.id || ""),
          String(payload.status || "available") as RoomStatus,
          typeof payload.patientInitials === "string"
            ? payload.patientInitials
            : undefined
        );
        if (!updated) {
          return NextResponse.json({ error: "room_not_found" }, { status: 404 });
        }
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Changement statut Chambre ${updated.number} → ${updated.status}`,
          actionAr: `تحديث حالة الغرفة ${updated.number} ← ${updated.status}`,
          target: `Chambre ${updated.number}`,
          severity: "info",
        });
        break;
      }

      case "update_pma_stage": {
        syncDomain = "pma_v";
        if (!perms.canViewPmaConfidential) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const updated = updatePmaStageInSnapshot(
          snap,
          String(payload.code || payload.id || ""),
          String(payload.stage || "bilan_initial") as PmaStage
        );
        if (!updated) {
          return NextResponse.json({ error: "pma_not_found" }, { status: 404 });
        }
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Avancement dossier PMA confidentiel → ${updated.stage}`,
          actionAr: `تحديث مرحلة ملف PMA السري ← ${updated.stage}`,
          target: updated.code,
          severity: "sensitive",
        });
        break;
      }

      case "publish_report": {
        syncDomain = "diagnostic_v";
        if (!perms.canPublishReports && session.role !== "superadmin") {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const codeOrId = String(payload.accessCode || payload.id || "").trim();
        const rep = snap.diagnosticReports.find(
          (r) =>
            r.id === codeOrId ||
            r.accessCode.toLowerCase() === codeOrId.toLowerCase()
        );
        if (!rep) {
          return NextResponse.json(
            { error: "report_not_found" },
            { status: 404 }
          );
        }
        rep.status = (payload.status as DiagnosticStatus) || "published";
        if (rep.status === "published") {
          rep.validatedBy = `${session.nameFr} • Validé`;
        }
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Publication rapport vers Espace Patient (${rep.status})`,
          actionAr: `نشر تقرير تشخيصي نحو فضاء المريض (${rep.status})`,
          target: rep.accessCode,
          severity: "sensitive",
        });
        break;
      }

      case "create_report": {
        syncDomain = "diagnostic_v";
        if (!perms.canPublishReports && session.role !== "superadmin") {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const code =
          String(payload.accessCode || "").trim().toUpperCase() ||
          `LBF-2026-${Math.floor(910 + Math.random() * 85)}`;
        const category =
          payload.category === "radiology" ? "radiology" : "lab";
        const newRep = {
          id: `rep-${Date.now()}`,
          accessCode: code,
          birthDate: String(payload.birthDate || "1990-01-01"),
          patientName: String(payload.patientName || "Patient LBF").trim(),
          category: category as "lab" | "radiology",
          examTitleFr: String(
            payload.examTitleFr ||
              (category === "radiology"
                ? "Scanner Siemens SOMATOM go."
                : "Bilan Biologique Complet")
          ),
          examTitleAr: String(
            payload.examTitleAr ||
              (category === "radiology"
                ? "فحص السكانير Siemens SOMATOM go."
                : "تحليل بيولوجي شامل")
          ),
          equipment:
            category === "radiology"
              ? "Siemens Healthineers SOMATOM go. (Niveau -1)"
              : "Laboratoire Biologie Clinique LBF (Niveau -1)",
          validatedBy: `${session.nameFr} • Validé`,
          summaryFr: String(
            payload.summaryFr ||
              "Résultats conformes aux valeurs de référence. Compte-rendu disponible en PDF."
          ),
          summaryAr: String(
            payload.summaryAr ||
              "النتائج ضمن القيم المرجعية الطبيعية. التقرير الكامل متاح للتحميل."
          ),
          status: "published" as const,
          fileKey:
            typeof payload.fileKey === "string" && payload.fileKey.trim()
              ? payload.fileKey.trim()
              : undefined,
          fileName:
            typeof payload.fileName === "string" && payload.fileName.trim()
              ? payload.fileName.trim()
              : undefined,
          fileSize:
            typeof payload.fileSize === "number" && payload.fileSize > 0
              ? payload.fileSize
              : undefined,
          fileMime:
            typeof payload.fileMime === "string" && payload.fileMime.trim()
              ? payload.fileMime.trim()
              : undefined,
          createdAt: new Date().toISOString(),
        };
        snap.diagnosticReports = [newRep, ...snap.diagnosticReports];
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: newRep.fileKey
            ? `Nouveau rapport + PDF R2 publié sur l'Espace Patient`
            : `Nouveau rapport publié sur l'Espace Patient`,
          actionAr: newRep.fileKey
            ? `نشر تقرير جديد مع ملف PDF مؤمّن على فضاء المريض`
            : `نشر تقرير جديد على فضاء المريض`,
          target: code,
          severity: "sensitive",
        });
        break;
      }

      case "attach_report_file": {
        syncDomain = "diagnostic_v";
        if (!perms.canPublishReports && session.role !== "superadmin") {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const rep = snap.diagnosticReports.find(
          (r) => r.id === String(payload.id || "")
        );
        if (!rep) {
          return NextResponse.json({ error: "report_not_found" }, { status: 404 });
        }
        rep.fileKey = String(payload.fileKey || "").trim() || undefined;
        rep.fileName = String(payload.fileName || "").trim() || undefined;
        rep.fileSize = Number(payload.fileSize || 0) || undefined;
        rep.fileMime = String(payload.fileMime || "").trim() || undefined;
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Fichier médical privé R2 attaché (${rep.fileName || "PDF"})`,
          actionAr: `إرفاق ملف طبي خاص على R2 (${rep.fileName || "PDF"})`,
          target: rep.accessCode,
          severity: "sensitive",
        });
        break;
      }

      case "update_pharmacy": {
        syncDomain = "diagnostic_v";
        if (!perms.canPublishReports && session.role !== "superadmin") {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const item = snap.pharmacyStock.find(
          (p) => p.id === String(payload.id || "")
        );
        if (!item) {
          return NextResponse.json({ error: "not_found" }, { status: 404 });
        }
        const delta = Number(payload.delta || 0);
        item.quantity = Math.max(0, item.quantity + delta);
        item.status =
          item.quantity <= item.minThreshold * 0.6
            ? "critical"
            : item.quantity <= item.minThreshold
            ? "low"
            : "optimal";
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Ajustement stock pharmacie (${item.quantity} ${item.unit})`,
          actionAr: `تحديث مخزون الصيدلية (${item.quantity} ${item.unit})`,
          target: item.nameFr,
          severity: item.status === "critical" ? "critical" : "info",
        });
        break;
      }

      case "update_cms": {
        if (!perms.canEditCms && session.role !== "superadmin") {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const cur = snap.cmsSettings;
        const nextHero =
          payload.hero && typeof payload.hero === "object"
            ? { ...(cur.hero || {}), ...(payload.hero as Record<string, string>) }
            : cur.hero;
        const nextContact =
          payload.contact && typeof payload.contact === "object"
            ? {
                ...(cur.contact || {}),
                ...(payload.contact as Record<string, string>),
              }
            : cur.contact;
        const nextPma =
          payload.pmaSection && typeof payload.pmaSection === "object"
            ? {
                ...(cur.pmaSection || {}),
                ...(payload.pmaSection as Record<string, string>),
              }
            : cur.pmaSection;

        snap.cmsSettings = {
          ...cur,
          ...(typeof payload.announcementEnabled === "boolean"
            ? { announcementEnabled: payload.announcementEnabled }
            : {}),
          ...(typeof payload.announcementFr === "string"
            ? { announcementFr: payload.announcementFr.slice(0, 260) }
            : {}),
          ...(typeof payload.announcementAr === "string"
            ? { announcementAr: payload.announcementAr.slice(0, 260) }
            : {}),
          ...(typeof payload.hematologyNoteFr === "string"
            ? { hematologyNoteFr: payload.hematologyNoteFr.slice(0, 180) }
            : {}),
          ...(typeof payload.hematologyNoteAr === "string"
            ? { hematologyNoteAr: payload.hematologyNoteAr.slice(0, 180) }
            : {}),
          hero: nextHero,
          contact: nextContact,
          pmaSection: nextPma,
          ...(payload.galleryImageOverrides &&
          typeof payload.galleryImageOverrides === "object"
            ? {
                galleryImageOverrides:
                  payload.galleryImageOverrides as typeof cur.galleryImageOverrides,
              }
            : {}),
          ...(Array.isArray(payload.customGalleryPhotos)
            ? {
                customGalleryPhotos:
                  payload.customGalleryPhotos.slice(
                    0,
                    30
                  ) as typeof cur.customGalleryPhotos,
              }
            : {}),
          ...(payload.doctorOverrides &&
          typeof payload.doctorOverrides === "object"
            ? {
                doctorOverrides:
                  payload.doctorOverrides as typeof cur.doctorOverrides,
              }
            : {}),
          ...(Array.isArray(payload.customTestimonials)
            ? {
                customTestimonials:
                  payload.customTestimonials.slice(
                    0,
                    25
                  ) as typeof cur.customTestimonials,
              }
            : {}),
          ...(Array.isArray(payload.hiddenTestimonialIds)
            ? {
                hiddenTestimonialIds: payload.hiddenTestimonialIds
                  .filter((x): x is string => typeof x === "string")
                  .slice(0, 50),
              }
            : {}),
        };
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr:
            typeof payload.auditSummaryFr === "string"
              ? payload.auditSummaryFr
              : "Mise à jour du contenu & médias du site public LBF",
          actionAr:
            typeof payload.auditSummaryAr === "string"
              ? payload.auditSummaryAr
              : "تحديث محتوى وصور الموقع العام LBF",
          target: "CMS Site Public",
          severity: "sensitive",
        });
        break;
      }

      case "update_schedule_override": {
        if (!perms.canEditSchedule && session.role !== "superadmin") {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const slotId = String(payload.slotId || "").trim().slice(0, 64);
        if (!slotId) {
          return NextResponse.json({ error: "missing_slot_id" }, { status: 400 });
        }
        const currentOverrides = {
          ...(snap.cmsSettings.scheduleOverrides || {}),
        };
        if (payload.reset === true) {
          delete currentOverrides[slotId];
        } else {
          const prev = currentOverrides[slotId] || {};
          currentOverrides[slotId] = {
            ...prev,
            ...(typeof payload.hoursFr === "string"
              ? { hoursFr: payload.hoursFr.trim().slice(0, 80) }
              : {}),
            ...(typeof payload.hoursAr === "string"
              ? { hoursAr: payload.hoursAr.trim().slice(0, 80) }
              : {}),
            ...(typeof payload.active === "boolean"
              ? { active: payload.active }
              : {}),
            ...(typeof payload.noteFr === "string"
              ? { noteFr: payload.noteFr.trim().slice(0, 140) }
              : {}),
            ...(typeof payload.noteAr === "string"
              ? { noteAr: payload.noteAr.trim().slice(0, 140) }
              : {}),
          };
        }
        snap.cmsSettings = {
          ...snap.cmsSettings,
          scheduleOverrides: currentOverrides,
        };
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Mise à jour créneau planning public (${slotId})`,
          actionAr: `تحديث موعد في الجدول العام للاستشارات (${slotId})`,
          target: slotId,
          severity: "info",
        });
        break;
      }

      case "toggle_staff_active": {
        if (!perms.canManageUsers) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const member = snap.staffAccounts.find(
          (u) => u.id === String(payload.id || "")
        );
        if (!member || member.role === "superadmin") {
          return NextResponse.json({ error: "invalid_target" }, { status: 400 });
        }
        member.active = !member.active;
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `${member.active ? "Activation" : "Suspension"} du compte staff`,
          actionAr: `${member.active ? "تفعيل" : "تعليق"} حساب مستخدم`,
          target: member.email,
          severity: "critical",
        });
        break;
      }

      case "save_soap_note": {
        syncDomain = "appointments_v";
        if (!perms.canUseClinicalScribe) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const idOrRef = String(payload.id || payload.reference || "").trim();
        const target = snap.appointments.find(
          (a) =>
            a.id === idOrRef ||
            a.reference.toLowerCase() === idOrRef.toLowerCase()
        );
        if (!target) {
          return NextResponse.json({ error: "not_found" }, { status: 404 });
        }
        const soapNote: SoapClinicalNote = {
          id: `soap-${Date.now()}`,
          createdAt: new Date().toISOString(),
          authorName: session.nameFr,
          motif: String(payload.motif || "").trim().slice(0, 400),
          observations: String(payload.observations || "").trim().slice(0, 1200),
          plan: String(payload.plan || "").trim().slice(0, 1200),
          followUp: String(payload.followUp || "").trim().slice(0, 600),
        };
        target.soapNotes = [soapNote, ...(target.soapNotes || [])].slice(0, 20);
        target.clinicalNote = `${soapNote.motif} — ${soapNote.plan}`.slice(0, 260);
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Enregistrement compte-rendu clinique SOAP`,
          actionAr: `حفظ تقرير طبي منظم SOAP في ملف المريض`,
          target: `${target.reference} (${target.patientName})`,
          severity: "sensitive",
        });
        break;
      }

      case "toggle_pre_anesthesia": {
        syncDomain = "appointments_v";
        if (!perms.canUseClinicalScribe && !perms.canManageAppointments) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const idOrRef = String(payload.id || payload.reference || "").trim();
        const target = snap.appointments.find(
          (a) =>
            a.id === idOrRef ||
            a.reference.toLowerCase() === idOrRef.toLowerCase()
        );
        if (!target) {
          return NextResponse.json({ error: "not_found" }, { status: 404 });
        }
        if (typeof payload.preAnesthesiaCleared === "boolean") {
          target.preAnesthesiaCleared = payload.preAnesthesiaCleared;
        } else {
          target.preAnesthesiaCleared = !target.preAnesthesiaCleared;
        }
        if (typeof payload.allergies === "string") {
          target.allergies = payload.allergies.trim().slice(0, 300);
        }
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Accord pré-anesthésie ${target.preAnesthesiaCleared ? "validé" : "retiré"}`,
          actionAr: `${target.preAnesthesiaCleared ? "اعتماد" : "إلغاء"} موافقة التخدير المسبقة`,
          target: target.reference,
          severity: "sensitive",
        });
        break;
      }

      case "acknowledge_alert": {
        syncDomain = "alerts_v";
        const alertId = String(payload.id || "").trim();
        const alert = (snap.interFloorAlerts || []).find((al) => al.id === alertId);
        if (!alert) {
          return NextResponse.json({ error: "alert_not_found" }, { status: 404 });
        }
        alert.acknowledged = true;
        alert.acknowledgedBy = session.nameFr;
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Prise en charge alerte inter-étages (${alert.fromFloor} → ${alert.toFloor})`,
          actionAr: `استلام تنبيه بين الطوابق (${alert.fromFloor} ← ${alert.toFloor})`,
          target: alert.titleFr,
          severity: "info",
        });
        break;
      }

      case "create_interfloor_alert": {
        syncDomain = "alerts_v";
        const newAlert: InterFloorAlert = {
          id: `alrt-${Date.now()}`,
          timestamp: new Date().toISOString(),
          fromFloor: String(payload.fromFloor || session.nameFr || "RDC").slice(0, 60),
          toFloor: String(payload.toFloor || "Étage 1 (Blocs ALVO)").slice(0, 60),
          titleFr: String(payload.titleFr || payload.title || "Alerte clinique inter-étages").trim().slice(0, 140),
          titleAr: String(payload.titleAr || payload.title || "تنبيه طبي بين الطوابق").trim().slice(0, 140),
          detailFr: String(payload.detailFr || payload.detail || "").trim().slice(0, 400),
          detailAr: String(payload.detailAr || payload.detail || "").trim().slice(0, 400),
          severity:
            payload.severity === "urgent" || payload.severity === "vip"
              ? payload.severity
              : "clinical",
          acknowledged: false,
        };
        snap.interFloorAlerts = [newAlert, ...(snap.interFloorAlerts || [])].slice(0, 30);
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Envoi alerte inter-étages (${newAlert.fromFloor} → ${newAlert.toFloor})`,
          actionAr: `إرسال تنبيه بين الطوابق (${newAlert.fromFloor} ← ${newAlert.toFloor})`,
          target: newAlert.titleFr,
          severity: newAlert.severity === "urgent" ? "critical" : "info",
        });
        break;
      }

      case "verify_pma_witness": {
        syncDomain = "pma_v";
        if (!perms.canViewPmaConfidential) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const codeOrId = String(payload.code || payload.id || "").trim();
        const pmaCase = snap.pmaCases.find(
          (c) =>
            c.id === codeOrId ||
            c.code.toLowerCase() === codeOrId.toLowerCase()
        );
        if (!pmaCase) {
          return NextResponse.json({ error: "pma_not_found" }, { status: 404 });
        }
        pmaCase.witnessVerified = true;
        pmaCase.witnessVerifiedAt = new Date().toISOString();
        if (typeof payload.witnessSecondary === "string" && payload.witnessSecondary.trim()) {
          pmaCase.witnessSecondary = payload.witnessSecondary.trim().slice(0, 80);
        }
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Double-Witness électronique validé (${pmaCase.witnessPrimary} + ${pmaCase.witnessSecondary})`,
          actionAr: `اعتماد التحقق المزدوج الإلكتروني (${pmaCase.witnessPrimary} + ${pmaCase.witnessSecondary})`,
          target: pmaCase.code,
          severity: "critical",
        });
        break;
      }

      case "create_devis": {
        syncDomain = "devis_v";
        if (!perms.canCreateDevis && !perms.canViewFinancials) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const rawItems = Array.isArray(payload.items)
          ? (payload.items as QuoteLineItem[])
          : [];
        const cleanItems: QuoteLineItem[] = rawItems
          .filter(
            (i) =>
              i &&
              typeof i.labelFr === "string" &&
              i.labelFr.trim().length > 0 &&
              Number(i.amountDzd) > 0
          )
          .slice(0, 12)
          .map((i) => ({
            labelFr: i.labelFr.trim().slice(0, 160),
            labelAr: (i.labelAr || i.labelFr).trim().slice(0, 160),
            amountDzd: Math.round(Number(i.amountDzd)),
          }));
        if (cleanItems.length === 0) {
          return NextResponse.json({ error: "empty_items" }, { status: 400 });
        }
        const totalDzd = cleanItems.reduce((sum, i) => sum + i.amountDzd, 0);
        const ref = `DEV-LBF-${Math.floor(2610 + Math.random() * 7000)}`;
        const newDevis: HospitalQuoteDevis = {
          id: `dev-${Date.now()}`,
          reference: ref,
          patientName: String(payload.patientName || "Patient LBF").trim().slice(0, 100),
          patientPhone: String(payload.patientPhone || "").trim().slice(0, 40),
          poleFr: String(payload.poleFr || "Clinique LBF").trim().slice(0, 80),
          poleAr: String(payload.poleAr || "المستشفى الخاص LBF").trim().slice(0, 80),
          items: cleanItems,
          totalDzd,
          status: "sent",
          createdBy: session.nameFr,
          createdAt: new Date().toISOString(),
        };
        snap.quotesDevis = [newDevis, ...(snap.quotesDevis || [])].slice(0, 50);
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Création Devis Officiel ${ref} (${totalDzd.toLocaleString("fr-FR")} DZD)`,
          actionAr: `إصدار عرض سعر رسمي ${ref} (${totalDzd.toLocaleString("fr-FR")} دج)`,
          target: `${ref} — ${newDevis.patientName}`,
          severity: "sensitive",
        });
        break;
      }

      case "update_devis_status": {
        syncDomain = "devis_v";
        if (!perms.canCreateDevis && !perms.canViewFinancials) {
          return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }
        const devId = String(payload.id || payload.reference || "").trim();
        const target = (snap.quotesDevis || []).find(
          (d) => d.id === devId || d.reference === devId
        );
        if (!target) {
          return NextResponse.json({ error: "devis_not_found" }, { status: 404 });
        }
        const nextStatus = payload.status;
        if (
          nextStatus === "draft" ||
          nextStatus === "sent" ||
          nextStatus === "approved"
        ) {
          target.status = nextStatus;
        }
        appendAudit(snap, {
          actorName: session.nameFr,
          actorRole: session.role,
          actionFr: `Mise à jour statut Devis ${target.reference} → ${target.status}`,
          actionAr: `تحديث حالة عرض السعر ${target.reference} ← ${target.status}`,
          target: target.reference,
          severity: "info",
        });
        break;
      }

      default:
        return NextResponse.json({ error: "unknown_action" }, { status: 400 });
    }

    await saveHospitalSnapshot(snap, syncDomain);
    const pulse = await getSyncPulse();
    const scoped = scopeSnapshotForRole(
      snap,
      session.role,
      session.doctorProfileId,
      session.specialtyId
    );
    return NextResponse.json({
      ok: true,
      syncVersion: pulse.v,
      snapshot: scoped,
    });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
