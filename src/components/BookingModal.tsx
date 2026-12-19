"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Check,
  Calendar,
  Clock,
  Phone,
  Copy,
  MessageCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  UserCheck,
  CalendarPlus,
  Info,
  Sun,
  Sunset,
  User,
  FileText,
  Building2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  HOSPITAL_INFO,
  SPECIALTIES,
  WEEKLY_SCHEDULE,
  getPractitionersForSpecialty,
  type DayKey,
  type SpecialtyId,
} from "@/data/hospitalData";
import { LbfLogo } from "./LbfLogo";
import { SafeImage } from "./SafeImage";
import {
  APPLE_EASE,
  SegmentedTabPill,
  acquireScrollLock,
  releaseScrollLock,
} from "./MotionPrimitives";
import {
  LbfCalendarPicker,
  formatReadableDate,
  findEarliestAllowedDate,
} from "./LbfCalendarPicker";
import type { LiveBookingPatch } from "@/lib/conciergeActions";

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  initialSpecialtyId?: SpecialtyId;
  initialDay?: DayKey;
  initialDoctorId?: string;
  initialNote?: string;
  livePatch?: LiveBookingPatch | null;
}

const DAY_KEY_TO_JS_DAY: Record<DayKey, number> = {
  dimanche: 0,
  lundi: 1,
  mardi: 2,
  mercredi: 3,
  jeudi: 4,
  vendredi: 5,
  samedi: 6,
};

function formatAlgiersIsoDate(d: Date): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Algiers",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(d);
    const y = parts.find((p) => p.type === "year")?.value || "2026";
    const m = parts.find((p) => p.type === "month")?.value || "01";
    const day = parts.find((p) => p.type === "day")?.value || "01";
    return `${y}-${m}-${day}`;
  } catch {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
}

function getAlgiersWeekday(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return 4;
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

function getAllowedWeekdaysForSpecialty(specialtyId: SpecialtyId): number[] {
  if (
    specialtyId === "urgences" ||
    specialtyId === "radiologie" ||
    specialtyId === "biologie" ||
    specialtyId === "gynecologie" ||
    specialtyId === "pediatrie"
  ) {
    return [0, 1, 2, 3, 4, 5, 6];
  }
  const set = new Set<number>();
  for (const slot of WEEKLY_SCHEDULE) {
    if (slot.specialtyId === specialtyId) {
      set.add(DAY_KEY_TO_JS_DAY[slot.day]);
    }
  }
  return set.size > 0 ? Array.from(set).sort() : [0, 1, 2, 3, 4];
}

function getNextDateForDay(
  dayKey?: DayKey,
  allowedWeekdays?: number[]
): string {
  const todayStr = formatAlgiersIsoDate(new Date());
  if (!dayKey) {
    return findEarliestAllowedDate(todayStr, allowedWeekdays);
  }
  const todayWeekday = getAlgiersWeekday(todayStr);
  const [y, m, d] = todayStr.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const desired = DAY_KEY_TO_JS_DAY[dayKey];
  const diff = (desired - todayWeekday + 7) % 7 || 7;
  target.setUTCDate(target.getUTCDate() + diff);
  return formatAlgiersIsoDate(target);
}

function generateReference(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `RDV-LBF-${randomDigits}`;
}

export function BookingModal({
  open,
  onClose,
  initialSpecialtyId,
  initialDay,
  initialDoctorId,
  initialNote,
  livePatch,
}: BookingModalProps) {
  const { lang, t } = useLanguage();
  const specialtyList = useMemo(() => Object.values(SPECIALTIES), []);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyId>(
    initialSpecialtyId || "pma"
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    initialDoctorId || "any"
  );
  const [date, setDate] = useState<string>(() =>
    getNextDateForDay(
      initialDay,
      getAllowedWeekdaysForSpecialty(initialSpecialtyId || "pma")
    )
  );
  const [period, setPeriod] = useState<"morning" | "afternoon">("morning");
  const [specificSlot, setSpecificSlot] = useState<string>("09:00");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [bookingRef, setBookingRef] = useState("");
  const [copied, setCopied] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [liveSyncNotice, setLiveSyncNotice] = useState(false);
  const lastAppliedSeqRef = React.useRef<number>(0);

  const availableDoctors = useMemo(
    () => getPractitionersForSpecialty(selectedSpecialty),
    [selectedSpecialty]
  );

  const allowedWeekdays = useMemo(
    () => getAllowedWeekdaysForSpecialty(selectedSpecialty),
    [selectedSpecialty]
  );

  const todayIso = useMemo(() => formatAlgiersIsoDate(new Date()), []);

  useEffect(() => {
    if (!open) return;
    acquireScrollLock();
    const nextSpec = initialSpecialtyId || "pma";
    const docs = getPractitionersForSpecialty(nextSpec);
    const validDoc =
      initialDoctorId && docs.some((d) => d.id === initialDoctorId)
        ? initialDoctorId
        : "any";
    const nextAllowed = getAllowedWeekdaysForSpecialty(nextSpec);
    const resolvedDay: DayKey | undefined =
      initialDay || (nextSpec === "hematologie" ? "jeudi" : undefined);
    setStep(1);
    setSelectedSpecialty(nextSpec);
    setSelectedDoctorId(validDoc);
    setDate(getNextDateForDay(resolvedDay, nextAllowed));
    setPeriod("morning");
    setSpecificSlot(nextSpec === "hematologie" ? "08:30" : "09:00");
    setNotes(initialNote || "");
    setValidationError(null);
    setCopied(false);
    return () => {
      releaseScrollLock();
    };
  }, [open, initialSpecialtyId, initialDay, initialDoctorId, initialNote]);

  // Apply real-time voice/AI co-pilot updates smoothly while the user watches
  useEffect(() => {
    if (!open || !livePatch || livePatch.seq === lastAppliedSeqRef.current) {
      return;
    }
    lastAppliedSeqRef.current = livePatch.seq;

    const nextSpec = livePatch.specialtyId || selectedSpecialty;
    if (livePatch.specialtyId) {
      setSelectedSpecialty(livePatch.specialtyId);
      const docs = getPractitionersForSpecialty(livePatch.specialtyId);
      if (livePatch.doctorId && docs.some((d) => d.id === livePatch.doctorId)) {
        setSelectedDoctorId(livePatch.doctorId);
      } else if (!docs.some((d) => d.id === selectedDoctorId)) {
        setSelectedDoctorId("any");
      }
      const nextAllowed = getAllowedWeekdaysForSpecialty(livePatch.specialtyId);
      if (livePatch.day) {
        setDate(getNextDateForDay(livePatch.day, nextAllowed));
      } else if (livePatch.specialtyId === "hematologie") {
        setDate(getNextDateForDay("jeudi", [4]));
      } else {
        setDate(getNextDateForDay(undefined, nextAllowed));
      }
    } else {
      if (livePatch.doctorId) {
        setSelectedDoctorId(livePatch.doctorId);
      }
      if (livePatch.day) {
        setDate(
          getNextDateForDay(
            livePatch.day,
            getAllowedWeekdaysForSpecialty(nextSpec)
          )
        );
      }
    }

    if (livePatch.period) {
      setPeriod(livePatch.period);
      if (!livePatch.specificSlot) {
        setSpecificSlot(
          livePatch.period === "afternoon"
            ? "14:00"
            : nextSpec === "hematologie"
            ? "08:30"
            : "09:00"
        );
      }
    }
    if (livePatch.specificSlot) {
      setSpecificSlot(livePatch.specificSlot);
    }
    if (typeof livePatch.patientName === "string") {
      setFullName(livePatch.patientName);
    }
    if (typeof livePatch.patientPhone === "string") {
      setPhone(livePatch.patientPhone);
    }
    if (typeof livePatch.notes === "string") {
      setNotes(livePatch.notes);
    }
    if (typeof livePatch.urgent === "boolean") {
      setUrgent(livePatch.urgent);
    }

    setValidationError(null);

    if (livePatch.confirmNow) {
      setBookingRef(livePatch.reference || generateReference());
      setStep(4);
    } else if (livePatch.targetStep) {
      setStep(livePatch.targetStep);
    }

    setLiveSyncNotice(true);
    const timer = window.setTimeout(() => setLiveSyncNotice(false), 2600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, livePatch]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleSpecialtyChange = (specId: SpecialtyId) => {
    setSelectedSpecialty(specId);
    const docs = getPractitionersForSpecialty(specId);
    if (!docs.some((d) => d.id === selectedDoctorId)) {
      setSelectedDoctorId("any");
    }
    const nextAllowed = getAllowedWeekdaysForSpecialty(specId);
    const currentWd = getAlgiersWeekday(date);
    if (!nextAllowed.includes(currentWd)) {
      setDate(findEarliestAllowedDate(todayIso, nextAllowed));
    }
    if (specId === "hematologie") {
      setDate(getNextDateForDay("jeudi", [4]));
      setPeriod("morning");
      setSpecificSlot("08:30");
    }
  };

  const selectedDoctor = useMemo(
    () => availableDoctors.find((d) => d.id === selectedDoctorId) || null,
    [availableDoctors, selectedDoctorId]
  );

  const morningSlots = [
    "08:30",
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
  ];
  const afternoonSlots = [
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
  ];
  const activeSlots = period === "morning" ? morningSlots : afternoonSlots;

  const currentSpec = SPECIALTIES[selectedSpecialty];
  const readableDate = useMemo(
    () => formatReadableDate(date, lang),
    [date, lang]
  );

  const periodLabel =
    period === "morning"
      ? lang === "ar"
        ? "الفترة الصباحية"
        : "Matin"
      : lang === "ar"
      ? "الفترة المسائية"
      : "Après-midi";

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || phone.trim().length < 8) {
      setValidationError(
        lang === "ar"
          ? "يرجى إدخال الاسم الكامل ورقم هاتف صالح لتأكيد الطلب."
          : "Veuillez renseigner votre nom complet et un numéro de téléphone valide."
      );
      return;
    }
    setValidationError(null);
    const ref = generateReference();
    setBookingRef(ref);
    setStep(4);

    // Sync live booking into Admin Command Center (/admin)
    void fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reference: ref,
        specialtyId: selectedSpecialty,
        doctorId: selectedDoctor?.id,
        doctorName: selectedDoctor?.name.fr,
        preferredDay: readableDate,
        timeSlot: period,
        specificTime: specificSlot,
        patientName: fullName.trim(),
        patientPhone: phone.trim(),
        notes: notes.trim() || undefined,
        isUrgent: urgent,
        source: "website_modal",
      }),
    }).catch(() => {});

    try {
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("lbf-hospital-sync");
        ch.postMessage({ type: "new_public_booking", reference: ref });
        ch.close();
      }
    } catch {
      // Ignore BroadcastChannel errors
    }
  };

  const summaryText = useMemo(() => {
    const docLine = selectedDoctor
      ? lang === "ar"
        ? `\nالطبيب المختار: ${t(selectedDoctor.name)}`
        : `\nPraticien souhaité : ${t(selectedDoctor.name)}`
      : "";

    if (lang === "ar") {
      return `طلب موعد — المؤسسة الاستشفائية الخاصة LBF (تيبازة)\nالمرجع: ${bookingRef}\nالقسم: ${t(
        currentSpec.name
      )}${docLine}\nالتاريخ: ${readableDate} (${periodLabel} - ${specificSlot})\nالمريض: ${fullName}\nالهاتف: ${phone}${
        urgent ? "\nملاحظة: طلب مستعجل" : ""
      }${notes ? `\nتفاصيل إضافية: ${notes}` : ""}`;
    }
    return `Demande de Rendez-vous — LBF Private Hospital (Tipaza)\nRéférence : ${bookingRef}\nService : ${t(
      currentSpec.name
    )}${docLine}\nDate souhaitée : ${readableDate} (${periodLabel} - ${specificSlot})\nPatient : ${fullName}\nTéléphone : ${phone}${
      urgent ? "\nPriorité : Demande urgente" : ""
    }${notes ? `\nNotes : ${notes}` : ""}`;
  }, [
    lang,
    bookingRef,
    currentSpec.name,
    selectedDoctor,
    t,
    readableDate,
    periodLabel,
    specificSlot,
    fullName,
    phone,
    urgent,
    notes,
  ]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadIcs = () => {
    const [y, m, d] = date.split("-");
    const [hh, mm] = specificSlot.split(":");
    if (!y || !m || !d || !hh || !mm) return;
    const pad = (n: number) => String(n).padStart(2, "0");
    const startMins = parseInt(hh, 10) * 60 + parseInt(mm, 10);
    const endMins = startMins + 30;
    const endH = pad(Math.floor(endMins / 60));
    const endM = pad(endMins % 60);
    const dtStart = `${y}${m}${d}T${hh}${mm}00`;
    const dtEnd = `${y}${m}${d}T${endH}${endM}00`;
    const stamp =
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const summary = `LBF Private Hospital — ${t(currentSpec.name)}${
      selectedDoctor ? ` (${t(selectedDoctor.name)})` : ""
    }`;
    const desc = summaryText.replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//LBF Private Hospital Tipaza//RDV//FR",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${bookingRef}@lebeaufraisier.dz`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Africa/Algiers:${dtStart}`,
      `DTEND;TZID=Africa/Algiers:${dtEnd}`,
      `SUMMARY:${summary}`,
      "LOCATION:LBF Private Hospital, Ilot n° 264, Lot n° 10, Tipaza 42000, Algérie",
      `DESCRIPTION:${desc}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${bookingRef || "RDV-LBF"}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = `https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=${encodeURIComponent(
    summaryText
  )}`;

  const stepLabels: { num: 1 | 2 | 3 | 4; label: { fr: string; ar: string } }[] =
    [
      { num: 1, label: { fr: "Service & Praticien", ar: "القسم والطبيب" } },
      { num: 2, label: { fr: "Date & Créneau", ar: "التاريخ والوقت" } },
      { num: 3, label: { fr: "Patient", ar: "معلومات المريض" } },
      { num: 4, label: { fr: "Confirmation", ar: "التأكيد" } },
    ];

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 h-[100dvh] z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden overscroll-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E1116]/76 backdrop-blur-sm touch-none overscroll-none"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: APPLE_EASE }}
            className="relative z-10 w-full max-w-3xl bg-ivory text-anthracite rounded-3xl shadow-[0_32px_90px_rgba(14,17,22,0.42)] border border-taupe/25 overflow-hidden overscroll-none max-h-[90dvh] flex flex-col"
          >
            {/* Architectural Obsidian Header */}
            <div className="relative px-6 py-5 bg-anthracite text-ivory flex items-center justify-between gap-4 overflow-hidden shrink-0 touch-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 85% 20%, rgba(45, 76, 80, 0.55), transparent 55%), radial-gradient(circle at 12% 90%, rgba(156, 126, 99, 0.3), transparent 50%)",
                }}
              />
              <div className="relative z-10">
                <p className="text-[10.5px] uppercase tracking-[0.2em] text-champagne">
                  {lang === "ar"
                    ? "المؤسسة الاستشفائية الخاصة LBF • تيبازة"
                    : "LBF Private Hospital • Tipaza"}
                </p>
                <h2
                  id="booking-modal-title"
                  className="editorial-serif text-2xl sm:text-[30px] leading-tight mt-0.5"
                >
                  {lang === "ar" ? "حجز موعد طبي" : "Prendre Rendez-vous"}
                </h2>
              </div>

              <div className="relative z-10 flex items-center gap-2.5">
                <AnimatePresence>
                  {liveSyncNotice && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.92, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mineral/35 border border-[#7AB3B8]/45 text-[11px] font-medium text-champagne"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7AB3B8] animate-pulse" />
                      <span>
                        {lang === "ar"
                          ? "تحديث مباشر • مساعد LBF"
                          : "LBF Care • Mis à jour"}
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-ivory flex items-center justify-center cursor-pointer transition-colors"
                  aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Interactive Stepper + Animated Progress Hairline */}
            <div className="relative bg-white border-b border-taupe/18 shrink-0 touch-none">
              <div className="px-5 sm:px-6 py-3.5 grid grid-cols-4 gap-2">
                {stepLabels.map((s) => {
                  const done = step > s.num;
                  const active = step === s.num;
                  const clickable = done && step < 4;
                  return (
                    <button
                      key={s.num}
                      type="button"
                      disabled={!clickable}
                      onClick={() => clickable && setStep(s.num)}
                      className={`flex items-center gap-2 text-xs text-start transition-opacity ${
                        clickable ? "cursor-pointer hover:opacity-80" : "cursor-default"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center font-semibold shrink-0 text-[11px] transition-colors ${
                          done
                            ? "bg-mineral text-ivory"
                            : active
                            ? "bg-anthracite text-ivory ring-4 ring-anthracite/10"
                            : "bg-stone text-taupe-dark"
                        }`}
                      >
                        {done ? (
                          <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                        ) : (
                          s.num
                        )}
                      </span>
                      <span
                        className={`truncate hidden sm:inline ${
                          active
                            ? "font-semibold text-anthracite"
                            : done
                            ? "font-medium text-mineral"
                            : "text-ink-muted"
                        }`}
                      >
                        {t(s.label)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="h-[2px] w-full bg-stone overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-mineral via-wood to-champagne"
                  initial={false}
                  animate={{ width: `${(step / 4) * 100}%` }}
                  transition={{ duration: 0.3, ease: APPLE_EASE }}
                />
              </div>
            </div>

            {/* Live Selection Context Ribbon on Steps 2 & 3 */}
            {(step === 2 || step === 3) && (
              <div className="px-5 sm:px-6 py-2.5 bg-stone/65 border-b border-taupe/16 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-anthracite shrink-0 touch-none">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-mineral" strokeWidth={1.5} />
                  <span>{t(currentSpec.name)}</span>
                </span>
                {selectedDoctor && (
                  <span className="inline-flex items-center gap-1.5 text-ink-muted">
                    <span className="text-taupe">•</span>
                    <span>{t(selectedDoctor.name)}</span>
                  </span>
                )}
                {step === 3 && (
                  <span className="inline-flex items-center gap-1.5 text-mineral font-medium ms-auto">
                    <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{readableDate}</span>
                    <span>·</span>
                    <span dir="ltr">{specificSlot}</span>
                  </span>
                )}
              </div>
            )}

            {/* Animated Step Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-5 sm:p-6">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="booking-step-1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: APPLE_EASE }}
                    className="space-y-6"
                  >
                    <div className="space-y-3">
                      <div>
                        <h3 className="heading-sans text-base font-semibold text-anthracite">
                          {lang === "ar"
                            ? "1. اختر التخصص أو القسم الطبي"
                            : "1. Choisissez le département ou la spécialité"}
                        </h3>
                        <p className="text-xs text-ink-muted mt-0.5">
                          {lang === "ar"
                            ? "اضغط على القسم المطلوب، ثم اختر الطبيب المفضّل أدناه إن رغبت."
                            : "Sélectionnez le service souhaité, puis choisissez votre praticien si vous le souhaitez."}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {specialtyList.map((spec) => {
                          const active = spec.id === selectedSpecialty;
                          return (
                            <button
                              key={spec.id}
                              type="button"
                              onClick={() => handleSpecialtyChange(spec.id)}
                              className={`text-start p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-2.5 ${
                                active
                                  ? "bg-white border-mineral ring-1 ring-mineral/35 shadow-[0_6px_20px_rgba(45,76,80,0.08)]"
                                  : "bg-white/75 border-taupe/20 hover:border-taupe/50 hover:bg-white"
                              }`}
                            >
                              <div className="space-y-0.5 min-w-0">
                                <p className="text-xs sm:text-[13px] font-semibold text-anthracite leading-snug">
                                  {t(spec.name)}
                                </p>
                                <p className="text-[11px] text-taupe-dark truncate">
                                  {t(spec.floor)}
                                </p>
                              </div>
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                  active
                                    ? "bg-mineral border-mineral text-ivory"
                                    : "border-taupe/40"
                                }`}
                              >
                                {active && (
                                  <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Direct Doctor Selection */}
                    {availableDoctors.length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-taupe/18">
                        <div className="flex items-center gap-2">
                          <UserCheck
                            className="w-4 h-4 text-mineral"
                            strokeWidth={1.5}
                          />
                          <h4 className="heading-sans text-xs sm:text-[13px] font-semibold text-anthracite">
                            {lang === "ar"
                              ? "اختر الطبيب المفضّل (اختياري)"
                              : "Praticien souhaité (optionnel)"}
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedDoctorId("any")}
                            className={`p-3 rounded-2xl border text-start transition-all cursor-pointer flex items-center gap-3 ${
                              selectedDoctorId === "any"
                                ? "bg-anthracite text-ivory border-anthracite shadow-[0_8px_22px_rgba(27,31,38,0.16)]"
                                : "bg-white border-taupe/20 text-anthracite hover:border-taupe/50"
                            }`}
                          >
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                                selectedDoctorId === "any"
                                  ? "bg-wood text-white"
                                  : "bg-ivory text-taupe-dark border border-taupe/20"
                              }`}
                            >
                              LBF
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold truncate">
                                {lang === "ar"
                                  ? "أول طبيب متاح في القسم"
                                  : "Premier praticien disponible"}
                              </p>
                              <p
                                className={`text-[11px] truncate ${
                                  selectedDoctorId === "any"
                                    ? "text-ivory/70"
                                    : "text-ink-muted"
                                }`}
                              >
                                {lang === "ar"
                                  ? "أسرع موعد ممكن"
                                  : "Créneau le plus rapide"}
                              </p>
                            </div>
                          </button>

                          {availableDoctors.map((doc) => {
                            const active = selectedDoctorId === doc.id;
                            return (
                              <button
                                key={doc.id}
                                type="button"
                                onClick={() => setSelectedDoctorId(doc.id)}
                                className={`p-3 rounded-2xl border text-start transition-all cursor-pointer flex items-center gap-3 ${
                                  active
                                    ? "bg-anthracite text-ivory border-anthracite shadow-[0_8px_22px_rgba(27,31,38,0.16)]"
                                    : "bg-white border-taupe/20 text-anthracite hover:border-taupe/50"
                                }`}
                              >
                                <div className="w-9 h-9 rounded-full overflow-hidden border border-taupe/30 shrink-0 bg-stone">
                                  <SafeImage
                                    src={doc.image}
                                    alt={t(doc.name)}
                                    objectPosition={doc.objectPosition || "center 18%"}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold truncate">
                                    {t(doc.name)}
                                  </p>
                                  <p
                                    className={`text-[11px] truncate ${
                                      active ? "text-champagne" : "text-ink-muted"
                                    }`}
                                  >
                                    {t(doc.role)}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="booking-step-2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: APPLE_EASE }}
                    className="space-y-4"
                  >
                    {/* Split Architectural Date & Time Studio — Zero Clipping */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      {/* Left: Bespoke Swiss Inline Calendar */}
                      <div className="md:col-span-7 space-y-3">
                        <LbfCalendarPicker
                          value={date}
                          onChange={setDate}
                          minDate={todayIso}
                          allowedWeekdays={allowedWeekdays}
                          lang={lang}
                        />

                        {selectedSpecialty === "hematologie" && (
                          <div className="p-3 rounded-xl bg-mineral-soft/85 border border-mineral/22 text-mineral-dark text-[11.5px] flex items-start gap-2">
                            <Info
                              className="w-3.5 h-3.5 shrink-0 mt-0.5 text-mineral"
                              strokeWidth={1.6}
                            />
                            <span>
                              {lang === "ar"
                                ? "استشارة أمراض الدم متوفرة حصرياً كل يوم خميس ابتداءً من 08:00 صباحاً."
                                : "La consultation d'Hématologie se tient exclusivement chaque jeudi dès 08h00."}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Right: Selected Date Card + Linear Period Switch + Tactile Time Slot Grid */}
                      <div className="md:col-span-5 rounded-2xl bg-white border border-taupe/22 shadow-[0_6px_24px_rgba(27,31,38,0.04)] p-4 sm:p-5 space-y-4">
                        <div className="pb-3 border-b border-taupe/14">
                          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-mineral">
                            {lang === "ar" ? "التاريخ المختار" : "Date sélectionnée"}
                          </p>
                          <p className="heading-sans text-sm sm:text-[15px] font-semibold text-anthracite mt-1">
                            {readableDate}
                          </p>
                          <p className="text-[11px] text-ink-muted mt-0.5">
                            {t(currentSpec.consultationDays)}
                          </p>
                        </div>

                        {/* Linear Sliding Pill Period Selector */}
                        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-stone/80 border border-taupe/18">
                          <button
                            type="button"
                            onClick={() => {
                              setPeriod("morning");
                              setSpecificSlot("09:00");
                            }}
                            className={`relative z-10 inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                              period === "morning"
                                ? "text-ivory"
                                : "text-ink-muted hover:text-anthracite"
                            }`}
                          >
                            {period === "morning" && (
                              <SegmentedTabPill layoutId="booking-period-pill" />
                            )}
                            <Sun className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>{lang === "ar" ? "الصباح" : "Matin"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPeriod("afternoon");
                              setSpecificSlot("14:00");
                            }}
                            className={`relative z-10 inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                              period === "afternoon"
                                ? "text-ivory"
                                : "text-ink-muted hover:text-anthracite"
                            }`}
                          >
                            {period === "afternoon" && (
                              <SegmentedTabPill layoutId="booking-period-pill" />
                            )}
                            <Sunset className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>{lang === "ar" ? "المساء" : "Après-midi"}</span>
                          </button>
                        </div>

                        {/* Tactile 2-Column Time Slots */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-taupe-dark">
                            <span>
                              {lang === "ar"
                                ? "اختر التوقيت المفضّل"
                                : "Choisissez l'horaire"}
                            </span>
                            <span dir="ltr">
                              {period === "morning"
                                ? "08:30 – 12:30"
                                : "13:30 – 17:00"}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {activeSlots.map((slot) => {
                              const active = specificSlot === slot;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  dir="ltr"
                                  onClick={() => setSpecificSlot(slot)}
                                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                    active
                                      ? "bg-anthracite text-ivory border-anthracite shadow-[0_6px_14px_rgba(27,31,38,0.18)]"
                                      : "bg-ivory/65 border-taupe/22 text-anthracite hover:bg-mineral-soft/75 hover:border-mineral/35 hover:text-mineral"
                                  }`}
                                >
                                  <Clock
                                    className={`w-3 h-3 ${
                                      active ? "text-champagne" : "text-taupe"
                                    }`}
                                    strokeWidth={1.6}
                                  />
                                  <span>{slot}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.form
                    key="booking-step-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: APPLE_EASE }}
                    id="booking-patient-form"
                    onSubmit={handleConfirm}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="heading-sans text-base font-semibold text-anthracite">
                        {lang === "ar"
                          ? "3. معلومات المريض"
                          : "3. Coordonnées du patient"}
                      </h3>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {lang === "ar"
                          ? "سيتواصل معكم مكتب الاستقبال سريعاً لتأكيد الموعد النهائي."
                          : "Notre secrétariat médical vous contactera rapidement pour valider définitivement votre créneau."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="booking-name"
                          className="block text-xs font-medium text-anthracite"
                        >
                          {lang === "ar" ? "الاسم واللقب *" : "Nom et Prénom *"}
                        </label>
                        <div className="relative">
                          <User
                            className="w-4 h-4 text-taupe-dark absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                            strokeWidth={1.5}
                          />
                          <input
                            id="booking-name"
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder={
                              lang === "ar"
                                ? "مثال: محمد بن علي"
                                : "Ex. Amine Benali"
                            }
                            className="w-full ps-10 pe-4 py-3 rounded-xl bg-white border border-taupe/28 text-sm text-anthracite placeholder:text-taupe/70 focus:border-mineral focus:ring-2 focus:ring-mineral/15 outline-none transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="booking-phone"
                          className="block text-xs font-medium text-anthracite"
                        >
                          {lang === "ar"
                            ? "رقم الهاتف *"
                            : "Numéro de téléphone *"}
                        </label>
                        <div className="relative">
                          <Phone
                            className="w-4 h-4 text-taupe-dark absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                            strokeWidth={1.5}
                          />
                          <input
                            id="booking-phone"
                            type="tel"
                            dir="ltr"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0550 XX XX XX"
                            className="w-full ps-10 pe-4 py-3 rounded-xl bg-white border border-taupe/28 text-sm text-anthracite placeholder:text-taupe/70 focus:border-mineral focus:ring-2 focus:ring-mineral/15 outline-none transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-notes"
                        className="block text-xs font-medium text-anthracite"
                      >
                        {lang === "ar"
                          ? "ملاحظات إضافية (اختياري)"
                          : "Motif ou précisions (optionnel)"}
                      </label>
                      <div className="relative">
                        <FileText
                          className="w-4 h-4 text-taupe-dark absolute top-3.5 start-3.5 pointer-events-none"
                          strokeWidth={1.5}
                        />
                        <textarea
                          id="booking-notes"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={
                            lang === "ar"
                              ? "اذكر إن كان لديك ملف سابق أو فحص معين..."
                              : "Ex. première consultation PMA, bilan scanner avec ordonnance..."
                          }
                          className="w-full ps-10 pe-4 py-3 rounded-xl bg-white border border-taupe/28 text-sm text-anthracite placeholder:text-taupe/70 focus:border-mineral focus:ring-2 focus:ring-mineral/15 outline-none resize-none transition-all"
                        />
                      </div>
                    </div>

                    {/* Bespoke Apple / Linear Animated Priority Toggle Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={urgent}
                      onClick={() => setUrgent((u) => !u)}
                      className={`w-full text-start flex items-center justify-between gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                        urgent
                          ? "bg-red-50/60 border-emergency/35"
                          : "bg-white border-taupe/22 hover:border-taupe/45"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                            urgent
                              ? "bg-emergency/12 border-emergency/30 text-emergency"
                              : "bg-ivory border-taupe/20 text-taupe-dark"
                          }`}
                        >
                          <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
                        </span>
                        <div className="space-y-0.5">
                          <span className="block text-xs sm:text-sm font-semibold text-anthracite">
                            {lang === "ar"
                              ? "طلب مستعجل (أولوية الاتصال)"
                              : "Demande urgente (rappel prioritaire)"}
                          </span>
                          <span className="block text-xs text-ink-muted">
                            {lang === "ar"
                              ? "للحالات الاستعجالية الفورية، اتصل مباشرة على 0550 87 42 42 (24/24)."
                              : "Pour toute urgence vitale immédiate, appelez le 0550 87 42 42 (24/24h)."}
                          </span>
                        </div>
                      </div>

                      {/* Tactile Spring Switch Track */}
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                          urgent ? "bg-emergency" : "bg-taupe/35"
                        }`}
                      >
                        <motion.span
                          layout
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 32,
                          }}
                          className={`h-5 w-5 rounded-full bg-white shadow-sm ${
                            urgent ? "ms-auto" : "me-auto"
                          }`}
                        />
                      </span>
                    </button>

                    {validationError && (
                      <p
                        role="alert"
                        className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
                      >
                        {validationError}
                      </p>
                    )}
                  </motion.form>
                )}

                {step === 4 && (
                  <motion.div
                    key="booking-step-4"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: APPLE_EASE }}
                    className="space-y-5"
                  >
                    {/* Swiss Concierge Appointment Voucher Card */}
                    <div className="bg-white rounded-2xl border border-taupe/22 overflow-hidden shadow-[0_12px_34px_rgba(27,31,38,0.06)]">
                      <div className="px-6 py-5 bg-mineral-soft/55 border-b border-dashed border-taupe/35 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-mineral text-ivory flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-5 h-5" strokeWidth={1.6} />
                          </span>
                          <div>
                            <p className="text-xs font-medium text-mineral">
                              {lang === "ar"
                                ? "تم تسجيل طلب الموعد بنجاح"
                                : "Demande enregistrée avec succès"}
                            </p>
                            <p
                              className="heading-sans text-lg font-semibold text-anthracite tracking-tight"
                              dir="ltr"
                            >
                              {bookingRef}
                            </p>
                          </div>
                        </div>
                        <LbfLogo
                          variant="navbar"
                          tone="dark"
                          className="scale-90 origin-center"
                        />
                      </div>

                      <dl className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                        <div>
                          <dt className="text-taupe-dark">
                            {lang === "ar" ? "القسم الطبي" : "Département"}
                          </dt>
                          <dd className="font-semibold text-anthracite mt-0.5">
                            {t(currentSpec.name)}
                          </dd>
                        </div>
                        {selectedDoctor && (
                          <div>
                            <dt className="text-taupe-dark">
                              {lang === "ar" ? "الطبيب المختار" : "Praticien"}
                            </dt>
                            <dd className="font-semibold text-anthracite mt-0.5">
                              {t(selectedDoctor.name)}
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-taupe-dark">
                            {lang === "ar" ? "التاريخ والتوقيت" : "Date & Créneau"}
                          </dt>
                          <dd className="font-semibold text-anthracite mt-0.5 flex flex-wrap items-center gap-1.5">
                            <Calendar
                              className="w-3.5 h-3.5 text-mineral"
                              strokeWidth={1.5}
                            />
                            <span>{readableDate}</span>
                            <span>•</span>
                            <Clock
                              className="w-3.5 h-3.5 text-wood-dark"
                              strokeWidth={1.5}
                            />
                            <span dir="ltr">{specificSlot}</span>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-taupe-dark">
                            {lang === "ar" ? "المريض" : "Patient"}
                          </dt>
                          <dd className="font-semibold text-anthracite mt-0.5">
                            {fullName} — <span dir="ltr">{phone}</span>
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <a
                        href={HOSPITAL_INFO.phoneMobileHref}
                        className="btn-lbf-dark inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full text-xs font-medium"
                      >
                        <Phone
                          className="w-3.5 h-3.5 text-champagne"
                          strokeWidth={1.5}
                        />
                        <span dir="ltr">{HOSPITAL_INFO.phoneMobileDisplay}</span>
                      </a>

                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-lbf-gold inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full text-xs font-medium"
                      >
                        <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>
                          {lang === "ar"
                            ? "تأكيد عبر واتساب"
                            : "Envoyer sur WhatsApp"}
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={handleDownloadIcs}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-mineral-soft/85 hover:bg-mineral-soft border border-mineral/25 text-mineral text-xs font-medium transition-colors cursor-pointer"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>
                          {lang === "ar"
                            ? "إضافة إلى التقويم (.ics)"
                            : "Ajouter au calendrier (.ics)"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-white border border-taupe/28 hover:bg-stone text-anthracite text-xs font-medium transition-colors cursor-pointer"
                      >
                        {copied ? (
                          <Check
                            className="w-3.5 h-3.5 text-mineral"
                            strokeWidth={2}
                          />
                        ) : (
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                        )}
                        <span>
                          {copied
                            ? lang === "ar"
                              ? "تم النسخ"
                              : "Copié !"
                            : lang === "ar"
                            ? "نسخ الملخص"
                            : "Copier le résumé"}
                        </span>
                      </button>
                    </div>

                    <Link
                      href={`/suivi?ref=${encodeURIComponent(bookingRef)}`}
                      onClick={onClose}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-ivory hover:bg-stone border border-taupe/25 text-xs font-medium text-anthracite transition-colors"
                    >
                      <span>
                        {lang === "ar"
                          ? "تتبّع حالة موعدي مباشرة"
                          : "Suivre le statut de mon rendez-vous en direct"}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-mineral rtl:rotate-180"
                        strokeWidth={1.6}
                      />
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Controls */}
            <div className="px-5 sm:px-6 py-4 bg-white border-t border-taupe/18 flex items-center justify-between gap-3 shrink-0 touch-none">
              {step > 1 && step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-taupe/28 hover:bg-ivory text-xs sm:text-sm font-medium text-anthracite transition-colors cursor-pointer"
                >
                  <ArrowLeft
                    className="w-4 h-4 rtl:rotate-180"
                    strokeWidth={1.5}
                  />
                  <span>{lang === "ar" ? "رجوع" : "Retour"}</span>
                </button>
              ) : (
                <div />
              )}

              {step === 1 && (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-lbf-dark inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
                >
                  <span>{lang === "ar" ? "التالي" : "Continuer"}</span>
                  <ArrowRight
                    className="w-4 h-4 rtl:rotate-180"
                    strokeWidth={1.5}
                  />
                </button>
              )}

              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="btn-lbf-dark inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
                >
                  <span>{lang === "ar" ? "التالي" : "Continuer"}</span>
                  <ArrowRight
                    className="w-4 h-4 rtl:rotate-180"
                    strokeWidth={1.5}
                  />
                </button>
              )}

              {step === 3 && (
                <button
                  type="submit"
                  form="booking-patient-form"
                  className="btn-lbf-gold inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
                >
                  <Check className="w-4 h-4" strokeWidth={2} />
                  <span>
                    {lang === "ar"
                      ? "تأكيد طلب الموعد"
                      : "Confirmer ma demande"}
                  </span>
                </button>
              )}

              {step === 4 && (
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-lbf-dark px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
                >
                  {lang === "ar" ? "إنهاء" : "Terminer"}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
