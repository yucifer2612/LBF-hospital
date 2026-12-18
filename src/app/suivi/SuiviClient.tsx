"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HOSPITAL_INFO } from "@/data/hospitalData";
import { LbfLogo } from "@/components/LbfLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { downloadAppointmentIcs } from "@/lib/calendarIcs";

interface TrackedAppointment {
  reference: string;
  specialtyId: string;
  specialtyFr: string;
  specialtyAr: string;
  doctorName: string | null;
  preferredDay: string;
  timeSlot: "morning" | "afternoon";
  specificTime: string | null;
  status: "pending" | "confirmed" | "checked_in" | "completed" | "cancelled";
  isUrgent: boolean;
  createdAt: string;
  patientFirstName: string;
}

const TIMELINE_STEPS = [
  {
    key: "pending",
    fr: "Demande reçue",
    ar: "تم استلام الطلب",
    subFr: "Enregistrée au desk accueil",
    subAr: "مسجّل لدى الاستقبال",
  },
  {
    key: "confirmed",
    fr: "Confirmé",
    ar: "موعد مؤكّد",
    subFr: "Créneau réservé au planning",
    subAr: "تم تثبيت التوقيت في الجدول",
  },
  {
    key: "checked_in",
    fr: "Accueil clinique",
    ar: "تسجيل الوصول",
    subFr: "Prise en charge au service",
    subAr: "جاري التوجيه نحو القسم",
  },
  {
    key: "completed",
    fr: "Consultation terminée",
    ar: "اكتملت الاستشارة",
    subFr: "Suivi & résultats disponibles",
    subAr: "المتابعة والنتائج جاهزة",
  },
] as const;

function statusRank(status: TrackedAppointment["status"]): number {
  switch (status) {
    case "pending":
      return 0;
    case "confirmed":
      return 1;
    case "checked_in":
      return 2;
    case "completed":
      return 3;
    default:
      return -1;
  }
}

export function SuiviClient() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const searchParams = useSearchParams();
  const initialRef = (searchParams.get("ref") || "").trim().toUpperCase();

  const [reference, setReference] = useState(initialRef);
  const [phoneLast4, setPhoneLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedAppointment | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanedRef = reference.trim().toUpperCase();
    const cleanedLast4 = phoneLast4.replace(/\D/g, "").slice(-4);
    if (!cleanedRef || cleanedLast4.length !== 4) {
      setError(
        isAr
          ? "يرجى إدخال رقم الحجز (RDV-LBF-XXXX) وآخر 4 أرقام من هاتفك."
          : "Veuillez saisir votre référence (RDV-LBF-XXXX) et les 4 derniers chiffres de votre téléphone."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/appointments/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: cleanedRef,
          phoneLast4: cleanedLast4,
        }),
      });
      if (res.status === 429) {
        setError(
          isAr
            ? "تم تجاوز عدد المحاولات. يرجى الانتظار 15 دقيقة حمايةً لخصوصيتك."
            : "Trop de tentatives. Par sécurité, veuillez patienter 15 minutes."
        );
        return;
      }
      const data = (await res.json()) as {
        found?: boolean;
        appointment?: TrackedAppointment;
      };
      if (!res.ok || !data.found || !data.appointment) {
        setResult(null);
        setError(
          isAr
            ? "لم يتم العثور على موعد مطابق. تأكد من المرجع وآخر 4 أرقام من الهاتف أو تواصل معنا على 0550 87 42 42."
            : "Aucun rendez-vous correspondant trouvé. Vérifiez votre référence et les 4 derniers chiffres, ou appelez le 0550 87 42 42."
        );
        return;
      }
      setResult(data.appointment);
    } catch {
      setError(
        isAr
          ? "تعذّر الاتصال حالياً. يرجى المحاولة مجدداً."
          : "Connexion momentanément indisponible. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setReference("RDV-LBF-4840");
    setPhoneLast4("2014");
    setError(null);
  };

  const currentRank = result ? statusRank(result.status) : -1;

  return (
    <div className="min-h-screen bg-ivory text-anthracite flex flex-col">
      <header className="sticky top-0 z-30 bg-ivory/92 backdrop-blur-md border-b border-taupe/18">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" aria-label="LBF Private Hospital">
            <LbfLogo variant="navbar" tone="dark" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher tone="light" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-stone border border-taupe/22 text-xs font-medium text-anthracite transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span className="hidden sm:inline">
                {isAr ? "الرئيسية" : "Accueil"}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-taupe/22 text-xs font-medium text-mineral">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {isAr ? "تتبّع فوري وآمن للموعد" : "Suivi de Rendez-vous en Direct"}
            </span>
          </div>

          <h1 className="editorial-serif text-3xl sm:text-5xl text-anthracite leading-[1.12]">
            {isAr
              ? "تحقق من حالة موعدك في ثوانٍ"
              : "Suivez l'avancement de votre rendez-vous"}
          </h1>

          <p className="text-sm text-ink-muted max-w-xl mx-auto leading-relaxed">
            {isAr
              ? "أدخل رقم المرجع (RDV-LBF-XXXX) وآخر 4 أرقام من رقم هاتفك لمعرفة حالة التأكيد وإضافة الموعد مباشرة إلى تقويم هاتفك."
              : "Saisissez votre référence RDV-LBF et les 4 derniers chiffres de votre numéro de téléphone pour consulter la confirmation en temps réel."}
          </p>
        </div>

        {/* Search Card */}
        <form
          onSubmit={handleTrack}
          className="rounded-3xl bg-white border border-taupe/20 shadow-[0_14px_40px_rgba(27,31,38,0.05)] p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-taupe/14">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-taupe-dark">
              {isAr ? "تأكيد الهوية السريع" : "Vérification sécurisée"}
            </p>
            <button
              type="button"
              onClick={handleDemoFill}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-wood/12 hover:bg-wood/20 border border-wood/30 text-wood-dark text-[11px] font-medium cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>
                {isAr ? "مثال تجريبي: RDV-LBF-4840" : "Démo : RDV-LBF-4840"}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-7 space-y-1.5">
              <label
                htmlFor="track-ref"
                className="block text-xs font-medium text-anthracite"
              >
                {isAr ? "مرجع الحجز" : "Référence Rendez-vous"}
              </label>
              <input
                id="track-ref"
                type="text"
                dir="ltr"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="RDV-LBF-4840"
                className="w-full px-4 py-3 rounded-xl bg-ivory border border-taupe/25 text-sm font-mono text-anthracite focus:border-mineral focus:bg-white outline-none transition-colors"
              />
            </div>

            <div className="sm:col-span-5 space-y-1.5">
              <label
                htmlFor="track-phone4"
                className="block text-xs font-medium text-anthracite"
              >
                {isAr ? "آخر 4 أرقام من الهاتف" : "4 derniers chiffres Tél."}
              </label>
              <input
                id="track-phone4"
                type="text"
                inputMode="numeric"
                maxLength={4}
                dir="ltr"
                required
                value={phoneLast4}
                onChange={(e) =>
                  setPhoneLast4(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                placeholder="2014"
                className="w-full px-4 py-3 rounded-xl bg-ivory border border-taupe/25 text-sm font-mono tracking-[0.22em] text-anthracite focus:border-mineral focus:bg-white outline-none transition-colors"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-lbf-dark w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-medium cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4 text-champagne" />
            )}
            <span>
              {isAr ? "عرض حالة الموعد" : "Consulter le statut de mon RDV"}
            </span>
          </button>
        </form>

        {/* Live Result Card */}
        {result && (
          <div className="rounded-3xl bg-white border border-mineral/30 shadow-[0_18px_48px_rgba(46,90,88,0.08)] overflow-hidden">
            <div className="px-6 py-5 bg-anthracite text-ivory flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-champagne">
                  {isAr ? `مرحباً ${result.patientFirstName}` : `Bonjour ${result.patientFirstName}`}
                </p>
                <h2 className="heading-sans text-lg sm:text-xl font-semibold mt-0.5">
                  {isAr ? result.specialtyAr : result.specialtyFr}
                </h2>
              </div>
              <span
                className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 font-mono text-xs font-semibold text-champagne"
                dir="ltr"
              >
                {result.reference}
              </span>
            </div>

            <div className="p-6 space-y-6">
              {/* 4-Step Swiss Status Timeline */}
              {result.status === "cancelled" ? (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
                  {isAr
                    ? "تم إلغاء هذا الموعد. لحجز موعد جديد تواصل معنا على 0550 87 42 42."
                    : "Ce rendez-vous a été annulé. Pour reprogrammer, contactez notre accueil au 0550 87 42 42."}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {TIMELINE_STEPS.map((st, idx) => {
                    const reached = idx <= currentRank;
                    const active = idx === currentRank;
                    return (
                      <div
                        key={st.key}
                        className={`p-3.5 rounded-2xl border transition-colors ${
                          active
                            ? "bg-mineral-tint border-mineral/40"
                            : reached
                            ? "bg-ivory border-mineral/20"
                            : "bg-ivory/50 border-taupe/15 opacity-60"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                              reached
                                ? "bg-mineral text-white"
                                : "bg-stone text-taupe-dark"
                            }`}
                          >
                            {reached ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              idx + 1
                            )}
                          </span>
                          <p className="text-xs font-semibold text-anthracite">
                            {isAr ? st.ar : st.fr}
                          </p>
                        </div>
                        <p className="text-[11px] text-ink-muted mt-1.5 leading-snug">
                          {isAr ? st.subAr : st.subFr}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Appointment Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-ivory border border-taupe/18 text-xs">
                <div className="space-y-0.5">
                  <p className="text-taupe-dark">
                    {isAr ? "اليوم المفضّل" : "Jour prévu"}
                  </p>
                  <p className="font-semibold text-anthracite flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-mineral" />
                    <span>{result.preferredDay}</span>
                  </p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-taupe-dark">
                    {isAr ? "الفترة / التوقيت" : "Créneau"}
                  </p>
                  <p className="font-semibold text-anthracite flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-wood-dark" />
                    <span>
                      {result.specificTime
                        ? result.specificTime
                        : result.timeSlot === "morning"
                        ? isAr
                          ? "الفترة الصباحية"
                          : "Matin (08h – 12h)"
                        : isAr
                        ? "بعد الظهر"
                        : "Après-midi (13h – 16h30)"}
                    </span>
                  </p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-taupe-dark">
                    {isAr ? "الطبيب المعالج" : "Praticien"}
                  </p>
                  <p className="font-semibold text-anthracite">
                    {result.doctorName ||
                      (isAr ? "الطاقم المختص LBF" : "Équipe Spécialisée LBF")}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadAppointmentIcs({
                      reference: result.reference,
                      specialty: isAr ? result.specialtyAr : result.specialtyFr,
                      doctorName: result.doctorName,
                      preferredDay: result.preferredDay,
                      timeSlot: result.timeSlot,
                      specificTime: result.specificTime,
                      lang,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>
                    {isAr ? "إضافة للتقويم (.ics)" : "Calendrier (.ics)"}
                  </span>
                </button>

                <a
                  href={HOSPITAL_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-ivory hover:bg-stone border border-taupe/25 text-anthracite text-xs font-medium transition-colors"
                >
                  <MapPin className="w-4 h-4 text-wood-dark" />
                  <span>{isAr ? "الاتجاهات GPS" : "Itinéraire Tipaza"}</span>
                </a>

                <a
                  href={`https://wa.me/213550874242?text=${encodeURIComponent(
                    `Bonjour LBF Private Hospital, je souhaite des informations concernant mon rendez-vous ${result.reference} (${result.specialtyFr}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-lbf-gold inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full text-xs font-medium"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{isAr ? "تواصل واتساب" : "WhatsApp Accueil"}</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Helpful Footer Links */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-ink-muted">
          <Link
            href="/resultats"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-taupe/20 hover:border-mineral/40 text-anthracite transition-colors"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-mineral" />
            <span>
              {isAr ? "نتائج التحاليل والسكانير" : "Résultats Labo & Scanner"}
            </span>
          </Link>
          <a
            href={HOSPITAL_INFO.phoneMobileHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-taupe/20 hover:border-wood/40 text-anthracite transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-wood-dark" />
            <span dir="ltr">{HOSPITAL_INFO.phoneMobileDisplay}</span>
          </a>
        </div>
      </main>
    </div>
  );
}
