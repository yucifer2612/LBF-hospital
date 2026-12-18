"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Lock,
  Microscope,
  Phone,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  FOUNDERS,
  HOSPITAL_INFO,
  MEDICAL_TEAM,
  PMA_JOURNEY_STEPS,
} from "@/data/hospitalData";
import { LbfLogo } from "@/components/LbfLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { SafeImage } from "@/components/SafeImage";
import { BookingModal } from "@/components/BookingModal";

export function PmaPageClient() {
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>(
    undefined
  );

  const pmaFounders = FOUNDERS.filter(
    (f) => f.id === "dr-awatef-chebila" || f.id === "dr-djaffar-lemdani"
  );
  const pmaLabTeam = MEDICAL_TEAM.filter(
    (m) =>
      m.id === "dr-saboundji-sabrina" ||
      m.id === "chebana-chiraz" ||
      m.id === "dr-hamidaoui-souheila"
  );

  const openPmaBooking = (doctorId?: string) => {
    setSelectedDoctorId(doctorId);
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-ivory text-anthracite flex flex-col">
      <header className="sticky top-0 z-30 bg-ivory/92 backdrop-blur-md border-b border-taupe/18">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" aria-label="LBF Private Hospital">
            <LbfLogo variant="navbar" tone="dark" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher tone="light" />
            <button
              type="button"
              onClick={() => openPmaBooking()}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-medium transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-champagne" />
              <span>
                {isAr ? "استشارة PMA سرية" : "Consultation PMA confidentielle"}
              </span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-stone border border-taupe/22 text-xs font-medium text-anthracite transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{isAr ? "الرئيسية" : "Accueil"}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="py-12 sm:py-20 bg-ivory-warm/70 border-b border-taupe/16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-taupe/25 text-xs font-medium text-mineral">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {isAr
                    ? "الطابق 2 • جناح معزول وعالي السرية • تيبازة"
                    : "Étage 2 • Aile dédiée & confidentielle • Tipaza"}
                </span>
              </div>

              <h1 className="editorial-serif text-3xl sm:text-5xl lg:text-[54px] text-anthracite leading-[1.08]">
                {isAr
                  ? "مركز المساعدة الطبية على الإنجاب (PMA) والأمومة"
                  : "Centre PMA, Fertilité & Maternité d'Excellence"}
              </h1>

              <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
                {isAr
                  ? "بإشراف مباشر من المؤسسين د. جعفر لمداني ود. عواطف شبيلة ومخبر الأجنة المجهز بأحدث تقنيات Olympus IX73 و RI Integra 3، نرافق كل زوجين بسرية تامة وبروتوكول طبي مخصّص حتى لحظة الولادة."
                  : "Sous la direction clinique du Dr. Djaffar Lemdani et du Dr. Awatef Chebila, notre Centre PMA réunit un laboratoire d'embryologie de dernière génération (Olympus IX73, RI Integra 3, IVFTech Sterica) et une maternité sans douleur au sein d'un même parcours serein."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openPmaBooking()}
                  className="btn-lbf-dark inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-champagne" />
                  <span>
                    {isAr
                      ? "حجز استشارة سرية في مركز PMA"
                      : "Prendre un rendez-vous confidentiel"}
                  </span>
                </button>
                <a
                  href={HOSPITAL_INFO.phoneMobileHref}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white border border-taupe/25 hover:border-mineral text-sm font-medium text-anthracite transition-colors"
                >
                  <Phone className="w-4 h-4 text-mineral" />
                  <span dir="ltr">{HOSPITAL_INFO.phoneMobileDisplay}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-taupe/22 shadow-[0_24px_60px_rgba(27,31,38,0.12)] bg-anthracite aspect-[4/3]">
                <SafeImage
                  src="/images/pma-care.jpg"
                  alt={
                    isAr
                      ? "مخبر علم الأجنة PMA — LBF تيبازة"
                      : "Laboratoire d'Embryologie PMA — LBF Private Hospital Tipaza"
                  }
                  className="w-full h-full object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4-Step Patient Journey */}
        <section className="py-12 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mineral">
              {isAr ? "مسار طبي متكامل" : "Parcours Accompagné"}
            </p>
            <h2 className="editorial-serif text-2xl sm:text-4xl text-anthracite">
              {isAr
                ? "أربع مراحل واضحة وهادئة لمرافقتكم"
                : "Quatre étapes claires, sous un même toit"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PMA_JOURNEY_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-taupe/18 space-y-3"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-mineral-tint text-mineral font-mono text-xs font-bold">
                  {step.stepNumber}
                </span>
                <h3 className="heading-sans text-base font-semibold text-anthracite">
                  {t(step.title)}
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                  {t(step.description)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Floor 2 Medical & Embryology Team */}
        <section className="py-12 sm:py-20 bg-white border-y border-taupe/15">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mineral">
                  {isAr ? "خبراء الطابق الثاني" : "Équipe Dédiée — Étage 2"}
                </p>
                <h2 className="editorial-serif text-2xl sm:text-4xl text-anthracite">
                  {isAr
                    ? "أطباء الخصوبة ومخبر الأجنة المعتمد"
                    : "Direction PMA & Laboratoire d'Embryologie"}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] font-medium text-mineral">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mineral-tint">
                  <Microscope className="w-3.5 h-3.5" />
                  <span>Olympus IX73 & RI Integra 3</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mineral-tint">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Double-Witness & Cryo-Bank</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pmaFounders.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 rounded-2xl bg-ivory border border-taupe/20 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-taupe/20 shrink-0">
                      <SafeImage
                        src={doc.image}
                        alt={t(doc.name)}
                        objectPosition={doc.objectPosition || "center 18%"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-anthracite">
                        {t(doc.name)}
                      </p>
                      <p className="text-xs text-mineral font-medium mt-0.5">
                        {t(doc.title)}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {t(doc.bio)}
                  </p>
                  <button
                    type="button"
                    onClick={() => openPmaBooking(doc.id)}
                    className="w-full py-2.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-medium cursor-pointer transition-colors"
                  >
                    {isAr ? "طلب موعد مع الطبيب" : "Demander un rendez-vous"}
                  </button>
                </div>
              ))}

              {pmaLabTeam.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 rounded-2xl bg-ivory border border-taupe/20 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border border-taupe/20 shrink-0">
                      <SafeImage
                        src={doc.image}
                        alt={t(doc.name)}
                        objectPosition={doc.objectPosition || "center 18%"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-anthracite">
                        {t(doc.name)}
                      </p>
                      <p className="text-xs text-mineral font-medium mt-0.5">
                        {t(doc.role)}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {t(doc.bio)}
                  </p>
                  <div className="flex items-start gap-1.5 text-[11px] text-mineral font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{t(doc.expertise[0])}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialSpecialtyId="pma"
        initialDoctorId={selectedDoctorId}
      />
    </div>
  );
}
