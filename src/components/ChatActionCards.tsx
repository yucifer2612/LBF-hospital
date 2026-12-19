"use client";

import React, { useState } from "react";
import {
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Sun,
  Sunset,
  Trash2,
  User,
  ArrowUpRight,
} from "lucide-react";
import {
  DAYS_OF_WEEK,
  HOSPITAL_INFO,
  SPECIALTIES,
  type DayKey,
  type SpecialtyId,
} from "@/data/hospitalData";
import {
  buildConfirmedBooking,
  downloadBookingIcs,
  type ChatDoctorCardItem,
  type ChatScheduleSlotItem,
  type ConfirmedAiBooking,
} from "@/lib/conciergeActions";
import { SafeImage } from "./SafeImage";

export function BookingConfirmationCard({
  booking,
  lang,
  dark = false,
  onDelete,
}: {
  booking: ConfirmedAiBooking;
  lang: "fr" | "ar";
  dark?: boolean;
  onDelete?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyRef = () => {
    navigator.clipboard?.writeText(booking.reference).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`mt-2.5 w-full rounded-2xl p-4 border space-y-3 ${
        dark
          ? "bg-white/8 border-champagne/30 text-ivory"
          : "bg-white border-mineral/25 text-anthracite shadow-[0_6px_22px_rgba(27,31,38,0.06)]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            dark
              ? "bg-mineral/40 text-champagne border border-mineral/50"
              : "bg-mineral-tint text-mineral border border-mineral/20"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.7} />
          <span>
            {lang === "ar" ? "تم تسجيل الطلب" : "Demande enregistrée"}
          </span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyRef}
            className={`inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
              dark
                ? "bg-white/8 border-white/15 text-champagne hover:bg-white/15"
                : "bg-ivory border-taupe/25 text-anthracite hover:border-wood"
            }`}
            dir="ltr"
          >
            <span>{booking.reference}</span>
            {copied ? (
              <Check className="w-3 h-3 text-mineral" />
            ) : (
              <Copy className="w-3 h-3 opacity-65" />
            )}
          </button>

          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="w-7 h-7 rounded-full hover:bg-red-50 text-taupe-dark hover:text-emergency flex items-center justify-center transition-colors cursor-pointer"
              aria-label={lang === "ar" ? "حذف" : "Supprimer"}
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1 text-xs">
        <p className="font-semibold text-sm">
          {lang === "ar" ? booking.specialtyAr : booking.specialtyFr}
        </p>
        {booking.doctorName && (
          <p
            className={dark ? "text-champagne/90" : "text-wood-dark font-medium"}
          >
            {booking.doctorName}
          </p>
        )}
        <div
          className={`grid grid-cols-2 gap-x-3 gap-y-1 pt-1.5 text-[11px] ${
            dark ? "text-ivory/80" : "text-ink-muted"
          }`}
        >
          <span>
            {lang === "ar" ? "المريض:" : "Patient :"} {booking.patientName}
          </span>
          <span dir="ltr" className="text-end font-medium">
            {booking.patientPhone}
          </span>
          <span>
            {lang === "ar" ? "اليوم:" : "Jour :"} {booking.preferredDay}
          </span>
          <span className="text-end">
            {booking.timeSlot === "morning"
              ? lang === "ar"
                ? "صباحاً (08:00–12:30)"
                : "Matin (08h00–12h30)"
              : lang === "ar"
              ? "مساءً (13:30–17:00)"
              : "Après-midi (13h30–17h00)"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 pt-1">
        <a
          href={booking.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-[11px] font-medium transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>
            {lang === "ar" ? "تأكيد عبر واتساب" : "Confirmer WhatsApp"}
          </span>
        </a>

        <button
          type="button"
          onClick={() => downloadBookingIcs(booking)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
            dark
              ? "bg-white/10 hover:bg-white/18 border-white/20 text-ivory"
              : "bg-ivory hover:bg-ivory-warm border-taupe/25 text-anthracite"
          }`}
        >
          <CalendarPlus className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>{lang === "ar" ? "إضافة للتقويم" : "Calendrier (.ics)"}</span>
        </button>

        <a
          href={HOSPITAL_INFO.phoneMobileHref}
          dir="ltr"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition-colors ${
            dark
              ? "bg-white/6 hover:bg-white/14 border-white/15 text-champagne"
              : "bg-white hover:bg-ivory border-taupe/25 text-anthracite"
          }`}
        >
          <Phone className="w-3 h-3" strokeWidth={1.6} />
          <span>{HOSPITAL_INFO.phoneMobileDisplay}</span>
        </a>
      </div>
    </div>
  );
}

/**
 * Interactive Swiss-Luxury Quick-Reserve Card rendered directly inside a chat bubble.
 * Transforms in place into BookingConfirmationCard upon submission!
 */
export function InlineQuickBookingCard({
  lang,
  initialSpecialtyId,
  initialDay,
  initialTimeSlot,
  doctorName,
  note,
  onConfirmed,
  onOpenFullCalendar,
}: {
  lang: "fr" | "ar";
  initialSpecialtyId?: SpecialtyId;
  initialDay?: DayKey;
  initialTimeSlot?: "morning" | "afternoon";
  doctorName?: string;
  note?: string;
  onConfirmed: (booking: ConfirmedAiBooking) => void;
  onOpenFullCalendar: (
    specialtyId?: SpecialtyId,
    day?: DayKey,
    note?: string
  ) => void;
}) {
  const [specialtyId, setSpecialtyId] = useState<SpecialtyId>(
    initialSpecialtyId || "gynecologie"
  );
  const [day, setDay] = useState<DayKey>(
    initialDay || (initialSpecialtyId === "hematologie" ? "jeudi" : "jeudi")
  );
  const [timeSlot, setTimeSlot] = useState<"morning" | "afternoon">(
    initialTimeSlot || "morning"
  );
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedAiBooking | null>(null);

  if (confirmed) {
    return <BookingConfirmationCard booking={confirmed} lang={lang} />;
  }

  const allSpecs = Object.values(SPECIALTIES);
  const handleSelectSpec = (id: SpecialtyId) => {
    setSpecialtyId(id);
    if (id === "hematologie") {
      setDay("jeudi");
      setTimeSlot("morning");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientName.trim().length < 2 || patientPhone.trim().length < 8) {
      setError(
        lang === "ar"
          ? "يرجى إدخال الاسم الكامل ورقم هاتف صالح."
          : "Veuillez saisir votre nom complet et un numéro valide."
      );
      return;
    }
    setError(null);
    const dayObj = DAYS_OF_WEEK.find((d) => d.key === day);
    const dayLabel = dayObj
      ? lang === "ar"
        ? dayObj.label.ar
        : dayObj.label.fr
      : day;

    const booking = buildConfirmedBooking({
      specialtyId,
      doctorName,
      preferredDay:
        specialtyId === "hematologie"
          ? lang === "ar"
            ? "الخميس (ابتداءً من 08:00)"
            : "Jeudi (dès 08h00)"
          : dayLabel,
      timeSlot,
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      notes: note,
    });
    setConfirmed(booking);
    onConfirmed(booking);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2.5 w-full rounded-2xl bg-white border border-taupe/25 shadow-[0_8px_28px_rgba(27,31,38,0.06)] overflow-hidden"
    >
      {/* Card Header */}
      <div className="px-4 py-2.5 bg-anthracite text-ivory flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-champagne">
          <Sparkles className="w-3.5 h-3.5 text-wood" strokeWidth={1.6} />
          <span>
            {lang === "ar" ? "حجز سريع داخل المحادثة" : "Réservation Express"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenFullCalendar(specialtyId, day, note)}
          className="inline-flex items-center gap-1 text-[10.5px] text-ivory/80 hover:text-champagne transition-colors cursor-pointer"
        >
          <Calendar className="w-3 h-3" strokeWidth={1.5} />
          <span>
            {lang === "ar" ? "التقويم الكامل" : "Calendrier complet"}
          </span>
        </button>
      </div>

      <div className="p-3.5 space-y-3">
        {/* Specialty selector pills */}
        <div className="space-y-1.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-taupe-dark">
            {lang === "ar" ? "القسم الطبي" : "Service médical"}
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto overscroll-contain touch-pan-y pe-0.5">
            {allSpecs.map((sp) => {
              const active = specialtyId === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => handleSelectSpec(sp.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-anthracite text-ivory border-anthracite"
                      : "bg-ivory text-anthracite border-taupe/25 hover:border-wood"
                  }`}
                >
                  {lang === "ar" ? sp.name.ar : sp.name.fr}
                </button>
              );
            })}
          </div>
          {doctorName && (
            <p className="text-[11px] text-wood-dark font-medium">
              {lang === "ar" ? "الطبيب المختار:" : "Praticien :"} {doctorName}
            </p>
          )}
        </div>

        {/* Day + Period row */}
        <div className="space-y-1.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-taupe-dark">
            {lang === "ar" ? "اليوم والفترة" : "Jour & créneau"}
          </p>
          <div className="flex flex-wrap gap-1">
            {DAYS_OF_WEEK.map((d) => {
              const lockedHemato =
                specialtyId === "hematologie" && d.key !== "jeudi";
              const active = day === d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  disabled={lockedHemato}
                  onClick={() => setDay(d.key)}
                  className={`px-2 py-1 rounded-lg text-[10.5px] font-medium border transition-colors ${
                    lockedHemato
                      ? "opacity-35 cursor-not-allowed bg-stone/50 border-taupe/15 text-taupe"
                      : active
                      ? "bg-mineral text-white border-mineral cursor-pointer"
                      : "bg-ivory text-anthracite border-taupe/20 hover:border-wood cursor-pointer"
                  }`}
                >
                  {lang === "ar" ? d.shortLabel.ar : d.shortLabel.fr}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => setTimeSlot("morning")}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                timeSlot === "morning"
                  ? "bg-wood/15 border-wood text-wood-dark"
                  : "bg-ivory border-taupe/20 text-ink-muted hover:text-anthracite"
              }`}
            >
              <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{lang === "ar" ? "صباحاً" : "Matin (08h–12h)"}</span>
            </button>
            <button
              type="button"
              onClick={() => setTimeSlot("afternoon")}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                timeSlot === "afternoon"
                  ? "bg-wood/15 border-wood text-wood-dark"
                  : "bg-ivory border-taupe/20 text-ink-muted hover:text-anthracite"
              }`}
            >
              <Sunset className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{lang === "ar" ? "مساءً" : "Après-midi"}</span>
            </button>
          </div>
        </div>

        {/* Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <User className="w-3.5 h-3.5 text-taupe absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder={lang === "ar" ? "الاسم الكامل" : "Nom complet"}
              className="w-full ps-8 pe-3 py-2 rounded-xl bg-ivory border border-taupe/25 text-xs text-anthracite placeholder:text-taupe focus:border-wood outline-none"
            />
          </div>
          <div className="relative">
            <Phone className="w-3.5 h-3.5 text-taupe absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              dir="ltr"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="0550 00 00 00"
              className="w-full ps-8 pe-3 py-2 rounded-xl bg-ivory border border-taupe/25 text-xs text-anthracite placeholder:text-taupe focus:border-wood outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="text-[11px] text-emergency font-medium">{error}</p>
        )}

        <button
          type="submit"
          className="w-full py-2.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.7} />
          <span>
            {lang === "ar"
              ? "تأكيد الحجز وإصدار الرقم المرجعي"
              : "Confirmer & obtenir ma référence RDV"}
          </span>
        </button>
      </div>
    </form>
  );
}

/**
 * Interactive Mini-Schedule Card inside Chat with 1-tap Book buttons per slot
 */
export function InlineScheduleCard({
  lang,
  titleFr,
  titleAr,
  slots,
  onSelectSlot,
  onViewFullPlanning,
}: {
  lang: "fr" | "ar";
  titleFr: string;
  titleAr: string;
  slots: ChatScheduleSlotItem[];
  onSelectSlot: (slot: ChatScheduleSlotItem) => void;
  onViewFullPlanning: () => void;
}) {
  return (
    <div className="mt-2.5 w-full rounded-2xl bg-white border border-taupe/25 shadow-[0_6px_20px_rgba(27,31,38,0.05)] overflow-hidden">
      <div className="px-3.5 py-2.5 bg-ivory-warm border-b border-taupe/20 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-anthracite flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-mineral" strokeWidth={1.6} />
          <span>{lang === "ar" ? titleAr : titleFr}</span>
        </span>
        <button
          type="button"
          onClick={onViewFullPlanning}
          className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-mineral hover:text-wood-dark cursor-pointer"
        >
          <span>{lang === "ar" ? "الجدول الكامل" : "Tout voir"}</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

      <div className="divide-y divide-taupe/15 max-h-60 overflow-y-auto overscroll-contain touch-pan-y">
        {slots.map((slot) => (
          <div
            key={slot.id}
            className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-ivory/60 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-anthracite truncate">
                {lang === "ar" ? slot.specialtyAr : slot.specialtyFr}
              </p>
              <p className="text-[10.5px] text-ink-muted truncate">
                {lang === "ar" ? slot.dayAr : slot.dayFr} •{" "}
                {lang === "ar" ? slot.hoursAr : slot.hoursFr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSlot(slot)}
              className="shrink-0 px-2.5 py-1 rounded-full bg-wood/15 hover:bg-wood text-wood-dark hover:text-white border border-wood/30 text-[10.5px] font-semibold transition-colors cursor-pointer"
            >
              {lang === "ar" ? "حجز" : "Réserver"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Verified Photo Doctor Cards inside Chat with 1-tap Reserve buttons
 */
export function InlineDoctorCards({
  lang,
  doctors,
  onBookDoctor,
}: {
  lang: "fr" | "ar";
  doctors: ChatDoctorCardItem[];
  onBookDoctor: (doc: ChatDoctorCardItem) => void;
}) {
  return (
    <div className="mt-2.5 w-full space-y-2">
      {doctors.map((doc) => (
        <div
          key={doc.id}
          className="rounded-2xl bg-white border border-taupe/22 p-3 shadow-[0_4px_16px_rgba(27,31,38,0.04)] flex items-center gap-3"
        >
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-ivory-warm border border-taupe/20 shrink-0">
            <SafeImage
              src={doc.image}
              alt={lang === "ar" ? doc.nameAr : doc.nameFr}
              className="w-full h-full object-cover"
              objectPosition={doc.objectPosition || "center 18%"}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-xs font-semibold text-anthracite truncate">
              {lang === "ar" ? doc.nameAr : doc.nameFr}
            </p>
            <p className="text-[10.5px] text-wood-dark font-medium truncate">
              {lang === "ar" ? doc.roleAr : doc.roleFr}
            </p>
            <p className="text-[10px] text-ink-muted flex items-center gap-1 truncate">
              <MapPin className="w-2.5 h-2.5 shrink-0 text-mineral" />
              <span className="truncate">
                {lang === "ar" ? doc.floorAr : doc.floorFr}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onBookDoctor(doc)}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-[10.5px] font-medium transition-colors cursor-pointer"
          >
            <Calendar className="w-3 h-3" strokeWidth={1.6} />
            <span>{lang === "ar" ? "حجز" : "RDV"}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
