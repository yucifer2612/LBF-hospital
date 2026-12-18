"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  BedDouble,
  Microscope,
  FlaskConical,
  ScanLine,
  ShieldCheck,
  Search,
  Plus,
  MessageCircle,
  Download,
  AudioLines,
  Sparkles,
  FileCheck2,
  Pill,
  Globe,
  Lock,
  Activity,
  ArrowUpRight,
  Save,
  UserCheck,
  Star,
} from "lucide-react";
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
  onMutate: (action: string, payload: Record<string, unknown>, toastMsg?: string) => Promise<void>;
  onNavigateModule: (mod: AdminModuleId) => void;
  onOpenAi: (tab: "chat" | "voice") => void;
}

const STATUS_BADGE: Record<
  AppointmentStatus,
  { fr: string; ar: string; cls: string }
> = {
  pending: {
    fr: "En attente",
    ar: "قيد الانتظار",
    cls: "bg-wood/15 text-wood-dark border-wood/30",
  },
  confirmed: {
    fr: "Confirmé",
    ar: "مؤكّد",
    cls: "bg-mineral-tint text-mineral border-mineral/25",
  },
  checked_in: {
    fr: "Arrivé (RDC)",
    ar: "حاضر بالمستشفى",
    cls: "bg-anthracite text-ivory border-anthracite",
  },
  completed: {
    fr: "Terminé",
    ar: "مكتمل",
    cls: "bg-stone text-taupe-dark border-taupe/25",
  },
  cancelled: {
    fr: "Annulé",
    ar: "ملغى",
    cls: "bg-red-50 text-emergency border-emergency/25",
  },
};

const ROOM_STATUS_META: Record<
  RoomStatus,
  { fr: string; ar: string; cls: string }
> = {
  available: {
    fr: "Libre",
    ar: "شاغرة",
    cls: "bg-mineral-tint text-mineral border-mineral/25",
  },
  occupied: {
    fr: "Occupée",
    ar: "مشغولة",
    cls: "bg-anthracite text-ivory border-anthracite",
  },
  preparing: {
    fr: "Préparation",
    ar: "قيد التجهيز",
    cls: "bg-wood/15 text-wood-dark border-wood/30",
  },
  reserved: {
    fr: "Réservée",
    ar: "محجوزة",
    cls: "bg-ivory-warm text-anthracite border-taupe/35",
  },
};

/* ============================================================================
 * 1. EXECUTIVE OVERVIEW & LIVE 7-FLOOR COMMAND MAP
 * ========================================================================== */
export function OverviewModule({
  snapshot,
  staff,
  onNavigateModule,
  onOpenAi,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const perms = ROLE_DEFINITIONS[staff.role];

  const pendingApts = snapshot.appointments.filter((a) => a.status === "pending");
  const urgentApts = snapshot.appointments.filter(
    (a) => a.isUrgent && a.status !== "completed" && a.status !== "cancelled"
  );
  const vipSuites = snapshot.rooms.filter((r) => r.tier === "vip_suite");
  const freeVip = vipSuites.filter((r) => r.status === "available");
  const occupiedRooms = snapshot.rooms.filter((r) => r.status === "occupied");
  const pendingReports = snapshot.diagnosticReports.filter(
    (r) => r.status !== "published"
  );
  const criticalPharmacy = snapshot.pharmacyStock.filter(
    (p) => p.status !== "optimal"
  );

  const floors: {
    level: string;
    nameFr: string;
    nameAr: string;
    metricFr: string;
    metricAr: string;
    tone: "mineral" | "wood" | "anthracite" | "crimson";
    target: AdminModuleId;
  }[] = [
    {
      level: "Étage 5",
      nameFr: "Résidence du Corps Médical",
      nameAr: "إقامة الطاقم الطبي المناوب",
      metricFr: "Équipe de garde 24/7 présente",
      metricAr: "فريق المداومة 24/24 جاهز",
      tone: "mineral",
      target: "schedule",
    },
    {
      level: "Étage 4",
      nameFr: "Suites Privées VIP & Administration",
      nameAr: "الأجنحة الخاصة VIP والإدارة",
      metricFr: `${freeVip.length}/${vipSuites.length} Suites VIP disponibles`,
      metricAr: `${freeVip.length}/${vipSuites.length} أجنحة VIP شاغرة`,
      tone: "wood",
      target: "beds",
    },
    {
      level: "Étage 3",
      nameFr: "Hospitalisation & Chambres Hillrom (301–312)",
      nameAr: "الاستشفاء وغرف Hillrom (301–312)",
      metricFr: `${snapshot.rooms.filter((r) => r.floor === 3 && r.status === "available").length} libre(s) • Suivi chirurgical`,
      metricAr: `${snapshot.rooms.filter((r) => r.floor === 3 && r.status === "available").length} شاغرة • متابعة جراحية`,
      tone: "mineral",
      target: "beds",
    },
    {
      level: "Étage 2",
      nameFr: "Centre PMA Confidentiel & Maternité (201–206)",
      nameAr: "مركز PMA السري وغرف الولادة (201–206)",
      metricFr: perms.canViewPmaConfidential
        ? `${snapshot.pmaCases.length} dossiers PMA actifs`
        : "Accès confidentiel restreint",
      metricAr: perms.canViewPmaConfidential
        ? `${snapshot.pmaCases.length} ملفات PMA نشطة`
        : "ولوج سري محصور",
      tone: "wood",
      target: perms.canViewPmaConfidential ? "pma" : "beds",
    },
    {
      level: "Étage 1",
      nameFr: "Blocs Opératoires ALVO & Salles d'Accouchement",
      nameAr: "قاعات العمليات ALVO والولادة بدون ألم",
      metricFr: `${snapshot.orSchedule.length} créneaux chirurgie & maternité`,
      metricAr: `${snapshot.orSchedule.length} تدخلات مبرمجة ومداومة`,
      tone: "anthracite",
      target: "beds",
    },
    {
      level: "RDC (0)",
      nameFr: "Urgences 24/7, Accueil, Consultations & Endoscopie",
      nameAr: "الاستعجالات 24/24، الاستقبال والتنظير Fujifilm",
      metricFr: `${pendingApts.length} RDV en attente • ${urgentApts.length} urgent(s)`,
      metricAr: `${pendingApts.length} مواعيد بانتظار التأكيد • ${urgentApts.length} مستعجل`,
      tone: urgentApts.length > 0 ? "crimson" : "mineral",
      target: "appointments",
    },
    {
      level: "Niveau -1",
      nameFr: "Radiologie Siemens Healthineers & Laboratoire",
      nameAr: "الأشعة Siemens Healthineers والمخبر",
      metricFr: `${pendingReports.length} rapport(s) à publier • ${criticalPharmacy.length} alerte(s) pharmacie`,
      metricAr: `${pendingReports.length} تقارير للنشر • ${criticalPharmacy.length} تنبيه صيدلية`,
      tone: pendingReports.length > 0 ? "wood" : "mineral",
      target: "diagnostic",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Welcome + Voice Briefing Hero Strip */}
      <div className="rounded-3xl bg-anthracite text-ivory p-5 sm:p-7 border border-white/10 shadow-[0_18px_50px_rgba(27,31,38,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-champagne">
            {lang === "ar"
              ? `لوحة القيادة الحية • ${ROLE_DEFINITIONS[staff.role].labelAr}`
              : `CENTRE DE COMMANDEMENT • ${ROLE_DEFINITIONS[staff.role].labelFr}`}
          </p>
          <h2 className="editorial-serif text-2xl sm:text-3xl text-ivory">
            {lang === "ar"
              ? `أهلاً بك، ${staff.nameAr}`
              : `Bonjour, ${staff.nameFr}`}
          </h2>
          <p className="text-xs sm:text-sm text-ivory/72 max-w-2xl">
            {lang === "ar"
              ? "نظرة لحظية على الطوابق السبعة، المواعيد الواردة من الموقع ومساعد LBF، إشغال الأجنحة VIP وقاعات العمليات."
              : "Supervision en temps réel des 7 niveaux, des demandes LBF Care, des Suites VIP, des blocs ALVO et du plateau diagnostic Siemens."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAi("voice")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-mineral hover:bg-mineral-dark border border-[#7AB3B8]/40 text-ivory text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <AudioLines className="w-4 h-4" strokeWidth={1.6} />
            <span>
              {lang === "ar"
                ? "ملخص الصباح الصوتي"
                : "Briefing Matinal Vocal"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAi("chat")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-wood hover:bg-wood-dark text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" strokeWidth={1.6} />
            <span>
              {lang === "ar" ? "مساعد LBF التنفيذي" : "LBF Executive AI"}
            </span>
          </button>
        </div>
      </div>

      {/* 4 Crisp KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateModule("appointments")}
          className="text-start p-4 sm:p-5 rounded-2xl bg-white border border-taupe/22 hover:border-wood/55 transition-colors cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-ivory-warm text-mineral flex items-center justify-center">
              <Calendar className="w-4 h-4" strokeWidth={1.5} />
            </span>
            {pendingApts.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-wood/15 text-wood-dark text-[10.5px] font-semibold">
                {pendingApts.length} {lang === "ar" ? "جديد" : "en attente"}
              </span>
            )}
          </div>
          <p className="editorial-serif text-3xl text-anthracite">
            {snapshot.appointments.length}
          </p>
          <p className="text-xs text-ink-muted">
            {lang === "ar" ? "المواعيد المسجّلة" : "Rendez-vous actifs"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateModule("beds")}
          className="text-start p-4 sm:p-5 rounded-2xl bg-white border border-taupe/22 hover:border-wood/55 transition-colors cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-ivory-warm text-wood-dark flex items-center justify-center">
              <BedDouble className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <span className="px-2 py-0.5 rounded-full bg-mineral-tint text-mineral text-[10.5px] font-semibold">
              {freeVip.length}/{vipSuites.length} VIP
            </span>
          </div>
          <p className="editorial-serif text-3xl text-anthracite">
            {Math.round((occupiedRooms.length / Math.max(1, snapshot.rooms.length)) * 100)}%
          </p>
          <p className="text-xs text-ink-muted">
            {lang === "ar"
              ? "إشغال الغرف والأجنحة VIP"
              : "Occupation Suites & Chambres"}
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            onNavigateModule(perms.canViewPmaConfidential ? "pma" : "beds")
          }
          className="text-start p-4 sm:p-5 rounded-2xl bg-white border border-taupe/22 hover:border-wood/55 transition-colors cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-ivory-warm text-anthracite flex items-center justify-center">
              <Microscope className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <span className="px-2 py-0.5 rounded-full bg-ivory-warm text-taupe-dark text-[10.5px] font-semibold">
              {lang === "ar" ? "الطابق 2" : "Étage 2"}
            </span>
          </div>
          <p className="editorial-serif text-3xl text-anthracite">
            {perms.canViewPmaConfidential ? snapshot.pmaCases.length : snapshot.orSchedule.length}
          </p>
          <p className="text-xs text-ink-muted">
            {perms.canViewPmaConfidential
              ? lang === "ar"
                ? "ملفات مركز PMA السرية"
                : "Dossiers PMA Confidentiels"
              : lang === "ar"
              ? "برنامج قاعات العمليات ALVO"
              : "Programme Blocs ALVO"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateModule("diagnostic")}
          className="text-start p-4 sm:p-5 rounded-2xl bg-white border border-taupe/22 hover:border-wood/55 transition-colors cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-ivory-warm text-mineral flex items-center justify-center">
              <ScanLine className="w-4 h-4" strokeWidth={1.5} />
            </span>
            {pendingReports.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-wood/15 text-wood-dark text-[10.5px] font-semibold">
                {pendingReports.length} {lang === "ar" ? "للنشر" : "à publier"}
              </span>
            )}
          </div>
          <p className="editorial-serif text-3xl text-anthracite">
            {snapshot.diagnosticReports.filter((r) => r.status === "published").length}/
            {snapshot.diagnosticReports.length}
          </p>
          <p className="text-xs text-ink-muted">
            {lang === "ar"
              ? "تقارير المخبر والسكانير المنشورة"
              : "Bilans & Scanners publiés"}
          </p>
        </button>
      </div>

      {/* Live 7-Floor Command Stack + Urgent Queue */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="heading-sans text-sm font-semibold text-anthracite flex items-center gap-2">
                <Building2 className="w-4 h-4 text-mineral" />
                <span>
                  {lang === "ar"
                    ? "خريطة القيادة الحية — 7 طوابق طبية"
                    : "Supervision Directe — Les 7 Niveaux LBF"}
                </span>
              </h3>
              <p className="text-[11px] text-ink-muted mt-0.5">
                {lang === "ar"
                  ? "اضغط على أي طابق للانتقال مباشرة إلى وحدته التشغيلية."
                  : "Cliquez sur un niveau pour ouvrir directement son tableau opérationnel."}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-mineral">
              <span className="w-1.5 h-1.5 rounded-full bg-mineral animate-pulse" />
              <span>{lang === "ar" ? "مباشر" : "Temps réel"}</span>
            </span>
          </div>

          <div className="space-y-2">
            {floors.map((fl) => (
              <button
                key={fl.level}
                type="button"
                onClick={() => onNavigateModule(fl.target)}
                className="w-full text-start p-3 rounded-xl bg-ivory/75 hover:bg-ivory-warm border border-taupe/18 hover:border-wood/45 transition-all flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-16 text-center py-1 rounded-lg bg-anthracite text-champagne text-[10.5px] font-semibold shrink-0">
                    {fl.level}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-anthracite truncate">
                      {lang === "ar" ? fl.nameAr : fl.nameFr}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate">
                      {lang === "ar" ? fl.metricAr : fl.metricFr}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-taupe group-hover:text-anthracite shrink-0 rtl:-scale-x-100" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Priority Stream: Pending Bookings & Operational Alerts */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="heading-sans text-sm font-semibold text-anthracite">
                {lang === "ar"
                  ? "أحدث الطلبات الواردة"
                  : "Demandes prioritaires récentes"}
              </h3>
              <button
                type="button"
                onClick={() => onNavigateModule("appointments")}
                className="text-xs font-medium text-mineral hover:text-wood-dark cursor-pointer"
              >
                {lang === "ar" ? "عرض الكل" : "Tout voir"}
              </button>
            </div>

            <div className="space-y-2.5">
              {snapshot.appointments.slice(0, 4).map((apt) => (
                <div
                  key={apt.id}
                  className="p-3 rounded-xl bg-ivory border border-taupe/18 flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {apt.isUrgent && (
                        <span className="w-2 h-2 rounded-full bg-emergency animate-pulse shrink-0" />
                      )}
                      <p className="text-xs font-semibold text-anthracite truncate">
                        {apt.patientName}
                      </p>
                      <span className="text-[10px] font-mono text-taupe-dark" dir="ltr">
                        {apt.reference}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-muted truncate mt-0.5">
                      {lang === "ar" ? apt.specialtyAr : apt.specialtyFr} •{" "}
                      {apt.preferredDay}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${STATUS_BADGE[apt.status].cls}`}
                  >
                    {lang === "ar"
                      ? STATUS_BADGE[apt.status].ar
                      : STATUS_BADGE[apt.status].fr}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pharmacy & Diagnostic Alert Box */}
          <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-3">
            <h3 className="heading-sans text-sm font-semibold text-anthracite flex items-center gap-2">
              <Activity className="w-4 h-4 text-wood-dark" />
              <span>
                {lang === "ar"
                  ? "تنبيهات التشغيل والجاهزية"
                  : "Points d'attention opérationnels"}
              </span>
            </h3>
            <div className="space-y-2 text-xs">
              {criticalPharmacy.map((ph) => (
                <div
                  key={ph.id}
                  className="p-2.5 rounded-xl bg-ivory-warm border border-wood/25 flex items-center justify-between gap-2"
                >
                  <span className="text-anthracite truncate">
                    {lang === "ar" ? ph.nameAr : ph.nameFr}
                  </span>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      ph.status === "critical"
                        ? "bg-emergency text-white"
                        : "bg-wood/20 text-wood-dark"
                    }`}
                  >
                    {ph.quantity} {ph.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. APPOINTMENTS & LBF CARE INTAKE HUB
 * ========================================================================== */
export function AppointmentsModule({
  snapshot,
  staff,
  onMutate,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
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
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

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
    const header = "Reference,Patient,Telephone,Service,Medecin,Jour,Statut,Urgent\n";
    const rows = filtered
      .map(
        (a) =>
          `"${a.reference}","${a.patientName}","${a.patientPhone}","${a.specialtyFr}","${a.doctorName || ""}","${a.preferredDay}","${a.status}","${a.isUrgent ? "OUI" : "NON"}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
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
      lang === "ar"
        ? "تمت إضافة الموعد بنجاح"
        : "Rendez-vous enregistré dans la file"
    );
    setNewName("");
    setNewPhone("");
    setNewUrgent(false);
    setCreating(false);
  };

  const sourceLabel = (s: string) => {
    if (s === "lbf_care_chat") return lang === "ar" ? "شات LBF Care" : "LBF Care Chat";
    if (s === "lbf_care_voice") return lang === "ar" ? "صوت LBF Care" : "LBF Care Vocal";
    if (s === "reception_desk") return lang === "ar" ? "الاستقبال" : "Accueil RDC";
    return lang === "ar" ? "تقويم الموقع" : "Site Web";
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-taupe absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === "ar"
                ? "ابحث بالاسم، المرجع RDV-LBF، الهاتف أو القسم..."
                : "Rechercher par patient, RDV-LBF, téléphone ou service..."
            }
            className="w-full ps-10 pe-4 py-2.5 rounded-full bg-white border border-taupe/25 text-xs sm:text-sm text-anthracite focus:border-wood outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-ivory-warm border border-taupe/25 text-xs font-medium text-anthracite cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "تصدير CSV" : "Exporter CSV"}</span>
          </button>

          {perms.canManageAppointments && (
            <button
              type="button"
              onClick={() => setCreating((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-semibold cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "موعد جديد" : "Nouveau RDV"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline New Walk-in / Urgent Appointment Form */}
      {creating && (
        <form
          onSubmit={handleCreate}
          className="p-4 sm:p-5 rounded-2xl bg-white border border-wood/35 shadow-sm grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div className="space-y-1">
            <label className="text-[10.5px] font-semibold uppercase text-taupe-dark">
              {lang === "ar" ? "القسم" : "Service"}
            </label>
            <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
              {Object.values(SPECIALTIES).slice(0, 6).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setNewSpec(s.id)}
                  className={`px-2 py-1 rounded-full text-[10.5px] border cursor-pointer ${
                    newSpec === s.id
                      ? "bg-anthracite text-ivory border-anthracite"
                      : "bg-ivory text-anthracite border-taupe/25"
                  }`}
                >
                  {lang === "ar" ? s.name.ar : s.name.fr}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10.5px] font-semibold uppercase text-taupe-dark">
              {lang === "ar" ? "اسم المريض" : "Nom du patient"}
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={lang === "ar" ? "الاسم الكامل" : "Nom complet"}
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-taupe/25 text-xs outline-none focus:border-wood"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10.5px] font-semibold uppercase text-taupe-dark">
              {lang === "ar" ? "الهاتف" : "Téléphone"}
            </label>
            <input
              type="tel"
              dir="ltr"
              required
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="0550 00 00 00"
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-taupe/25 text-xs outline-none focus:border-wood"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10.5px] font-semibold uppercase text-taupe-dark">
              {lang === "ar" ? "اليوم" : "Jour souhaité"}
            </label>
            <input
              type="text"
              value={newDay}
              onChange={(e) => setNewDay(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-taupe/25 text-xs outline-none focus:border-wood"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNewUrgent((u) => !u)}
              className={`px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                newUrgent
                  ? "bg-emergency text-white border-emergency"
                  : "bg-ivory text-ink-muted border-taupe/25"
              }`}
            >
              {lang === "ar" ? "مستعجل" : "Urgent"}
            </button>
            <button
              type="submit"
              className="flex-1 py-2 px-4 rounded-xl bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer"
            >
              {lang === "ar" ? "حفظ" : "Créer"}
            </button>
          </div>
        </form>
      )}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: "all", fr: "Tous", ar: "الكل" },
            { id: "pending", fr: "En attente", ar: "قيد الانتظار" },
            { id: "confirmed", fr: "Confirmés", ar: "مؤكّدة" },
            { id: "checked_in", fr: "Présents", ar: "حاضرون" },
            { id: "completed", fr: "Terminés", ar: "مكتملة" },
            { id: "urgent", fr: "Urgents", ar: "مستعجلة" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              filter === tab.id
                ? "bg-anthracite text-ivory border-anthracite"
                : "bg-white text-anthracite border-taupe/22 hover:border-wood"
            }`}
          >
            {lang === "ar" ? tab.ar : tab.fr}
          </button>
        ))}
      </div>

      {/* Appointments List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-taupe/20 text-center text-sm text-ink-muted">
            {lang === "ar"
              ? "لا توجد مواعيد مطابقة لهذا الفلتر حالياً."
              : "Aucun rendez-vous ne correspond à ce filtre."}
          </div>
        ) : (
          filtered.map((apt) => {
            const waText = encodeURIComponent(
              `Bonjour ${apt.patientName}, LBF Private Hospital Tipaza confirme votre rendez-vous (${apt.reference}) en ${apt.specialtyFr} — ${apt.preferredDay}. Accueil : 0550 87 42 42.`
            );
            const digits = apt.patientPhone.replace(/\D/g, "");
            const waHref = digits
              ? `https://wa.me/${digits.startsWith("0") ? `213${digits.slice(1)}` : digits}?text=${waText}`
              : `https://wa.me/213550874242?text=${waText}`;

            return (
              <div
                key={apt.id}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-taupe/22 shadow-[0_2px_12px_rgba(27,31,38,0.03)] space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-ivory border border-taupe/25 text-anthracite"
                        dir="ltr"
                      >
                        {apt.reference}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${STATUS_BADGE[apt.status].cls}`}
                      >
                        {lang === "ar"
                          ? STATUS_BADGE[apt.status].ar
                          : STATUS_BADGE[apt.status].fr}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-ivory-warm text-taupe-dark text-[10.5px] font-medium">
                        {sourceLabel(apt.source)}
                      </span>
                      {apt.isUrgent && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emergency text-white text-[10.5px] font-semibold">
                          <AlertTriangle className="w-3 h-3" />
                          <span>{lang === "ar" ? "مستعجل" : "Urgent"}</span>
                        </span>
                      )}
                    </div>

                    <h4 className="heading-sans text-sm sm:text-base font-semibold text-anthracite pt-0.5">
                      {apt.patientName}{" "}
                      <span
                        className="text-xs font-normal text-mineral ms-1"
                        dir="ltr"
                      >
                        ({apt.patientPhone})
                      </span>
                    </h4>
                    <p className="text-xs text-ink-muted">
                      <strong className="text-anthracite font-medium">
                        {lang === "ar" ? apt.specialtyAr : apt.specialtyFr}
                      </strong>
                      {apt.doctorName ? ` • ${apt.doctorName}` : ""} •{" "}
                      {apt.preferredDay}{" "}
                      {apt.specificTime ? `(${apt.specificTime})` : ""}
                    </p>
                    {apt.notes && (
                      <p className="text-xs text-taupe-dark italic">
                        « {apt.notes} »
                      </p>
                    )}
                    {apt.clinicalNote && (
                      <div className="mt-1.5 p-2.5 rounded-xl bg-mineral-tint/70 border border-mineral/20 text-xs text-anthracite">
                        <strong className="text-mineral font-semibold">
                          {lang === "ar" ? "ملاحظة الطبيب:" : "Note clinique :"}
                        </strong>{" "}
                        {apt.clinicalNote}
                      </div>
                    )}
                  </div>

                  {/* Action Controls */}
                  {perms.canManageAppointments && (
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {apt.status === "pending" && (
                        <button
                          type="button"
                          onClick={() =>
                            onMutate(
                              "update_appointment",
                              { id: apt.id, status: "confirmed" },
                              lang === "ar"
                                ? `تم تأكيد ${apt.reference}`
                                : `${apt.reference} confirmé`
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{lang === "ar" ? "تأكيد" : "Confirmer"}</span>
                        </button>
                      )}

                      {apt.status === "confirmed" && (
                        <button
                          type="button"
                          onClick={() =>
                            onMutate(
                              "update_appointment",
                              { id: apt.id, status: "checked_in" },
                              lang === "ar"
                                ? `تم تسجيل حضور ${apt.patientName}`
                                : `Check-in validé : ${apt.patientName}`
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-[11px] font-semibold cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{lang === "ar" ? "تسجيل حضور" : "Check-in"}</span>
                        </button>
                      )}

                      {apt.status === "checked_in" && (
                        <button
                          type="button"
                          onClick={() =>
                            onMutate(
                              "update_appointment",
                              { id: apt.id, status: "completed" },
                              lang === "ar"
                                ? "تم إنهاء الاستشارة"
                                : "Consultation terminée"
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-wood hover:bg-wood-dark text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{lang === "ar" ? "إنهاء" : "Terminer"}</span>
                        </button>
                      )}

                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/25 text-anthracite text-[11px] font-medium"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-mineral" />
                        <span>WhatsApp</span>
                      </a>

                      {(staff.role === "doctor" ||
                        staff.role === "cofounder" ||
                        staff.role === "superadmin") && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(
                              editingNoteId === apt.id ? null : apt.id
                            );
                            setNoteDraft(apt.clinicalNote || "");
                          }}
                          className="px-3 py-1.5 rounded-full bg-white hover:bg-ivory border border-taupe/25 text-taupe-dark text-[11px] font-medium cursor-pointer"
                        >
                          {lang === "ar" ? "ملاحظة طبية" : "Note clinique"}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline Doctor Clinical Note Editor */}
                {editingNoteId === apt.id && (
                  <div className="pt-2 border-t border-taupe/15 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder={
                        lang === "ar"
                          ? "اكتب ملاحظة الفحص أو تعليمات المتابعة..."
                          : "Saisir une note clinique ou instruction de suivi..."
                      }
                      className="flex-1 px-3.5 py-2 rounded-xl bg-ivory border border-taupe/25 text-xs outline-none focus:border-wood"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await onMutate(
                          "update_appointment",
                          { id: apt.id, clinicalNote: noteDraft },
                          lang === "ar"
                            ? "تم حفظ الملاحظة الطبية"
                            : "Note clinique enregistrée"
                        );
                        setEditingNoteId(null);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-mineral text-white text-xs font-semibold cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{lang === "ar" ? "حفظ" : "Enregistrer"}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. SCHEDULE & MEDICAL TEAM MODULE
 * ========================================================================== */
export function ScheduleModule({ staff }: ModuleCommonProps) {
  const { lang } = useLanguage();
  const [activeDay, setActiveDay] = useState<DayKey>("jeudi");

  const slots = useMemo(
    () => WEEKLY_SCHEDULE.filter((s) => s.day === activeDay),
    [activeDay]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="heading-sans text-sm font-semibold text-anthracite">
              {lang === "ar"
                ? "جدول الاستشارات الأسبوعي المتزامن مع الموقع"
                : "Planning Hebdomadaire Synchronisé avec le Site Public"}
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              {lang === "ar"
                ? "يوم الخميس يشمل جميع التخصصات الـ 9 بما فيها أمراض الدم من 08:00."
                : "Le jeudi regroupe les 9 spécialités vérifiées dont l'Hématologie dès 08h00."}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DAYS_OF_WEEK.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setActiveDay(d.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                  activeDay === d.key
                    ? "bg-anthracite text-ivory border-anthracite"
                    : "bg-ivory text-anthracite border-taupe/25 hover:border-wood"
                }`}
              >
                {lang === "ar" ? d.label.ar : d.label.fr}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {slots.map((slot) => (
            <div
              key={slot.id}
              className={`p-4 rounded-xl border space-y-1.5 ${
                slot.featured
                  ? "bg-mineral-tint/60 border-mineral/30"
                  : "bg-ivory border-taupe/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-anthracite">
                  {lang === "ar" ? slot.serviceTitle.ar : slot.serviceTitle.fr}
                </p>
                {slot.featured && (
                  <span className="px-2 py-0.5 rounded-full bg-mineral text-white text-[10px] font-semibold">
                    {lang === "ar" ? "مميز" : "Clé"}
                  </span>
                )}
              </div>
              <p className="text-xs text-wood-dark font-medium flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{lang === "ar" ? slot.hours.ar : slot.hours.fr}</span>
              </p>
              <p className="text-[11px] text-ink-muted">
                {lang === "ar" ? slot.location.ar : slot.location.fr}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Medical Team Roster */}
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <h3 className="heading-sans text-sm font-semibold text-anthracite">
          {lang === "ar"
            ? "الطاقم الطبي المعتمد في LBF"
            : "Corps Médical Vérifié — LBF Private Hospital"}
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MEDICAL_TEAM.map((doc) => {
            const isSelf = staff.doctorProfileId === doc.id;
            return (
              <div
                key={doc.id}
                className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                  isSelf
                    ? "bg-ivory-warm border-wood/45"
                    : "bg-ivory border-taupe/20"
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-taupe/20 shrink-0">
                  <SafeImage
                    src={doc.image}
                    alt={lang === "ar" ? doc.name.ar : doc.name.fr}
                    className="w-full h-full object-cover"
                    objectPosition={doc.objectPosition || "center 18%"}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-anthracite truncate">
                    {lang === "ar" ? doc.name.ar : doc.name.fr}
                  </p>
                  <p className="text-[11px] text-wood-dark truncate">
                    {lang === "ar" ? doc.role.ar : doc.role.fr}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] text-mineral font-medium mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-mineral" />
                    <span>{lang === "ar" ? "نشط" : "Actif"}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. BEDS, VIP SUITES & ALVO OPERATING BLOCKS
 * ========================================================================== */
export function BedsAndOrModule({
  snapshot,
  staff,
  onMutate,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const perms = ROLE_DEFINITIONS[staff.role];
  const [floorFilter, setFloorFilter] = useState<"all" | 2 | 3 | 4>("all");

  const rooms = snapshot.rooms.filter((r) =>
    floorFilter === "all" ? true : r.floor === floorFilter
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="heading-sans text-sm font-semibold text-anthracite">
              {lang === "ar"
                ? "لوحة الغرف والأجنحة الفاخرة VIP (الطوابق 2 – 4)"
                : "Tableau des Chambres & Suites Privées VIP (Étages 2 à 4)"}
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              {lang === "ar"
                ? "حدّث حالة أي غرفة أو جناح بنقرة واحدة أو عبر الأوامر الصوتية."
                : "Mettez à jour le statut d'une chambre ou suite VIP en un clic ou par commande vocale."}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", fr: "Tous les étages", ar: "كل الطوابق" },
                { id: 4, fr: "Étage 4 • Suites VIP", ar: "طابق 4 • VIP" },
                { id: 3, fr: "Étage 3 • Hillrom", ar: "طابق 3 • استشفاء" },
                { id: 2, fr: "Étage 2 • Maternité/PMA", ar: "طابق 2 • ولادة/PMA" },
              ] as const
            ).map((f) => (
              <button
                key={String(f.id)}
                type="button"
                onClick={() => setFloorFilter(f.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                  floorFilter === f.id
                    ? "bg-anthracite text-ivory border-anthracite"
                    : "bg-ivory text-anthracite border-taupe/25 hover:border-wood"
                }`}
              >
                {lang === "ar" ? f.ar : f.fr}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {rooms.map((rm) => (
            <div
              key={rm.id}
              className={`p-4 rounded-2xl border space-y-3 ${
                rm.tier === "vip_suite"
                  ? "bg-gradient-to-br from-ivory to-ivory-warm border-wood/30"
                  : "bg-ivory border-taupe/20"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-wood-dark">
                    {lang === "ar" ? `الطابق ${rm.floor}` : `Étage ${rm.floor}`}
                    {rm.tier === "vip_suite" ? " • VIP" : ""}
                  </span>
                  <h4 className="heading-sans text-sm font-semibold text-anthracite">
                    {lang === "ar" ? rm.labelAr : rm.labelFr}
                  </h4>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold ${ROOM_STATUS_META[rm.status].cls}`}
                >
                  {lang === "ar"
                    ? ROOM_STATUS_META[rm.status].ar
                    : ROOM_STATUS_META[rm.status].fr}
                </span>
              </div>

              {(rm.patientInitials || rm.attendingDoctor) && (
                <p className="text-[11px] text-ink-muted">
                  {rm.patientInitials ? `${rm.patientInitials} • ` : ""}
                  {rm.attendingDoctor || ""}
                </p>
              )}

              {perms.canManageBeds && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {(
                    ["available", "occupied", "preparing", "reserved"] as RoomStatus[]
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        onMutate(
                          "update_room",
                          { roomNumber: rm.number, status: st },
                          lang === "ar"
                            ? `تم تحديث الغرفة ${rm.number}`
                            : `Chambre ${rm.number} → ${ROOM_STATUS_META[st].fr}`
                        )
                      }
                      className={`px-2 py-1 rounded-lg text-[10px] font-medium border cursor-pointer transition-colors ${
                        rm.status === st
                          ? "bg-anthracite text-ivory border-anthracite"
                          : "bg-white text-ink-muted border-taupe/20 hover:border-wood"
                      }`}
                    >
                      {lang === "ar"
                        ? ROOM_STATUS_META[st].ar
                        : ROOM_STATUS_META[st].fr}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ALVO Operating Blocks & Delivery Rooms (Floor 1) */}
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <h3 className="heading-sans text-sm font-semibold text-anthracite">
          {lang === "ar"
            ? "برنامج قاعات العمليات ALVO وقاعة الولادة (الطابق 1)"
            : "Programme des Blocs Opératoires ALVO & Maternité (Étage 1)"}
        </h3>
        <div className="grid sm:grid-cols-2 gap-3.5">
          {snapshot.orSchedule.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-xl bg-ivory border border-taupe/20 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-mineral">
                  {lang === "ar" ? c.blockNameAr : c.blockNameFr}
                </span>
                <span className="text-[10.5px] font-mono text-taupe-dark">
                  {c.time}
                </span>
              </div>
              <p className="text-sm font-semibold text-anthracite">
                {lang === "ar" ? c.procedureAr : c.procedureFr}
              </p>
              <p className="text-[11px] text-ink-muted">
                {c.surgeon} • {c.anesthetist}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. CONFIDENTIAL CENTRE PMA PIPELINE (FLOOR 2)
 * ========================================================================== */
export function PmaModule({ snapshot, onMutate }: ModuleCommonProps) {
  const { lang } = useLanguage();
  const stages: { key: PmaStage; fr: string; ar: string }[] = [
    { key: "bilan_initial", fr: "1. Bilan Initial", ar: "1. التقييم الأولي" },
    { key: "protocole", fr: "2. Protocole", ar: "2. البروتوكول" },
    {
      key: "embryologie",
      fr: "3. Embryologie FIV/ICSI",
      ar: "3. مخبر الأجنة FIV/ICSI",
    },
    {
      key: "suivi_grossesse",
      fr: "4. Suivi Grossesse",
      ar: "4. متابعة الحمل",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-anthracite text-ivory border border-champagne/25 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-wood/25 border border-wood/40 text-champagne flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-champagne">
              {lang === "ar"
                ? "مساحة مركز المساعدة على الإنجاب السرية — الطابق الثاني"
                : "Espace Confidentiel Centre PMA & Embryologie — Étage 2"}
            </p>
            <p className="text-[11px] text-ivory/70">
              {lang === "ar"
                ? "دخول معزول للمؤسسين وفريق علم الأجنة فقط (Olympus IX73 • RI Integra 3 • IVFTech)."
                : "Accès strictement cloisonné aux Co-Fondateurs et à l'équipe d'embryologie (Olympus IX73 • IVFTech)."}
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {stages.map((st, idx) => {
          const items = snapshot.pmaCases.filter((c) => c.stage === st.key);
          const nextStage = stages[idx + 1]?.key;
          return (
            <div
              key={st.key}
              className="rounded-2xl bg-white border border-taupe/22 p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-taupe/15 pb-2.5">
                <h4 className="text-xs font-semibold text-anthracite">
                  {lang === "ar" ? st.ar : st.fr}
                </h4>
                <span className="w-6 h-6 rounded-full bg-ivory-warm text-wood-dark text-[11px] font-semibold flex items-center justify-center">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-ivory border border-taupe/20 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-[11px] font-semibold text-mineral"
                        dir="ltr"
                      >
                        {item.code}
                      </span>
                      {item.cryoStored && (
                        <span className="px-2 py-0.5 rounded-full bg-wood/15 text-wood-dark text-[9.5px] font-semibold">
                          Cryo
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-anthracite">
                      {item.coupleInitials}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {lang === "ar" ? item.protocolAr : item.protocolFr}
                    </p>
                    <p className="text-[10.5px] text-wood-dark font-medium">
                      {lang === "ar"
                        ? item.nextMilestoneAr
                        : item.nextMilestoneFr}
                    </p>
                    <p className="text-[10px] text-taupe-dark">
                      {item.leadDoctor} • {item.embryologist}
                    </p>
                    {nextStage && (
                      <button
                        type="button"
                        onClick={() =>
                          onMutate(
                            "update_pma_stage",
                            { code: item.code, stage: nextStage },
                            lang === "ar"
                              ? `تم نقل ${item.code} للمرحلة التالية`
                              : `${item.code} avancé à l'étape suivante`
                          )
                        }
                        className="w-full py-1.5 rounded-lg bg-white hover:bg-anthracite hover:text-ivory border border-taupe/25 text-[10.5px] font-medium transition-colors cursor-pointer"
                      >
                        {lang === "ar" ? "نقل للمرحلة التالية ←" : "Étape suivante →"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. DIAGNOSTIC PLATEAU (LEVEL -1) & HOSPITAL PHARMACY
 * ========================================================================== */
export function DiagnosticModule({
  snapshot,
  staff,
  onMutate,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const canPublish =
    ROLE_DEFINITIONS[staff.role].canPublishReports ||
    staff.role === "superadmin";
  const [creating, setCreating] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [category, setCategory] = useState<"lab" | "radiology">("radiology");
  const [examTitle, setExamTitle] = useState("");
  const [birthDate, setBirthDate] = useState("1990-05-15");

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    await onMutate(
      "create_report",
      {
        patientName: patientName.trim(),
        category,
        birthDate,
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
      lang === "ar"
        ? "تم نشر التقرير فوراً على فضاء المريض"
        : "Rapport publié et débloqué sur l'Espace Patient"
    );
    setPatientName("");
    setExamTitle("");
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      {/* Results Publisher */}
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="heading-sans text-sm font-semibold text-anthracite flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-mineral" />
              <span>
                {lang === "ar"
                  ? "ناشر نتائج المخبر والأشعة Siemens (الطابق -1)"
                  : "Publication des Résultats Labo & Scanner Siemens (Niveau -1)"}
              </span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              {lang === "ar"
                ? "أي تقرير يتم نشره هنا يصبح قابلاً للفتح فوراً برمزه في فضاء المريض على الموقع العام."
                : "Tout rapport publié ici est immédiatement déblocable par son code dans l'Espace Patient du site public."}
            </p>
          </div>

          {canPublish && (
            <button
              type="button"
              onClick={() => setCreating((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {lang === "ar" ? "إصدار تقرير جديد" : "Publier un rapport"}
              </span>
            </button>
          )}
        </div>

        {creating && (
          <form
            onSubmit={handleCreateReport}
            className="p-4 rounded-xl bg-ivory border border-mineral/25 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
          >
            <div className="space-y-1">
              <label className="text-[10.5px] font-semibold text-taupe-dark">
                {lang === "ar" ? "اسم المريض" : "Patient"}
              </label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-taupe/25 text-xs outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10.5px] font-semibold text-taupe-dark">
                {lang === "ar" ? "النوع" : "Catégorie"}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategory("radiology")}
                  className={`py-2 rounded-xl text-xs border cursor-pointer ${
                    category === "radiology"
                      ? "bg-anthracite text-ivory border-anthracite"
                      : "bg-white text-anthracite border-taupe/25"
                  }`}
                >
                  {lang === "ar" ? "أشعة / سكانير" : "Radiologie"}
                </button>
                <button
                  type="button"
                  onClick={() => setCategory("lab")}
                  className={`py-2 rounded-xl text-xs border cursor-pointer ${
                    category === "lab"
                      ? "bg-anthracite text-ivory border-anthracite"
                      : "bg-white text-anthracite border-taupe/25"
                  }`}
                >
                  {lang === "ar" ? "مخبر" : "Laboratoire"}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10.5px] font-semibold text-taupe-dark">
                {lang === "ar" ? "عنوان الفحص" : "Intitulé de l'examen"}
              </label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Scanner / Bilan..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-taupe/25 text-xs outline-none"
              />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                placeholder="YYYY-MM-DD"
                className="w-28 px-2.5 py-2 rounded-xl bg-white border border-taupe/25 text-xs outline-none"
              />
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-xl bg-mineral text-white text-xs font-semibold cursor-pointer"
              >
                {lang === "ar" ? "نشر الآن" : "Publier"}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {snapshot.diagnosticReports.map((rep) => (
            <div
              key={rep.id}
              className="p-4 rounded-xl bg-ivory border border-taupe/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-taupe/25 text-anthracite"
                    dir="ltr"
                  >
                    {rep.accessCode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-mineral">
                    {rep.category === "radiology" ? (
                      <ScanLine className="w-3.5 h-3.5" />
                    ) : (
                      <FlaskConical className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {rep.category === "radiology"
                        ? lang === "ar"
                          ? "الأشعة"
                          : "Radiologie"
                        : lang === "ar"
                        ? "المخبر"
                        : "Biologie"}
                    </span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      rep.status === "published"
                        ? "bg-mineral-tint text-mineral"
                        : rep.status === "validated"
                        ? "bg-wood/15 text-wood-dark"
                        : "bg-stone text-taupe-dark"
                    }`}
                  >
                    {rep.status === "published"
                      ? lang === "ar"
                        ? "منشور بفضاء المريض"
                        : "Publié (Espace Patient)"
                      : rep.status === "validated"
                      ? lang === "ar"
                        ? "معتمد"
                        : "Validé"
                      : lang === "ar"
                      ? "مسودة"
                      : "Brouillon"}
                  </span>
                </div>
                <p className="text-sm font-semibold text-anthracite">
                  {rep.patientName} —{" "}
                  {lang === "ar" ? rep.examTitleAr : rep.examTitleFr}
                </p>
                <p className="text-xs text-ink-muted">
                  {lang === "ar" ? rep.summaryAr : rep.summaryFr}
                </p>
              </div>

              {canPublish && rep.status !== "published" && (
                <button
                  type="button"
                  onClick={() =>
                    onMutate(
                      "publish_report",
                      { id: rep.id, status: "published" },
                      lang === "ar"
                        ? `تم نشر ${rep.accessCode} على فضاء المريض`
                        : `${rep.accessCode} publié sur Espace Patient`
                    )
                  }
                  className="shrink-0 px-4 py-2 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer"
                >
                  {lang === "ar" ? "نشر لفضاء المريض" : "Publier en ligne"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Hospital Pharmacy Stock Monitor */}
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <h3 className="heading-sans text-sm font-semibold text-anthracite flex items-center gap-2">
          <Pill className="w-4 h-4 text-wood-dark" />
          <span>
            {lang === "ar"
              ? "الصيدلية الاستشفائية — مراقبة المخزون الحرج (د. الساحلي ياسمين)"
              : "Pharmacie Hospitalière — Suivi des Stocks Critiques (Dr. Essaheli Yasmine)"}
          </span>
        </h3>

        <div className="grid sm:grid-cols-2 gap-3">
          {snapshot.pharmacyStock.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-ivory border border-taupe/20 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-anthracite truncate">
                  {lang === "ar" ? item.nameAr : item.nameFr}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {lang === "ar" ? item.categoryAr : item.categoryFr} • Exp{" "}
                  {item.expiry}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    item.status === "critical"
                      ? "bg-emergency text-white"
                      : item.status === "low"
                      ? "bg-wood/20 text-wood-dark"
                      : "bg-mineral-tint text-mineral"
                  }`}
                >
                  {item.quantity} {item.unit}
                </span>
                {canPublish && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onMutate("update_pharmacy", { id: item.id, delta: -1 })
                      }
                      className="w-7 h-7 rounded-lg bg-white border border-taupe/25 text-xs font-bold cursor-pointer hover:border-wood"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onMutate("update_pharmacy", { id: item.id, delta: 5 })
                      }
                      className="w-7 h-7 rounded-lg bg-white border border-taupe/25 text-xs font-bold cursor-pointer hover:border-mineral"
                    >
                      +5
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. WEBSITE CMS & REPUTATION MODULE
 * ========================================================================== */
export function CmsModule({ snapshot, onMutate }: ModuleCommonProps) {
  const { lang } = useLanguage();
  const [enabled, setEnabled] = useState(
    snapshot.cmsSettings.announcementEnabled
  );
  const [annFr, setAnnFr] = useState(snapshot.cmsSettings.announcementFr);
  const [annAr, setAnnAr] = useState(snapshot.cmsSettings.announcementAr);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="heading-sans text-sm font-semibold text-anthracite flex items-center gap-2">
              <Globe className="w-4 h-4 text-mineral" />
              <span>
                {lang === "ar"
                  ? "إدارة شريط الإعلانات والمحتوى العام للموقع"
                  : "Gestion des Annonces & Paramètres du Site Public"}
              </span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              {lang === "ar"
                ? "تحكّم بالرسائل التوجيهية وملاحظات جدول الاستشارات دون الحاجة لتعديل الكود."
                : "Pilotez les annonces urgentes et les mentions cliniques affichées aux patients."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEnabled((v) => !v)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
              enabled
                ? "bg-mineral text-white border-mineral"
                : "bg-ivory text-taupe-dark border-taupe/25"
            }`}
          >
            {enabled
              ? lang === "ar"
                ? "الشريط مفعّل"
                : "Bannière active"
              : lang === "ar"
              ? "الشريط متوقف"
              : "Bannière inactive"}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-taupe-dark">
              Annonce (Français)
            </label>
            <textarea
              rows={3}
              value={annFr}
              onChange={(e) => setAnnFr(e.target.value)}
              className="w-full p-3 rounded-xl bg-ivory border border-taupe/25 text-xs outline-none focus:border-wood"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-taupe-dark">
              الإعلان (بالعربية)
            </label>
            <textarea
              rows={3}
              dir="rtl"
              value={annAr}
              onChange={(e) => setAnnAr(e.target.value)}
              className="w-full p-3 rounded-xl bg-ivory border border-taupe/25 text-xs outline-none focus:border-wood"
            />
          </div>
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
              lang === "ar"
                ? "تم حفظ إعدادات الموقع العام"
                : "Paramètres publics enregistrés"
            )
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-semibold cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{lang === "ar" ? "حفظ التغييرات" : "Enregistrer"}</span>
        </button>
      </div>

      {/* Reputation Monitor */}
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-wood-dark flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-wood text-wood" />
            <span>Google Maps • LBF Private Hospital Tipaza</span>
          </p>
          <p className="text-sm font-semibold text-anthracite">
            {lang === "ar"
              ? "8 تقييمات حقيقية موثّقة منشورة على الموقع"
              : "8 avis patients authentiques vérifiés publiés sur le site"}
          </p>
          <p className="text-xs text-ink-muted">
            Soumia Mezouani, Chakib Brahmi, Nadjet Bch, Dounia Lydia, Yasmine Yasmine, Farouk Bouch, El Laho Rabi, Redha Tachi.
          </p>
        </div>
        <span className="px-4 py-2 rounded-full bg-mineral-tint text-mineral text-xs font-semibold shrink-0">
          5.0 / 5 ★
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. USERS, RBAC MATRIX & SECURITY AUDIT TRAIL
 * ========================================================================== */
export function SecurityModule({
  snapshot,
  staff,
  tursoConnected,
  onMutate,
}: ModuleCommonProps) {
  const { lang } = useLanguage();
  const canManageUsers = ROLE_DEFINITIONS[staff.role].canManageUsers;

  return (
    <div className="space-y-6">
      {/* Infrastructure & Database Status Banner */}
      <div className="p-4 rounded-2xl bg-white border border-taupe/22 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-mineral-tint text-mineral flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-semibold text-anthracite">
              {lang === "ar"
                ? "أمان الجلسات وتخزين البيانات"
                : "Sécurité des Sessions & Persistance Cloud"}
            </p>
            <p className="text-[11px] text-ink-muted">
              {tursoConnected
                ? lang === "ar"
                  ? "متصل مباشرة بقاعدة بيانات Turso Cloud مع توقيع HttpOnly HMAC-SHA256."
                  : "Connecté en temps réel à Turso Cloud SQL + cookies signés HttpOnly HMAC-SHA256."
                : lang === "ar"
                ? "توقيع HttpOnly HMAC-SHA256 نشط — جاهز للربط الفوري بـ Turso Cloud بمجرد تعيين TURSO_DATABASE_URL و TURSO_AUTH_TOKEN."
                : "Sessions HttpOnly HMAC-SHA256 actives — prêt pour persistance Turso Cloud dès l'ajout de TURSO_DATABASE_URL & TURSO_AUTH_TOKEN."}
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
            tursoConnected
              ? "bg-mineral text-white"
              : "bg-wood/15 text-wood-dark"
          }`}
        >
          {tursoConnected
            ? "Turso Cloud • Live"
            : lang === "ar"
            ? "جاهز لربط Turso"
            : "Turso Ready"}
        </span>
      </div>

      {/* Staff Accounts Table */}
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-4">
        <h3 className="heading-sans text-sm font-semibold text-anthracite">
          {lang === "ar"
            ? "حسابات الطاقم وصلاحيات الأدوار (RBAC)"
            : "Comptes Professionnels & Matrice RBAC"}
        </h3>

        <div className="divide-y divide-taupe/15">
          {snapshot.staffAccounts.map((acc) => {
            const def = ROLE_DEFINITIONS[acc.role];
            return (
              <div
                key={acc.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-anthracite">
                    {lang === "ar" ? acc.nameAr : acc.nameFr}{" "}
                    <span className="font-normal text-taupe-dark" dir="ltr">
                      ({acc.email})
                    </span>
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {lang === "ar" ? def.labelAr : def.labelFr} •{" "}
                    {lang === "ar" ? acc.floorAr : acc.floorFr}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                      acc.active
                        ? "bg-mineral-tint text-mineral"
                        : "bg-red-50 text-emergency"
                    }`}
                  >
                    {acc.active
                      ? lang === "ar"
                        ? "نشط"
                        : "Actif"
                      : lang === "ar"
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
                          lang === "ar"
                            ? "تم تحديث حالة الحساب"
                            : "Statut du compte mis à jour"
                        )
                      }
                      className="px-3 py-1 rounded-full bg-ivory hover:bg-anthracite hover:text-ivory border border-taupe/25 text-[11px] font-medium cursor-pointer transition-colors"
                    >
                      {acc.active
                        ? lang === "ar"
                          ? "تعليق"
                          : "Suspendre"
                        : lang === "ar"
                        ? "تفعيل"
                        : "Activer"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Immutable Audit Trail */}
      <div className="rounded-2xl bg-white border border-taupe/22 p-5 space-y-3.5">
        <h3 className="heading-sans text-sm font-semibold text-anthracite">
          {lang === "ar"
            ? "سجل التدقيق الأمني (Audit Trail)"
            : "Journal d'Audit Sécurité & Actions IA"}
        </h3>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {snapshot.auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-ivory border border-taupe/18 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <p className="font-medium text-anthracite">
                  {lang === "ar" ? log.actionAr : log.actionFr}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {log.actorName} •{" "}
                  <span className="font-mono text-mineral" dir="ltr">
                    {log.target}
                  </span>
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 self-start sm:self-center ${
                  log.severity === "critical"
                    ? "bg-emergency text-white"
                    : log.severity === "sensitive"
                    ? "bg-wood/20 text-wood-dark"
                    : "bg-white border border-taupe/25 text-taupe-dark"
                }`}
              >
                {log.severity}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
