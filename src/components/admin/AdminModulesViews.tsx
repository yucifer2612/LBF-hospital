"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  BedDouble,
  Microscope,
  FlaskConical,
  ScanLine,
  ShieldCheck,
  Search,
  Plus,
  Download,
  AudioLines,
  Sparkles,
  Pill,
  Globe,
  Lock,
  ArrowUpRight,
  Save,
  UserCheck,
  Star,
  BellRing,
  ClipboardCheck,
  Snowflake,
  Stethoscope,
  Timer,
  ChevronRight,
  Upload,
  FileDown,
  HardDrive,
  Database,
  KeyRound,
  Loader2,
  QrCode,
  Pencil,
  PauseCircle,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import { printLabQrTicket } from "@/lib/labQrTicket";
import { useLanguage } from "@/context/LanguageContext";
import {
  DAYS_OF_WEEK,
  MEDICAL_TEAM,
  SPECIALTIES,
  WEEKLY_SCHEDULE,
  type DayKey,
  type SpecialtyId,
} from "@/data/hospitalData";
import {
  ROLE_DEFINITIONS,
  type AdminModuleId,
  type AppointmentStatus,
  type HospitalHealthMetrics,
  type HospitalOperationalSnapshot,
  type PmaStage,
  type RoomStatus,
  type StaffAccount,
} from "@/lib/adminTypes";
import { SafeImage } from "@/components/SafeImage";

export interface ModuleCommonProps {
  snapshot: HospitalOperationalSnapshot;
  staff: StaffAccount;
  tursoConnected: boolean;
  r2Connected?: boolean;
  onMutate: (
    action: string,
    payload: Record<string, unknown>,
    toastMsg?: string
  ) => Promise<void>;
  onNavigateModule: (mod: AdminModuleId) => void;
  onOpenAi: (tab: "chat" | "voice") => void;
  onOpenPatient360?: (appointmentId: string) => void;
  onOpenPmaVault?: (caseId: string) => void;
}

const STATUS_BADGE: Record<
  AppointmentStatus,
  { fr: string; ar: string; cls: string }
> = {
  pending: {
    fr: "En attente",
    ar: "بانتظار التأكيد",
    cls: "bg-wood/15 text-wood-dark",
  },
  confirmed: {
    fr: "Confirmé",
    ar: "مؤكّد",
    cls: "bg-mineral-tint text-mineral",
  },
  checked_in: {
    fr: "Présent",
    ar: "حاضر",
    cls: "bg-anthracite text-ivory",
  },
  completed: {
    fr: "Terminé",
    ar: "مكتمل",
    cls: "bg-stone text-taupe-dark",
  },
  cancelled: {
    fr: "Annulé",
    ar: "ملغى",
    cls: "bg-red-50 text-emergency",
  },
};

const ROOM_STATUS_META: Record<
  RoomStatus,
  { fr: string; ar: string; cls: string; dot: string }
> = {
  available: {
    fr: "Libre",
    ar: "شاغرة",
    cls: "bg-mineral-tint text-mineral",
    dot: "bg-mineral",
  },
  occupied: {
    fr: "Occupée",
    ar: "مشغولة",
    cls: "bg-anthracite text-ivory",
    dot: "bg-anthracite",
  },
  preparing: {
    fr: "Préparation",
    ar: "قيد التجهيز",
    cls: "bg-wood/15 text-wood-dark",
    dot: "bg-wood",
  },
  reserved: {
    fr: "Réservée",
    ar: "محجوزة",
    cls: "bg-ivory-warm text-anthracite",
    dot: "bg-taupe",
  },
};

/* ============================================================================
 * 1. SERENE EXECUTIVE OVERVIEW (APPLE / SWISS QUIET LUXURY)
 * ========================================================================== */
export function OverviewModule({
  snapshot,
  staff,
  onMutate,
  onNavigateModule,
  onOpenAi,
  onOpenPatient360,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const perms = ROLE_DEFINITIONS[staff.role];

  const [focusTab, setFocusTab] = useState<"alerts" | "queue">("alerts");
  const [composerOpen, setComposerOpen] = useState(false);
  const [alertToFloor, setAlertToFloor] = useState("Étage 1 (Blocs ALVO)");
  const [alertSeverity, setAlertSeverity] = useState<
    "urgent" | "clinical" | "vip"
  >("clinical");
  const [alertTitle, setAlertTitle] = useState("");

  const activeAlerts = (snapshot.interFloorAlerts || []).filter(
    (al) => !al.acknowledged
  );
  const pendingApts = snapshot.appointments.filter(
    (a) => a.status === "pending"
  );
  const vipSuites = snapshot.rooms.filter((r) => r.tier === "vip_suite");
  const freeVip = vipSuites.filter((r) => r.status === "available");
  const occupiedRooms = snapshot.rooms.filter((r) => r.status === "occupied");
  const pendingReports = snapshot.diagnosticReports.filter(
    (r) => r.status !== "published"
  );
  const criticalPharmacy = snapshot.pharmacyStock.filter(
    (p) => p.status === "critical"
  );

  const handleDispatchAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim()) return;
    await onMutate(
      "create_interfloor_alert",
      {
        fromFloor: isAr ? staff.floorAr : staff.floorFr,
        toFloor: alertToFloor,
        titleFr: alertTitle.trim(),
        titleAr: alertTitle.trim(),
        severity: alertSeverity,
      },
      isAr ? "تم إرسال التنبيه" : "Alerte diffusée"
    );
    setAlertTitle("");
    setComposerOpen(false);
    setFocusTab("alerts");
  };

  const floors: {
    code: string;
    nameFr: string;
    nameAr: string;
    metricFr: string;
    metricAr: string;
    target: AdminModuleId;
  }[] = [
    {
      code: "5",
      nameFr: "Résidence Médicale",
      nameAr: "إقامة الطاقم الطبي",
      metricFr: "Garde 24/7",
      metricAr: "مداومة 24/7",
      target: "schedule",
    },
    {
      code: "4",
      nameFr: "Suites VIP & Direction",
      nameAr: "الأجنحة VIP والإدارة",
      metricFr: `${freeVip.length}/${vipSuites.length} libres`,
      metricAr: `${freeVip.length}/${vipSuites.length} شاغرة`,
      target: "beds",
    },
    {
      code: "3",
      nameFr: "Hospitalisation Hillrom",
      nameAr: "الاستشفاء Hillrom",
      metricFr: `${snapshot.rooms.filter((r) => r.floor === 3 && r.status === "available").length} libre(s)`,
      metricAr: `${snapshot.rooms.filter((r) => r.floor === 3 && r.status === "available").length} شاغرة`,
      target: "beds",
    },
    {
      code: "2",
      nameFr: "Centre PMA & Maternité",
      nameAr: "مركز PMA والولادة",
      metricFr: perms.canViewPmaConfidential
        ? `${snapshot.pmaCases.length} dossiers`
        : "Confidentiel",
      metricAr: perms.canViewPmaConfidential
        ? `${snapshot.pmaCases.length} ملفات`
        : "سري",
      target: perms.canViewPmaConfidential ? "pma" : "beds",
    },
    {
      code: "1",
      nameFr: "Blocs Opératoires ALVO",
      nameAr: "قاعات العمليات ALVO",
      metricFr: `${snapshot.orSchedule.length} interventions`,
      metricAr: `${snapshot.orSchedule.length} عمليات`,
      target: "beds",
    },
    {
      code: "0",
      nameFr: "Urgences & Accueil",
      nameAr: "الاستعجالات والاستقبال",
      metricFr: `${pendingApts.length} en attente`,
      metricAr: `${pendingApts.length} بانتظار التأكيد`,
      target: "appointments",
    },
    {
      code: "-1",
      nameFr: "Scanner Siemens & Labo",
      nameAr: "السكانير والمخبر",
      metricFr: `${pendingReports.length} à publier`,
      metricAr: `${pendingReports.length} للنشر`,
      target: "diagnostic",
    },
  ];

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Part 1: Calm Architectural Welcome Strip */}
      <div className="min-w-0 overflow-hidden rounded-3xl bg-white border border-taupe/18 p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-[0_6px_28px_rgba(27,31,38,0.03)]">
        <div className="space-y-1 min-w-0">
          <p className="text-[11px] uppercase tracking-[0.18em] text-mineral font-semibold">
            {isAr
              ? ROLE_DEFINITIONS[staff.role].labelAr
              : ROLE_DEFINITIONS[staff.role].labelFr}
          </p>
          <h2 className="editorial-serif text-2xl sm:text-3xl text-anthracite leading-tight">
            {isAr ? `مرحباً، ${staff.nameAr}` : `Bonjour, ${staff.nameFr}`}
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            {isAr
              ? `${pendingApts.length} مواعيد بانتظار التأكيد • ${freeVip.length} أجنحة VIP شاغرة • ${activeAlerts.length} تنبيهات نشطة`
              : `${pendingApts.length} RDV en attente • ${freeVip.length} Suites VIP libres • ${activeAlerts.length} alerte(s) active(s)`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAi("voice")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <AudioLines className="w-4 h-4" strokeWidth={1.6} />
            <span>{isAr ? "ملخص صوتي" : "Briefing Vocal"}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAi("chat")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-anthracite hover:bg-wood text-ivory text-xs font-medium transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-champagne" strokeWidth={1.6} />
            <span>{isAr ? "المساعد الذكي" : "LBF AI"}</span>
          </button>
        </div>
      </div>

      {/* Part 2: 4 Clean Airy KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
        {[
          {
            label: isAr ? "المواعيد اليوم" : "Rendez-vous",
            value: String(snapshot.appointments.length),
            sub:
              pendingApts.length > 0
                ? isAr
                  ? `${pendingApts.length} بانتظار التأكيد`
                  : `${pendingApts.length} en attente`
                : isAr
                ? "الكل مؤكّد"
                : "Tout confirmé",
            icon: <Calendar className="w-4 h-4 text-mineral" strokeWidth={1.5} />,
            target: "appointments" as AdminModuleId,
          },
          {
            label: isAr ? "إشغال الغرف" : "Occupation",
            value: `${Math.round(
              (occupiedRooms.length / Math.max(1, snapshot.rooms.length)) * 100
            )}%`,
            sub: `${freeVip.length}/${vipSuites.length} ${
              isAr ? "VIP شاغرة" : "VIP libres"
            }`,
            icon: <BedDouble className="w-4 h-4 text-wood-dark" strokeWidth={1.5} />,
            target: "beds" as AdminModuleId,
          },
          {
            label: perms.canViewPmaConfidential
              ? isAr
                ? "ملفات PMA"
                : "Centre PMA"
              : isAr
              ? "العمليات ALVO"
              : "Blocs ALVO",
            value: String(
              perms.canViewPmaConfidential
                ? snapshot.pmaCases.length
                : snapshot.orSchedule.length
            ),
            sub: isAr ? "الطابق 2 • سري" : "Étage 2 • Actif",
            icon: <Microscope className="w-4 h-4 text-anthracite" strokeWidth={1.5} />,
            target: (perms.canViewPmaConfidential
              ? "pma"
              : "beds") as AdminModuleId,
          },
          {
            label: isAr ? "المخبر والأشعة" : "Labo & Scanner",
            value: `${
              snapshot.diagnosticReports.filter((r) => r.status === "published")
                .length
            }/${snapshot.diagnosticReports.length}`,
            sub: isAr
              ? `${pendingReports.length} للنشر`
              : `${pendingReports.length} à publier`,
            icon: <ScanLine className="w-4 h-4 text-mineral" strokeWidth={1.5} />,
            target: "diagnostic" as AdminModuleId,
          },
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onNavigateModule(kpi.target)}
            className="min-w-0 overflow-hidden text-start p-4 sm:p-5 rounded-2xl bg-white border border-taupe/18 hover:border-wood/45 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-ink-muted">
                {kpi.label}
              </span>
              {kpi.icon}
            </div>
            <p className="mt-2.5 editorial-serif text-3xl sm:text-4xl text-anthracite leading-none">
              {kpi.value}
            </p>
            <p className="mt-2 text-[11px] text-taupe-dark truncate">
              {kpi.sub}
            </p>
          </button>
        ))}
      </div>

      {/* Part 3: Clean 2-Column Workspace (Priority Actions + 7 Floors) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full min-w-0">
        {/* Left: Unified Priority Action Feed */}
        <div className="lg:col-span-7 min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-full bg-ivory border border-taupe/15">
              <button
                type="button"
                onClick={() => setFocusTab("alerts")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  focusTab === "alerts"
                    ? "bg-anthracite text-ivory"
                    : "text-ink-muted hover:text-anthracite"
                }`}
              >
                {isAr ? "تنبيهات الطوابق" : "Alertes"}{" "}
                {activeAlerts.length > 0 && `(${activeAlerts.length})`}
              </button>
              <button
                type="button"
                onClick={() => setFocusTab("queue")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  focusTab === "queue"
                    ? "bg-anthracite text-ivory"
                    : "text-ink-muted hover:text-anthracite"
                }`}
              >
                {isAr ? "المواعيد القادمة" : "Prochains RDV"}
              </button>
            </div>

            {focusTab === "alerts" ? (
              <button
                type="button"
                onClick={() => setComposerOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-mineral hover:text-wood-dark cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? "إرسال تنبيه" : "Nouvelle alerte"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateModule("appointments")}
                className="text-xs font-medium text-mineral hover:text-wood-dark cursor-pointer"
              >
                {isAr ? "عرض الكل" : "Tout voir"}
              </button>
            )}
          </div>

          {composerOpen && focusTab === "alerts" && (
            <form
              onSubmit={handleDispatchAlert}
              className="p-3.5 rounded-2xl bg-ivory border border-taupe/20 space-y-2.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={alertToFloor}
                  onChange={(e) => setAlertToFloor(e.target.value)}
                  className="rounded-xl bg-white border border-taupe/20 px-3 py-2 text-xs text-anthracite outline-none"
                >
                  <option value="Étage 1 (Blocs ALVO)">Étage 1 — Blocs ALVO</option>
                  <option value="Étage 2 (Centre PMA)">Étage 2 — Centre PMA</option>
                  <option value="Étage 4 (Suites VIP)">Étage 4 — Suites VIP</option>
                  <option value="Niveau -1 (Labo & Siemens)">Niveau -1 — Labo & Scanner</option>
                  <option value="RDC (Urgences)">RDC — Urgences</option>
                </select>
                <select
                  value={alertSeverity}
                  onChange={(e) =>
                    setAlertSeverity(
                      e.target.value as "urgent" | "clinical" | "vip"
                    )
                  }
                  className="rounded-xl bg-white border border-taupe/20 px-3 py-2 text-xs text-anthracite outline-none"
                >
                  <option value="urgent">{isAr ? "مستعجل" : "Urgent"}</option>
                  <option value="clinical">{isAr ? "طبي" : "Clinique"}</option>
                  <option value="vip">{isAr ? "ضيافة VIP" : "VIP"}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  required
                  type="text"
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  placeholder={
                    isAr
                      ? "اكتب رسالة التنبيه باختصار..."
                      : "Message court pour l'équipe..."
                  }
                  className="flex-1 min-w-0 rounded-xl bg-white border border-taupe/20 px-3 py-2 text-xs outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-anthracite hover:bg-mineral px-4 py-2 text-xs font-medium text-ivory cursor-pointer"
                >
                  {isAr ? "إرسال" : "Envoyer"}
                </button>
              </div>
            </form>
          )}

          {focusTab === "alerts" ? (
            activeAlerts.length === 0 ? (
              <div className="py-10 text-center space-y-1.5">
                <CheckCircle2 className="w-6 h-6 text-mineral mx-auto" />
                <p className="text-sm font-medium text-anthracite">
                  {isAr ? "كل شيء مستقر حالياً" : "Tout est sous contrôle"}
                </p>
                <p className="text-xs text-ink-muted">
                  {isAr
                    ? "لا توجد تنبيهات معلّقة بين الطوابق."
                    : "Aucune alerte inter-étages en attente."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-taupe/12">
                {activeAlerts.map((al) => (
                  <div
                    key={al.id}
                    className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            al.severity === "urgent"
                              ? "bg-emergency"
                              : al.severity === "vip"
                              ? "bg-wood"
                              : "bg-mineral"
                          }`}
                        />
                        <span className="text-[11px] font-medium text-ink-muted">
                          {al.fromFloor} → {al.toFloor}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-anthracite leading-snug">
                        {isAr ? al.titleAr : al.titleFr}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onMutate(
                          "acknowledge_alert",
                          { id: al.id },
                          isAr ? "تم الاستلام" : "Pris en charge"
                        )
                      }
                      className="self-start sm:self-center shrink-0 rounded-full bg-ivory hover:bg-anthracite hover:text-ivory border border-taupe/22 px-3.5 py-1.5 text-xs font-medium text-anthracite transition-colors cursor-pointer"
                    >
                      {isAr ? "استلام ✓" : "Traiter ✓"}
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="divide-y divide-taupe/12">
              {snapshot.appointments.slice(0, 5).map((apt) => (
                <button
                  key={apt.id}
                  type="button"
                  onClick={() => onOpenPatient360?.(apt.id)}
                  className="w-full py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-start hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {apt.isUrgent && (
                        <span className="w-2 h-2 rounded-full bg-emergency shrink-0" />
                      )}
                      <p className="text-sm font-medium text-anthracite truncate">
                        {apt.patientName}
                      </p>
                    </div>
                    <p className="text-xs text-ink-muted truncate mt-0.5">
                      {isAr ? apt.specialtyAr : apt.specialtyFr} •{" "}
                      {apt.preferredDay}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium ${STATUS_BADGE[apt.status].cls}`}
                    >
                      {isAr
                        ? STATUS_BADGE[apt.status].ar
                        : STATUS_BADGE[apt.status].fr}
                    </span>
                    <ChevronRight className="w-4 h-4 text-taupe rtl:rotate-180" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {criticalPharmacy.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateModule("diagnostic")}
              className="w-full mt-2 flex items-center justify-between gap-2 rounded-xl bg-ivory-warm px-3.5 py-2.5 text-xs text-anthracite hover:bg-stone transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <BellRing className="w-3.5 h-3.5 text-emergency shrink-0" />
                <span className="truncate">
                  {isAr
                    ? `تنبيه مخزون الصيدلية: ${criticalPharmacy[0].nameAr}`
                    : `Stock critique : ${criticalPharmacy[0].nameFr}`}
                </span>
              </span>
              <span className="shrink-0 font-semibold text-emergency">
                {criticalPharmacy[0].quantity} {criticalPharmacy[0].unit}
              </span>
            </button>
          )}
        </div>

        {/* Right: Clean 7-Floor Architectural Stack */}
        <div className="lg:col-span-5 min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="editorial-serif text-xl text-anthracite">
              {isAr ? "الطوابق السبعة" : "Les 7 Niveaux"}
            </h3>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-mineral">
              <span className="w-1.5 h-1.5 rounded-full bg-mineral animate-pulse" />
              <span>{isAr ? "مباشر" : "En direct"}</span>
            </span>
          </div>

          <div className="divide-y divide-taupe/12">
            {floors.map((fl) => (
              <button
                key={fl.code}
                type="button"
                onClick={() => onNavigateModule(fl.target)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-start group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-ivory group-hover:bg-anthracite group-hover:text-champagne text-anthracite text-xs font-semibold flex items-center justify-center shrink-0 transition-colors">
                    {fl.code}
                  </span>
                  <span className="text-xs sm:text-[13px] font-medium text-anthracite truncate">
                    {isAr ? fl.nameAr : fl.nameFr}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] text-ink-muted">
                    {isAr ? fl.metricAr : fl.metricFr}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-taupe group-hover:text-anthracite rtl:-scale-x-100" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. APPOINTMENTS — CLEAN, SCANNABLE, MAX 2 ACTIONS PER ROW
 * ========================================================================== */
export function AppointmentsModule({
  snapshot,
  staff,
  onMutate,
  onOpenPatient360,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const perms = ROLE_DEFINITIONS[staff.role];

  const [filter, setFilter] = useState<"all" | AppointmentStatus | "urgent">(
    "all"
  );
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [newSpec, setNewSpec] = useState<SpecialtyId>(
    staff.specialtyId || "gynecologie"
  );
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newDay, setNewDay] = useState("Jeudi");
  const [newUrgent, setNewUrgent] = useState(false);

  const filtered = useMemo(() => {
    return snapshot.appointments.filter((a) => {
      if (filter === "urgent" && !a.isUrgent) return false;
      if (filter !== "all" && filter !== "urgent" && a.status !== filter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.patientName.toLowerCase().includes(q) ||
          a.reference.toLowerCase().includes(q) ||
          a.specialtyFr.toLowerCase().includes(q) ||
          a.specialtyAr.includes(search.trim()) ||
          a.patientPhone.includes(q) ||
          (a.doctorName || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [snapshot.appointments, filter, search]);

  const handleExportCsv = () => {
    const header =
      "Reference,Patient,Telephone,Service,Medecin,Jour,Statut,Urgent\n";
    const rows = filtered
      .map(
        (a) =>
          `"${a.reference}","${a.patientName}","${a.patientPhone}","${a.specialtyFr}","${a.doctorName || ""}","${a.preferredDay}","${a.status}","${a.isUrgent ? "OUI" : "NON"}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LBF-RDV-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    await onMutate(
      "create_appointment",
      {
        specialtyId: newSpec,
        patientName: newName.trim(),
        patientPhone: newPhone.trim(),
        preferredDay: newDay,
        isUrgent: newUrgent,
        status: "confirmed",
      },
      isAr ? "تمت إضافة الموعد" : "Rendez-vous ajouté"
    );
    setNewName("");
    setNewPhone("");
    setNewUrgent(false);
    setCreating(false);
  };

  return (
    <div className="space-y-5 w-full min-w-0">
      {/* Minimal Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-taupe absolute start-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isAr ? "ابحث عن مريض أو رقم حجز..." : "Rechercher un patient..."
            }
            className="w-full ps-10 pe-4 py-2.5 rounded-full bg-white border border-taupe/22 text-xs sm:text-sm text-anthracite focus:border-wood outline-none"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            aria-label="Export CSV"
            title="Export CSV"
            className="w-10 h-10 rounded-full bg-white hover:bg-ivory-warm border border-taupe/22 text-anthracite flex items-center justify-center cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          {perms.canManageAppointments && (
            <button
              type="button"
              onClick={() => setCreating((v) => !v)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-semibold cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? "موعد جديد" : "Nouveau RDV"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible New Appointment Form */}
      {creating && (
        <form
          onSubmit={handleCreate}
          className="p-5 rounded-2xl bg-white border border-taupe/22 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <select
            value={newSpec}
            onChange={(e) => setNewSpec(e.target.value as SpecialtyId)}
            className="rounded-xl bg-ivory border border-taupe/22 px-3 py-2.5 text-xs text-anthracite outline-none"
          >
            {Object.values(SPECIALTIES).map((s) => (
              <option key={s.id} value={s.id}>
                {isAr ? s.name.ar : s.name.fr}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={isAr ? "اسم المريض" : "Nom du patient"}
            className="rounded-xl bg-ivory border border-taupe/22 px-3 py-2.5 text-xs outline-none"
          />
          <input
            type="tel"
            dir="ltr"
            required
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="0550 00 00 00"
            className="rounded-xl bg-ivory border border-taupe/22 px-3 py-2.5 text-xs outline-none"
          />
          <input
            type="text"
            value={newDay}
            onChange={(e) => setNewDay(e.target.value)}
            placeholder={isAr ? "اليوم" : "Jour"}
            className="rounded-xl bg-ivory border border-taupe/22 px-3 py-2.5 text-xs outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setNewUrgent((u) => !u)}
              className={`px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer ${
                newUrgent
                  ? "bg-emergency text-white border-emergency"
                  : "bg-ivory text-ink-muted border-taupe/22"
              }`}
            >
              {isAr ? "مستعجل" : "Urgent"}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-mineral text-white text-xs font-semibold cursor-pointer"
            >
              {isAr ? "حفظ" : "Créer"}
            </button>
          </div>
        </form>
      )}

      {/* Clean Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: "all", fr: "Tous", ar: "الكل" },
            { id: "pending", fr: "En attente", ar: "بانتظار التأكيد" },
            { id: "confirmed", fr: "Confirmés", ar: "مؤكّدة" },
            { id: "checked_in", fr: "Présents", ar: "حاضرون" },
            { id: "urgent", fr: "Urgents", ar: "مستعجلة" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filter === tab.id
                ? "bg-anthracite text-ivory"
                : "bg-white text-ink-muted hover:text-anthracite border border-taupe/18"
            }`}
          >
            {isAr ? tab.ar : tab.fr}
          </button>
        ))}
      </div>

      {/* Serene Scannable Appointment List */}
      <div className="rounded-2xl bg-white border border-taupe/18 divide-y divide-taupe/12 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-muted">
            {isAr ? "لا توجد مواعيد في هذا القسم." : "Aucun rendez-vous ici."}
          </div>
        ) : (
          filtered.map((apt) => (
            <div
              key={apt.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-ivory/45 transition-colors"
            >
              {/* Left: Clean 2-Line Patient Info */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {apt.isUrgent && (
                    <span
                      className="w-2 h-2 rounded-full bg-emergency animate-pulse shrink-0"
                      title={isAr ? "مستعجل" : "Urgent"}
                    />
                  )}
                  <h4 className="text-sm sm:text-[15px] font-semibold text-anthracite">
                    {apt.patientName}
                  </h4>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium ${STATUS_BADGE[apt.status].cls}`}
                  >
                    {isAr
                      ? STATUS_BADGE[apt.status].ar
                      : STATUS_BADGE[apt.status].fr}
                  </span>
                  {apt.preAnesthesiaCleared && (
                    <span
                      className="inline-flex items-center gap-1 text-[10.5px] text-mineral font-medium"
                      title={isAr ? "موافقة التخدير معتمدة" : "Pré-Anesthésie validée"}
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <p className="text-xs text-ink-muted leading-relaxed">
                  <span className="text-anthracite font-medium">
                    {isAr ? apt.specialtyAr : apt.specialtyFr}
                  </span>
                  {apt.doctorName ? ` • ${apt.doctorName}` : ""} •{" "}
                  {apt.preferredDay}
                  {apt.specificTime ? ` (${apt.specificTime})` : ""}
                </p>
              </div>

              {/* Right: Max 2 Clear Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {perms.canManageAppointments && apt.status === "pending" && (
                  <button
                    type="button"
                    onClick={() =>
                      onMutate(
                        "update_appointment",
                        { id: apt.id, status: "confirmed" },
                        isAr ? "تم التأكيد" : "Confirmé"
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-medium cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isAr ? "تأكيد" : "Confirmer"}</span>
                  </button>
                )}

                {perms.canManageAppointments && apt.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() =>
                      onMutate(
                        "update_appointment",
                        { id: apt.id, status: "checked_in" },
                        isAr ? "تم تسجيل الحضور" : "Check-in validé"
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-medium cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{isAr ? "حضور" : "Check-in"}</span>
                  </button>
                )}

                {perms.canManageAppointments && apt.status === "checked_in" && (
                  <button
                    type="button"
                    onClick={() =>
                      onMutate(
                        "update_appointment",
                        { id: apt.id, status: "completed" },
                        isAr ? "تم الإنهاء" : "Terminé"
                      )
                    }
                    className="px-3.5 py-2 rounded-full bg-wood hover:bg-wood-dark text-white text-xs font-medium cursor-pointer"
                  >
                    {isAr ? "إنهاء" : "Terminer"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenPatient360?.(apt.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/22 text-anthracite text-xs font-medium cursor-pointer transition-colors"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-mineral" />
                  <span>{isAr ? "الملف" : "Dossier"}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. SCHEDULE & MEDICAL TEAM — CLEAN 2-TAB SWITCH
 * ========================================================================== */
export function ScheduleModule({ snapshot, staff, onMutate }: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const canEdit =
    ROLE_DEFINITIONS[staff.role].canEditSchedule || staff.role === "superadmin";
  const [tab, setTab] = useState<"planning" | "team">("planning");
  const [activeDay, setActiveDay] = useState<DayKey>("jeudi");
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [draftHoursFr, setDraftHoursFr] = useState("");
  const [draftHoursAr, setDraftHoursAr] = useState("");
  const [savingSlot, setSavingSlot] = useState(false);

  const overrides = snapshot.cmsSettings.scheduleOverrides || {};

  const slots = useMemo(
    () => WEEKLY_SCHEDULE.filter((s) => s.day === activeDay),
    [activeDay]
  );

  const startEdit = (slot: (typeof WEEKLY_SCHEDULE)[number]) => {
    const ov = overrides[slot.id];
    setEditingSlotId(slot.id);
    setDraftHoursFr(ov?.hoursFr || slot.hours.fr);
    setDraftHoursAr(ov?.hoursAr || slot.hours.ar);
  };

  const handleSaveSlot = async (slotId: string) => {
    setSavingSlot(true);
    try {
      await onMutate(
        "update_schedule_override",
        {
          slotId,
          hoursFr: draftHoursFr.trim(),
          hoursAr: draftHoursAr.trim(),
        },
        isAr
          ? "تم تحديث الجدول العام ومساعد LBF Care"
          : "Planning public & LBF Care mis à jour"
      );
      setEditingSlotId(null);
    } finally {
      setSavingSlot(false);
    }
  };

  const handleToggleSlotActive = async (slotId: string, currentlyActive: boolean) => {
    await onMutate(
      "update_schedule_override",
      { slotId, active: !currentlyActive },
      currentlyActive
        ? isAr
          ? "تم تعليق الموعد مؤقتاً على الموقع"
          : "Créneau suspendu temporairement sur le site"
        : isAr
        ? "تم إعادة تفعيل الموعد على الموقع"
        : "Créneau réactivé sur le site"
    );
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-full bg-white border border-taupe/20">
          <button
            type="button"
            onClick={() => setTab("planning")}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === "planning"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "الجدول الأسبوعي" : "Planning Semaine"}
          </button>
          <button
            type="button"
            onClick={() => setTab("team")}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === "team"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "الطاقم الطبي" : "Corps Médical"} ({MEDICAL_TEAM.length})
          </button>
        </div>

        {tab === "planning" && canEdit && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-mineral bg-mineral-tint px-3 py-1.5 rounded-full">
            <Globe className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? "التعديلات تتزامن مباشرة مع الموقع و LBF Care"
                : "Synchronisé en direct avec le site & LBF Care"}
            </span>
          </span>
        )}
      </div>

      {tab === "planning" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {DAYS_OF_WEEK.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => {
                  setActiveDay(d.key);
                  setEditingSlotId(null);
                }}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  activeDay === d.key
                    ? "bg-anthracite text-ivory"
                    : "bg-white text-anthracite border border-taupe/18 hover:border-wood"
                }`}
              >
                {isAr ? d.label.ar : d.label.fr}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {slots.map((slot) => {
              const ov = overrides[slot.id];
              const isPaused = ov?.active === false;
              const isModified = Boolean(ov && (ov.hoursFr || ov.hoursAr || ov.active === false));
              const displayHours = isAr
                ? ov?.hoursAr || slot.hours.ar
                : ov?.hoursFr || slot.hours.fr;
              const isEditing = editingSlotId === slot.id;

              return (
                <div
                  key={slot.id}
                  className={`min-w-0 overflow-hidden p-4 sm:p-5 rounded-2xl border space-y-2.5 transition-colors ${
                    isPaused
                      ? "bg-ivory-warm/70 border-taupe/25 opacity-75"
                      : isModified
                      ? "bg-white border-mineral/35 shadow-[0_6px_20px_rgba(46,90,88,0.06)]"
                      : "bg-white border-taupe/18"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-anthracite leading-snug">
                      {isAr ? slot.serviceTitle.ar : slot.serviceTitle.fr}
                    </p>
                    {isPaused ? (
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-wood/15 text-wood-dark">
                        {isAr ? "معلّق" : "Suspendu"}
                      </span>
                    ) : isModified ? (
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-mineral-tint text-mineral">
                        {isAr ? "محدّث" : "Modifié"}
                      </span>
                    ) : null}
                  </div>

                  {isEditing ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={draftHoursFr}
                        onChange={(e) => setDraftHoursFr(e.target.value)}
                        placeholder="Horaires FR (ex: 09h00 – 15h30)"
                        className="w-full rounded-xl bg-ivory border border-taupe/25 px-3 py-1.5 text-xs text-anthracite outline-none focus:border-mineral"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={draftHoursAr}
                        onChange={(e) => setDraftHoursAr(e.target.value)}
                        placeholder="التوقيت بالعربية (مثال: 09:00 – 15:30)"
                        className="w-full rounded-xl bg-ivory border border-taupe/25 px-3 py-1.5 text-xs text-anthracite outline-none focus:border-mineral"
                      />
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={savingSlot}
                          onClick={() => handleSaveSlot(slot.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{isAr ? "حفظ" : "Enregistrer"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSlotId(null)}
                          className="px-3 py-1.5 rounded-full bg-ivory border border-taupe/22 text-xs text-ink-muted hover:text-anthracite cursor-pointer"
                        >
                          {isAr ? "إلغاء" : "Annuler"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-mineral font-medium flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{displayHours}</span>
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {isAr ? slot.location.ar : slot.location.fr}
                      </p>

                      {canEdit && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-taupe/12">
                          <button
                            type="button"
                            onClick={() => startEdit(slot)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/20 text-[11px] font-medium text-anthracite cursor-pointer"
                          >
                            <Pencil className="w-3 h-3 text-mineral" />
                            <span>{isAr ? "تعديل التوقيت" : "Horaires"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSlotActive(slot.id, !isPaused)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/20 text-[11px] font-medium text-anthracite cursor-pointer"
                          >
                            {isPaused ? (
                              <>
                                <PlayCircle className="w-3 h-3 text-mineral" />
                                <span>{isAr ? "إعادة تفعيل" : "Réactiver"}</span>
                              </>
                            ) : (
                              <>
                                <PauseCircle className="w-3 h-3 text-wood-dark" />
                                <span>{isAr ? "تعليق مؤقت" : "Suspendre"}</span>
                              </>
                            )}
                          </button>
                          {isModified && (
                            <button
                              type="button"
                              title={isAr ? "استعادة الافتراضي" : "Réinitialiser"}
                              onClick={() =>
                                onMutate(
                                  "update_schedule_override",
                                  { slotId: slot.id, reset: true },
                                  isAr ? "تمت استعادة التوقيت الأصلي" : "Horaire par défaut restauré"
                                )
                              }
                              className="p-1.5 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/20 text-taupe-dark hover:text-anthracite cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {MEDICAL_TEAM.map((doc) => {
            const isSelf = staff.doctorProfileId === doc.id;
            return (
              <div
                key={doc.id}
                className={`min-w-0 overflow-hidden p-4 rounded-2xl border flex items-center gap-3.5 ${
                  isSelf
                    ? "bg-ivory-warm border-wood/40"
                    : "bg-white border-taupe/18"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-taupe/15 shrink-0">
                  <SafeImage
                    src={doc.image}
                    alt={isAr ? doc.name.ar : doc.name.fr}
                    className="w-full h-full object-cover"
                    objectPosition={doc.objectPosition || "center 18%"}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-xs sm:text-sm font-semibold text-anthracite leading-snug">
                    {isAr ? doc.name.ar : doc.name.fr}
                  </p>
                  <p className="text-[11px] text-ink-muted leading-snug line-clamp-2">
                    {isAr ? doc.role.ar : doc.role.fr}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. ROOMS, VIP SUITES & ALVO BLOCKS — CLEAN 2-TAB + COMPACT STATUS SELECT
 * ========================================================================== */
export function BedsAndOrModule({
  snapshot,
  staff,
  onMutate,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const perms = ROLE_DEFINITIONS[staff.role];
  const [view, setView] = useState<"rooms" | "blocks">("rooms");
  const [floorFilter, setFloorFilter] = useState<"all" | 2 | 3 | 4>("all");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const hasPreparing = snapshot.rooms.some((r) => r.status === "preparing");
  useEffect(() => {
    if (!hasPreparing) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasPreparing]);

  const formatTurnover = (sinceIso?: string) => {
    if (!sinceIso) return { label: "00:00", overSla: false };
    const elapsedSec = Math.max(
      0,
      Math.floor((nowMs - new Date(sinceIso).getTime()) / 1000)
    );
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    return {
      label: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
      overSla: mins >= 25,
    };
  };

  const rooms = snapshot.rooms.filter((r) =>
    floorFilter === "all" ? true : r.floor === floorFilter
  );

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Clean 2-Tab Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-full bg-white border border-taupe/20">
          <button
            type="button"
            onClick={() => setView("rooms")}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              view === "rooms"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "الغرف والأجنحة VIP" : "Chambres & Suites VIP"}
          </button>
          <button
            type="button"
            onClick={() => setView("blocks")}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              view === "blocks"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "قاعات العمليات ALVO" : "Blocs ALVO"}
          </button>
        </div>

        {view === "rooms" && (
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: "all", fr: "Tous", ar: "الكل" },
                { id: 4, fr: "VIP (4)", ar: "VIP (4)" },
                { id: 3, fr: "Hillrom (3)", ar: "استشفاء (3)" },
                { id: 2, fr: "Maternité (2)", ar: "ولادة (2)" },
              ] as const
            ).map((f) => (
              <button
                key={String(f.id)}
                type="button"
                onClick={() => setFloorFilter(f.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                  floorFilter === f.id
                    ? "bg-mineral text-white"
                    : "bg-white text-ink-muted border border-taupe/18 hover:text-anthracite"
                }`}
              >
                {isAr ? f.ar : f.fr}
              </button>
            ))}
          </div>
        )}
      </div>

      {view === "rooms" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full min-w-0">
          {rooms.map((rm) => {
            const meta = ROOM_STATUS_META[rm.status];
            return (
              <div
                key={rm.id}
                className={`min-w-0 overflow-hidden p-5 rounded-2xl border space-y-3.5 transition-colors ${
                  rm.tier === "vip_suite"
                    ? "bg-gradient-to-br from-white to-ivory-warm/70 border-wood/25"
                    : "bg-white border-taupe/18"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-wider text-ink-muted">
                      {isAr ? `الطابق ${rm.floor}` : `Étage ${rm.floor}`}
                      {rm.tier === "vip_suite" ? " • VIP" : ""}
                    </p>
                    <h4 className="editorial-serif text-2xl text-anthracite leading-tight mt-0.5">
                      {rm.number}
                    </h4>
                    <p className="text-xs text-ink-muted">
                      {isAr ? rm.labelAr : rm.labelFr}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium ${meta.cls}`}
                  >
                    {isAr ? meta.ar : meta.fr}
                  </span>
                </div>

                {(rm.patientInitials || rm.attendingDoctor) && (
                  <p className="text-xs text-anthracite/80">
                    {rm.patientInitials ? `${rm.patientInitials} • ` : ""}
                    {rm.attendingDoctor || ""}
                  </p>
                )}

                {rm.status === "preparing" &&
                  (() => {
                    const timer = formatTurnover(
                      rm.preparingSince || rm.updatedAt
                    );
                    return (
                      <div
                        className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium ${
                          timer.overSla
                            ? "bg-red-50 text-emergency"
                            : "bg-mineral-tint text-mineral"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Timer className="w-3.5 h-3.5" />
                          <span>{isAr ? "وقت التجهيز" : "Bio-nettoyage"}</span>
                        </span>
                        <span className="font-mono font-semibold" dir="ltr">
                          {timer.label}
                        </span>
                      </div>
                    );
                  })()}

                {perms.canManageBeds && (
                  <select
                    aria-label={isAr ? "تغيير الحالة" : "Changer statut"}
                    value={rm.status}
                    onChange={(e) => {
                      const next = e.target.value as RoomStatus;
                      void onMutate(
                        "update_room",
                        { roomNumber: rm.number, status: next },
                        isAr
                          ? `تم تحديث الغرفة ${rm.number}`
                          : `Chambre ${rm.number} → ${ROOM_STATUS_META[next].fr}`
                      );
                    }}
                    className="w-full rounded-xl bg-ivory border border-taupe/20 px-3 py-2 text-xs font-medium text-anthracite outline-none cursor-pointer focus:border-wood"
                  >
                    {(
                      [
                        "available",
                        "occupied",
                        "preparing",
                        "reserved",
                      ] as RoomStatus[]
                    ).map((st) => (
                      <option key={st} value={st}>
                        {isAr ? "الحالة: " : "Statut : "}
                        {isAr
                          ? ROOM_STATUS_META[st].ar
                          : ROOM_STATUS_META[st].fr}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {snapshot.orSchedule.map((c) => (
            <div
              key={c.id}
              className="min-w-0 overflow-hidden p-5 rounded-2xl bg-white border border-taupe/18 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-mineral">
                  {isAr ? c.blockNameAr : c.blockNameFr}
                </span>
                <span className="text-xs font-mono text-ink-muted">
                  {c.time}
                </span>
              </div>
              <p className="editorial-serif text-xl text-anthracite leading-snug">
                {isAr ? c.procedureAr : c.procedureFr}
              </p>
              <p className="text-xs text-ink-muted">
                {c.surgeon} • {c.anesthetist}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 5. CONFIDENTIAL CENTRE PMA — SPACIOUS PRIVATE CARDS
 * ========================================================================== */
export function PmaModule({ snapshot, onOpenPmaVault }: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [stageFilter, setStageFilter] = useState<"all" | PmaStage>("all");

  const stages: { key: PmaStage; fr: string; ar: string }[] = [
    { key: "bilan_initial", fr: "Bilan", ar: "التقييم" },
    { key: "protocole", fr: "Stimulation", ar: "التحفيز" },
    { key: "embryologie", fr: "Embryologie", ar: "مخبر الأجنة" },
    { key: "suivi_grossesse", fr: "Grossesse", ar: "الحمل" },
  ];

  const cases = snapshot.pmaCases.filter((c) =>
    stageFilter === "all" ? true : c.stage === stageFilter
  );

  const stageLabel = (st: PmaStage) => {
    const found = stages.find((s) => s.key === st);
    return found ? (isAr ? found.ar : found.fr) : st;
  };

  return (
    <div className="space-y-5 w-full min-w-0">
      {/* Subtle Confidentiality Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-anthracite text-ivory px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-xs">
          <Lock className="w-4 h-4 text-champagne shrink-0" />
          <span>
            {isAr
              ? "خزينة مركز PMA السرية — الطابق 2 (تحقق مزدوج و Cryo-Bank)"
              : "Coffre Confidentiel PMA — Étage 2 (Double-Witness & Cryo-Bank)"}
          </span>
        </div>
        <span className="text-[11px] text-champagne font-medium">
          {snapshot.pmaCases.length} {isAr ? "ملفات نشطة" : "dossiers actifs"}
        </span>
      </div>

      {/* Stage Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setStageFilter("all")}
          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
            stageFilter === "all"
              ? "bg-anthracite text-ivory"
              : "bg-white text-ink-muted border border-taupe/18"
          }`}
        >
          {isAr ? "الكل" : "Tous"} ({snapshot.pmaCases.length})
        </button>
        {stages.map((st) => (
          <button
            key={st.key}
            type="button"
            onClick={() => setStageFilter(st.key)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              stageFilter === st.key
                ? "bg-anthracite text-ivory"
                : "bg-white text-ink-muted border border-taupe/18"
            }`}
          >
            {isAr ? st.ar : st.fr}
          </button>
        ))}
      </div>

      {/* Spacious 2-Column Private Dossier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cases.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpenPmaVault?.(item.id)}
            className="min-w-0 overflow-hidden text-start p-5 rounded-2xl bg-white border border-taupe/18 hover:border-wood/55 transition-all cursor-pointer space-y-3 group"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-xs font-semibold text-mineral"
                  dir="ltr"
                >
                  {item.code}
                </span>
                <span className="text-xs text-ink-muted">• J{item.cycleDay}</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-ivory-warm text-anthracite text-[11px] font-medium">
                {stageLabel(item.stage)}
              </span>
            </div>

            <div>
              <h4 className="editorial-serif text-2xl text-anthracite">
                {item.coupleInitials}
              </h4>
              <p className="text-xs text-ink-muted mt-0.5">
                {isAr ? item.protocolAr : item.protocolFr}
              </p>
            </div>

            <p className="text-xs font-medium text-wood-dark">
              {isAr ? item.nextMilestoneAr : item.nextMilestoneFr}
            </p>

            <div className="pt-2 border-t border-taupe/12 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    item.witnessVerified ? "text-mineral" : "text-wood-dark"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {item.witnessVerified
                      ? "Witness ✓"
                      : isAr
                      ? "بانتظار التحقق"
                      : "À valider"}
                  </span>
                </span>
                {item.cryoStored && (
                  <span className="inline-flex items-center gap-1 text-anthracite/75">
                    <Snowflake className="w-3.5 h-3.5 text-mineral" />
                    <span>Cryo</span>
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1 font-medium text-anthracite group-hover:text-mineral">
                <span>{isAr ? "فتح الملف" : "Ouvrir"}</span>
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. DIAGNOSTIC & PHARMACY — CLEAN 2-TAB SWITCH
 * ========================================================================== */
export function DiagnosticModule({
  snapshot,
  staff,
  r2Connected,
  onMutate,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const canPublish =
    ROLE_DEFINITIONS[staff.role].canPublishReports ||
    staff.role === "superadmin";

  const [tab, setTab] = useState<"reports" | "pharmacy">("reports");
  const [creating, setCreating] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [category, setCategory] = useState<"lab" | "radiology">("radiology");
  const [examTitle, setExamTitle] = useState("");
  const [birthDate, setBirthDate] = useState("1990-05-15");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    setUploadError(null);

    let uploadedMeta: {
      fileKey?: string;
      fileName?: string;
      fileSize?: number;
      fileMime?: string;
      accessCode?: string;
    } = {};

    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        setUploadError(
          isAr
            ? "الحد الأقصى لحجم الملف هو 5 ميجابايت."
            : "Taille maximale autorisée : 5 Mo."
        );
        return;
      }
      setUploadingFile(true);
      try {
        const signRes = await fetch("/api/admin/reports/upload-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            contentType: selectedFile.type || "application/pdf",
          }),
        });
        const signData = (await signRes.json()) as {
          ok?: boolean;
          uploadUrl?: string;
          fileKey?: string;
          accessCode?: string;
          error?: string;
        };
        if (!signRes.ok || !signData.uploadUrl || !signData.fileKey) {
          setUploadError(
            signData.error === "r2_not_configured"
              ? isAr
                ? "مخزن Cloudflare R2 غير مربوط بعد — أضف إضافة Cloudflare أولاً."
                : "Cloudflare R2 n'est pas encore connecté (voir Sécurité → Infrastructure)."
              : isAr
              ? "تعذّر تجهيز رابط الرفع المباشر."
              : "Impossible de générer le lien d'upload sécurisé."
          );
          setUploadingFile(false);
          return;
        }

        const putRes = await fetch(signData.uploadUrl, {
          method: "PUT",
          body: selectedFile,
        });
        if (!putRes.ok) {
          setUploadError(
            isAr ? "فشل رفع الملف إلى Cloudflare R2." : "Échec de l'envoi vers R2."
          );
          setUploadingFile(false);
          return;
        }
        uploadedMeta = {
          fileKey: signData.fileKey,
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          fileMime: selectedFile.type || "application/pdf",
          accessCode: signData.accessCode,
        };
      } catch {
        setUploadError(
          isAr ? "خطأ في الاتصال أثناء رفع الملف." : "Erreur réseau pendant l'envoi."
        );
        setUploadingFile(false);
        return;
      } finally {
        setUploadingFile(false);
      }
    }

    await onMutate(
      "create_report",
      {
        patientName: patientName.trim(),
        category,
        birthDate,
        accessCode: uploadedMeta.accessCode,
        fileKey: uploadedMeta.fileKey,
        fileName: uploadedMeta.fileName,
        fileSize: uploadedMeta.fileSize,
        fileMime: uploadedMeta.fileMime,
        examTitleFr:
          examTitle.trim() ||
          (category === "radiology"
            ? "Scanner Siemens SOMATOM go."
            : "Bilan Biologique Complet"),
        examTitleAr:
          examTitle.trim() ||
          (category === "radiology"
            ? "فحص السكانير Siemens SOMATOM go."
            : "تحليل بيولوجي شامل"),
      },
      isAr ? "تم نشر التقرير بنجاح" : "Rapport publié"
    );
    setPatientName("");
    setExamTitle("");
    setSelectedFile(null);
    setCreating(false);
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-full bg-white border border-taupe/20">
          <button
            type="button"
            onClick={() => setTab("reports")}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === "reports"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "النتائج والتقارير" : "Résultats Patients"}
          </button>
          <button
            type="button"
            onClick={() => setTab("pharmacy")}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === "pharmacy"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "الصيدلية" : "Pharmacie"}
          </button>
        </div>

        {tab === "reports" && canPublish && (
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAr ? "تقرير جديد" : "Nouveau rapport"}</span>
          </button>
        )}
      </div>

      {tab === "reports" ? (
        <div className="space-y-4">
          {creating && (
            <form
              onSubmit={handleCreateReport}
              className="p-5 rounded-2xl bg-white border border-taupe/22 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder={isAr ? "اسم المريض" : "Nom du patient"}
                  className="rounded-xl bg-ivory border border-taupe/20 px-3 py-2.5 text-xs outline-none"
                />
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as "lab" | "radiology")
                  }
                  className="rounded-xl bg-ivory border border-taupe/20 px-3 py-2.5 text-xs outline-none"
                >
                  <option value="radiology">
                    {isAr ? "أشعة / سكانير Siemens" : "Radiologie Siemens"}
                  </option>
                  <option value="lab">
                    {isAr ? "مخبر التحاليل" : "Laboratoire"}
                  </option>
                </select>
                <input
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder={isAr ? "اسم الفحص" : "Intitulé de l'examen"}
                  className="rounded-xl bg-ivory border border-taupe/20 px-3 py-2.5 text-xs outline-none"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="rounded-xl bg-ivory border border-taupe/20 px-3 py-2.5 text-xs outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-ivory hover:bg-ivory-warm border border-dashed border-taupe/35 text-xs text-anthracite cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-mineral shrink-0" />
                  <span className="truncate max-w-[240px]">
                    {selectedFile
                      ? `${selectedFile.name} (${Math.round(selectedFile.size / 1024)} Ko)`
                      : isAr
                      ? "إرفاق PDF / صورة (حد أقصى 5 MB → R2)"
                      : "Joindre PDF / Image (max 5 Mo → R2)"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      setUploadError(null);
                      setSelectedFile(e.target.files?.[0] || null);
                    }}
                  />
                </label>

                <div className="flex items-center gap-2">
                  {!r2Connected && (
                    <span className="text-[10.5px] text-taupe-dark">
                      {isAr ? "R2 غير مربوط بعد" : "R2 en attente"}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={uploadingFile}
                    className="inline-flex items-center gap-1.5 rounded-full bg-mineral hover:bg-mineral-dark px-5 py-2.5 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {uploadingFile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isAr ? "نشر للمريض" : "Publier"}</span>
                  </button>
                </div>
              </div>

              {uploadError && (
                <p className="text-xs text-emergency">{uploadError}</p>
              )}
            </form>
          )}

          <div className="rounded-2xl bg-white border border-taupe/18 divide-y divide-taupe/12 overflow-hidden">
            {snapshot.diagnosticReports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="font-mono text-xs font-semibold text-mineral"
                      dir="ltr"
                    >
                      {rep.accessCode}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      {rep.category === "radiology" ? (
                        <ScanLine className="w-3.5 h-3.5" />
                      ) : (
                        <FlaskConical className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {rep.category === "radiology"
                          ? isAr
                            ? "الأشعة"
                            : "Radiologie"
                          : isAr
                          ? "المخبر"
                          : "Biologie"}
                      </span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                        rep.status === "published"
                          ? "bg-mineral-tint text-mineral"
                          : "bg-wood/15 text-wood-dark"
                      }`}
                    >
                      {rep.status === "published"
                        ? isAr
                          ? "منشور"
                          : "Publié"
                        : isAr
                        ? "بانتظار النشر"
                        : "En attente"}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-anthracite">
                    {rep.patientName} —{" "}
                    {isAr ? rep.examTitleAr : rep.examTitleFr}
                  </p>
                  <p className="text-xs text-ink-muted line-clamp-2">
                    {isAr ? rep.summaryAr : rep.summaryFr}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      printLabQrTicket({
                        accessCode: rep.accessCode,
                        patientName: rep.patientName,
                        examTitleFr: rep.examTitleFr,
                        examTitleAr: rep.examTitleAr,
                        category: rep.category,
                        createdAt: rep.createdAt,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-ivory border border-taupe/25 text-anthracite text-xs font-medium cursor-pointer transition-colors"
                  >
                    <QrCode className="w-3.5 h-3.5 text-anthracite" />
                    <span>{isAr ? "تذكرة QR" : "Ticket QR"}</span>
                  </button>
                  {rep.fileKey && (
                    <a
                      href={`/api/reports/${rep.id}/download?redirect=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/22 text-anthracite text-xs font-medium"
                    >
                      <FileDown className="w-3.5 h-3.5 text-mineral" />
                      <span>PDF R2</span>
                    </a>
                  )}
                  {canPublish && rep.status !== "published" && (
                    <button
                      type="button"
                      onClick={() =>
                        onMutate(
                          "publish_report",
                          { id: rep.id, status: "published" },
                          isAr
                            ? `تم نشر ${rep.accessCode}`
                            : `${rep.accessCode} publié`
                        )
                      }
                      className="px-4 py-2 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-medium cursor-pointer"
                    >
                      {isAr ? "نشر للمريض" : "Publier"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {snapshot.pharmacyStock.map((item) => (
            <div
              key={item.id}
              className="min-w-0 overflow-hidden p-5 rounded-2xl bg-white border border-taupe/18 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-ivory text-wood-dark flex items-center justify-center shrink-0">
                  <Pill className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-anthracite leading-snug">
                    {isAr ? item.nameAr : item.nameFr}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {isAr ? item.categoryAr : item.categoryFr} • Exp{" "}
                    {item.expiry}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-taupe/12">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    item.status === "critical"
                      ? "bg-emergency text-white"
                      : item.status === "low"
                      ? "bg-wood/15 text-wood-dark"
                      : "bg-mineral-tint text-mineral"
                  }`}
                >
                  {item.quantity} {item.unit}
                </span>

                {canPublish && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onMutate("update_pharmacy", { id: item.id, delta: -1 })
                      }
                      className="w-8 h-8 rounded-full bg-ivory border border-taupe/22 text-xs font-bold cursor-pointer hover:border-wood"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onMutate("update_pharmacy", { id: item.id, delta: 5 })
                      }
                      className="px-3 h-8 rounded-full bg-ivory border border-taupe/22 text-xs font-semibold cursor-pointer hover:border-mineral"
                    >
                      +5
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 7. WEBSITE CMS & REPUTATION — CLEAN & AIRY
 * ========================================================================== */
export function CmsModule({ snapshot, onMutate }: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [enabled, setEnabled] = useState(
    snapshot.cmsSettings.announcementEnabled
  );
  const [annFr, setAnnFr] = useState(snapshot.cmsSettings.announcementFr);
  const [annAr, setAnnAr] = useState(snapshot.cmsSettings.announcementAr);

  return (
    <div className="space-y-5 w-full min-w-0">
      <div className="min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="editorial-serif text-xl text-anthracite flex items-center gap-2">
              <Globe className="w-4 h-4 text-mineral" />
              <span>
                {isAr ? "شريط إعلانات الموقع" : "Bannière d'annonce publique"}
              </span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              {isAr
                ? "رسالة تظهر للمرضى في أعلى الموقع العام."
                : "Message affiché en haut du site public LBF."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEnabled((v) => !v)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              enabled
                ? "bg-mineral text-white"
                : "bg-ivory text-ink-muted border border-taupe/22"
            }`}
          >
            {enabled
              ? isAr
                ? "مفعّل"
                : "Active"
              : isAr
              ? "متوقف"
              : "Inactive"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <textarea
            rows={3}
            value={annFr}
            onChange={(e) => setAnnFr(e.target.value)}
            placeholder="Texte en français..."
            className="w-full p-3.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-wood"
          />
          <textarea
            rows={3}
            dir="rtl"
            value={annAr}
            onChange={(e) => setAnnAr(e.target.value)}
            placeholder="النص بالعربية..."
            className="w-full p-3.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-wood"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            onMutate(
              "update_cms",
              {
                announcementEnabled: enabled,
                announcementFr: annFr,
                announcementAr: annAr,
              },
              isAr ? "تم الحفظ" : "Enregistré"
            )
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-semibold cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isAr ? "حفظ التغييرات" : "Enregistrer"}</span>
        </button>
      </div>

      <div className="min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-wood-dark flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-wood text-wood" />
            <span>Google Maps • Tipaza</span>
          </p>
          <p className="text-sm font-semibold text-anthracite">
            {isAr
              ? "8 تقييمات حقيقية موثّقة منشورة"
              : "8 avis patients authentiques publiés"}
          </p>
        </div>
        <span className="px-4 py-1.5 rounded-full bg-mineral-tint text-mineral text-xs font-semibold">
          5.0 / 5 ★
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. SECURITY, ROLES, AUDIT & FREE-TIER QUOTA GUARDRAILS
 * ========================================================================== */
export function SecurityModule({
  snapshot,
  staff,
  tursoConnected,
  r2Connected,
  onMutate,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const canManageUsers = ROLE_DEFINITIONS[staff.role].canManageUsers;
  const [tab, setTab] = useState<"infra" | "accounts" | "audit">("infra");
  const [health, setHealth] = useState<HospitalHealthMetrics | null>(null);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [pwdMessage, setPwdMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/health", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { health?: HospitalHealthMetrics } | null) => {
        if (active && data?.health) setHealth(data.health);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [snapshot.updatedAt]);

  const handleDownloadBackup = async () => {
    setDownloadingBackup(true);
    try {
      const res = await fetch("/api/cron/backup", { method: "POST" });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `lbf-hospital-backup-${new Date().toISOString().slice(0, 10)}.enc.gz`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
    } finally {
      setDownloadingBackup(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 8) return;
    setPwdMessage(null);
    const res = await fetch("/api/admin/auth", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword: newPassword.trim() }),
    });
    if (res.ok) {
      setNewPassword("");
      setPwdMessage(
        isAr
          ? "تم تحديث كلمة المرور وتشفيرها بـ scrypt ✓"
          : "Mot de passe chiffré (scrypt) mis à jour ✓"
      );
    }
  };

  const dbMb = ((health?.estimatedDbKb || 48) / 1024).toFixed(2);
  const r2Mb = ((health?.r2BytesUsed || 0) / (1024 * 1024)).toFixed(2);
  const isTursoLive = health ? health.tursoConnected : tursoConnected;
  const isR2Live = health ? health.r2Connected : Boolean(r2Connected);
  const dbEngine = health?.persistenceEngine || (isTursoLive ? "turso" : isR2Live ? "r2_vault" : "memory");
  const isDbPersistent = dbEngine === "turso" || dbEngine === "r2_vault";

  return (
    <div className="space-y-5 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-full bg-white border border-taupe/20">
          <button
            type="button"
            onClick={() => setTab("infra")}
            className={`px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === "infra"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "البنية والنسخ" : "Quota & Backups"}
          </button>
          <button
            type="button"
            onClick={() => setTab("accounts")}
            className={`px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === "accounts"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "الطاقم" : "Staff"}
          </button>
          <button
            type="button"
            onClick={() => setTab("audit")}
            className={`px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === "audit"
                ? "bg-anthracite text-ivory"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            {isAr ? "سجل الأمان" : "Audit"}
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white border border-taupe/20 text-anthracite">
          <ShieldCheck className="w-3.5 h-3.5 text-mineral" />
          <span>scrypt • AES-256 • HttpOnly</span>
        </span>
      </div>

      {tab === "infra" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Persistent Cloud Database Guardrail */}
            <div className="rounded-2xl bg-white border border-taupe/18 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-ivory text-mineral flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-anthracite">
                      {dbEngine === "turso"
                        ? "Turso Cloud SQL"
                        : dbEngine === "r2_vault"
                        ? isAr
                          ? "قاعدة البيانات المشفّرة R2 (AES-256)"
                          : "Base Cloud Chiffrée R2 (AES-256)"
                        : isAr
                        ? "قاعدة البيانات"
                        : "Base de Données"}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {isAr
                        ? "تخزين دائم مشفّر • بلا توقف للخمول"
                        : "Persistance chiffrée • Sans pause d'inactivité"}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                    isDbPersistent
                      ? "bg-mineral-tint text-mineral"
                      : "bg-wood/15 text-wood-dark"
                  }`}
                >
                  {isDbPersistent
                    ? "Connecté ✓"
                    : isAr
                    ? "بانتظار الربط"
                    : "En attente"}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-xs pt-1">
                <span className="text-ink-muted">
                  {health?.totalRows || 0} {isAr ? "سجلات" : "enregistrements"}
                </span>
                <span className="font-mono font-semibold text-anthracite">
                  {dbMb} MB / {dbEngine === "turso" ? "5 120" : "10 240"} MB
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ivory overflow-hidden">
                <div
                  className="h-full rounded-full bg-mineral"
                  style={{
                    width: `${Math.max(
                      2,
                      (Number(dbMb) / (dbEngine === "turso" ? 5120 : 10240)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Cloudflare R2 Private Medical Vault Guardrail */}
            <div className="rounded-2xl bg-white border border-taupe/18 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-ivory text-wood-dark flex items-center justify-center">
                    <HardDrive className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-anthracite">
                      Cloudflare R2 Vault
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {isAr ? "نقل بيانات مجاني غير محدود (0$)" : "Egress 0$ illimité • Liens 120s"}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                    isR2Live
                      ? "bg-mineral-tint text-mineral"
                      : "bg-wood/15 text-wood-dark"
                  }`}
                >
                  {isR2Live ? "Connecté ✓" : isAr ? "بانتظار الربط" : "En attente"}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-xs pt-1">
                <span className="text-ink-muted">
                  {health?.r2FilesCount || 0} {isAr ? "ملفات طبية" : "fichiers privés"}
                </span>
                <span className="font-mono font-semibold text-anthracite">
                  {r2Mb} MB / 10 240 MB
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ivory overflow-hidden">
                <div
                  className="h-full rounded-full bg-wood"
                  style={{ width: `${Math.max(2, (Number(r2Mb) / 10240) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Encrypted Backup & Personal scrypt Password */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white border border-taupe/18 p-5 space-y-3">
              <p className="text-sm font-semibold text-anthracite">
                {isAr
                  ? "النسخ الاحتياطي المشفّر (AES-256-GCM)"
                  : "Sauvegarde Chiffrée AES-256-GCM"}
              </p>
              <p className="text-xs text-ink-muted leading-relaxed">
                {isAr
                  ? "نسخ آلي يومياً الساعة 03:00 صباحاً إلى Cloudflare R2 (احتفاظ 30 يوماً)."
                  : "Export automatique quotidien à 03h00 vers R2 (rétention 30 jours)."}
              </p>
              {health?.lastBackupAt && (
                <p className="text-[11px] font-mono text-mineral">
                  {isAr ? "آخر نسخة: " : "Dernière sauvegarde : "}
                  {new Date(health.lastBackupAt).toLocaleString(
                    isAr ? "ar-DZ" : "fr-FR"
                  )}
                </p>
              )}
              {staff.role === "superadmin" && (
                <button
                  type="button"
                  disabled={downloadingBackup}
                  onClick={handleDownloadBackup}
                  className="inline-flex items-center gap-2 rounded-full bg-anthracite hover:bg-mineral px-4 py-2 text-xs font-medium text-ivory cursor-pointer disabled:opacity-50"
                >
                  <FileDown className="w-3.5 h-3.5 text-champagne" />
                  <span>
                    {isAr
                      ? "تحميل نسخة مشفّرة الآن (.enc.gz)"
                      : "Télécharger sauvegarde (.enc.gz)"}
                  </span>
                </button>
              )}
            </div>

            <form
              onSubmit={handleChangePassword}
              className="rounded-2xl bg-white border border-taupe/18 p-5 space-y-3"
            >
              <p className="text-sm font-semibold text-anthracite flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-mineral" />
                <span>
                  {isAr ? "تحديث كلمة المرور الشخصية" : "Mot de passe personnel"}
                </span>
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={isAr ? "8 أحرف على الأقل..." : "8 caractères minimum..."}
                  className="flex-1 min-w-0 rounded-xl bg-ivory border border-taupe/20 px-3 py-2 text-xs outline-none focus:border-wood"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-mineral hover:bg-mineral-dark px-4 py-2 text-xs font-medium text-white cursor-pointer"
                >
                  {isAr ? "تحديث" : "Valider"}
                </button>
              </div>
              {pwdMessage && (
                <p className="text-xs text-mineral font-medium">{pwdMessage}</p>
              )}
            </form>
          </div>
        </div>
      )}

      {tab === "accounts" && (
        <div className="rounded-2xl bg-white border border-taupe/18 divide-y divide-taupe/12 overflow-hidden">
          {snapshot.staffAccounts.map((acc) => {
            const def = ROLE_DEFINITIONS[acc.role];
            return (
              <div
                key={acc.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold text-anthracite">
                    {isAr ? acc.nameAr : acc.nameFr}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {isAr ? def.labelAr : def.labelFr} •{" "}
                    <span dir="ltr" className="text-mineral">
                      {acc.email}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
                      acc.active
                        ? "bg-mineral-tint text-mineral"
                        : "bg-red-50 text-emergency"
                    }`}
                  >
                    {acc.active
                      ? isAr
                        ? "نشط"
                        : "Actif"
                      : isAr
                      ? "معلّق"
                      : "Suspendu"}
                  </span>

                  {canManageUsers && acc.role !== "superadmin" && (
                    <button
                      type="button"
                      onClick={() =>
                        onMutate(
                          "toggle_staff_active",
                          { id: acc.id },
                          isAr ? "تم التحديث" : "Compte mis à jour"
                        )
                      }
                      className="px-3 py-1 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/22 text-xs text-anthracite cursor-pointer"
                    >
                      {acc.active
                        ? isAr
                          ? "تعليق"
                          : "Suspendre"
                        : isAr
                        ? "تفعيل"
                        : "Activer"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "audit" && (
        <div className="rounded-2xl bg-white border border-taupe/18 divide-y divide-taupe/12 overflow-hidden">
          {snapshot.auditLogs.slice(0, 15).map((log) => (
            <div
              key={log.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <p className="font-medium text-anthracite">
                  {isAr ? log.actionAr : log.actionFr}
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  {log.actorName} • {log.target}
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-taupe-dark">
                {new Date(log.timestamp).toLocaleTimeString(
                  isAr ? "ar-DZ" : "fr-FR",
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
