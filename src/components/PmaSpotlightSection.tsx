"use client";

import React from "react";
import Link from "next/link";
import { Lock, Calendar, Microscope, HeartHandshake, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import {
  PMA_JOURNEY_STEPS,
  getPractitionersForSpecialty,
  type SpecialtyId,
} from "@/data/hospitalData";
import { SafeImage } from "./SafeImage";
import { LuxuryCarouselRail } from "./LuxuryCarouselRail";
import { Reveal, ParallaxImageFrame } from "./MotionPrimitives";

interface PmaSpotlightSectionProps {
  onBookSpecialty: (specialtyId: SpecialtyId) => void;
}

export function PmaSpotlightSection({
  onBookSpecialty,
}: PmaSpotlightSectionProps) {
  const { lang, t } = useLanguage();
  const cms = useSiteCms();
  const pmaCms = cms.pmaSection;
  const pmaTeam = getPractitionersForSpecialty("pma");

  return (
    <section
      id="centre-pma"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-ivory border-y border-taupe/18 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-14 items-center">
          {/* Left Column: Authentic PMA Embryology Imagery Collage with Optical Parallax */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <div className="relative rounded-2xl overflow-hidden border border-taupe/25 bg-white shadow-[0_20px_50px_rgba(27,31,38,0.08)]">
              <ParallaxImageFrame intensity={18} className="aspect-[16/10] sm:aspect-[4/5] w-full">
                <SafeImage
                  src={pmaCms?.mainImageUrl || "/images/pma-care.jpg"}
                  alt={
                    lang === "ar"
                      ? "مخبر المساعدة الطبية على الإنجاب — Olympus IX73 و RI Integra 3"
                      : "Laboratoire PMA LBF — Micromanipulateur Olympus IX73 & RI Integra 3"
                  }
                  className="w-full h-full object-cover"
                />
              </ParallaxImageFrame>
              <div className="p-4 sm:p-5 bg-white border-t border-taupe/15 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-anthracite">
                    Olympus IX73 • RI Integra 3
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {lang === "ar"
                      ? "وحدة الحقن المجهري — الطابق الثاني"
                      : "Station ICSI de précision — Étage 2"}
                  </p>
                </div>
                <span className="w-9 h-9 rounded-full bg-mineral-soft border border-mineral/20 flex items-center justify-center text-mineral shrink-0">
                  <Microscope className="w-4 h-4" strokeWidth={1.5} />
                </span>
              </div>
            </div>

            {/* Secondary Cleanroom Inset */}
            <div className="grid grid-cols-12 gap-4 items-center rounded-2xl bg-white p-3.5 border border-taupe/20">
              <div className="col-span-5 aspect-[16/10] rounded-xl overflow-hidden">
                <SafeImage
                  src={pmaCms?.labImageUrl || "/images/pma-labo.jpg"}
                  alt={
                    lang === "ar"
                      ? "مخبر علم الأجنة المعقّم IVFTech Sterica"
                      : "Laboratoire d'embryologie IVFTech Sterica"
                  }
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="col-span-7 space-y-1 pe-1">
                <p className="text-xs font-semibold text-anthracite">
                  {lang === "ar"
                    ? "بيئة معقّمة IVFTech Sterica"
                    : "Salle blanche IVFTech Sterica"}
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {lang === "ar"
                    ? "مراقبة مستمرة للجودة الحرارية والبيولوجية لحفظ الأجنة."
                    : "Contrôle rigoureux de la culture embryonnaire et continuité directe avec notre maternité."}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Serene Editorial Story + 4-Step Patient Journey */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-taupe/25 text-xs font-medium text-taupe-dark">
                <Lock className="w-3.5 h-3.5 text-wood-dark" strokeWidth={1.5} />
                <span>
                  {lang === "ar"
                    ? "الطابق 2 • سرية تامة ومرافقة إنسانية"
                    : "Étage 2 • Parcours dédié & strictement confidentiel"}
                </span>
              </div>

              <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] text-anthracite">
                {lang === "ar"
                  ? pmaCms?.titleAr ||
                    "مركز المساعدة الطبية على الإنجاب، الولادة وحديثي الولادة"
                  : pmaCms?.titleFr || "Centre PMA, Maternité & Néonatologie"}
              </h2>

              <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
                {lang === "ar"
                  ? pmaCms?.descriptionAr ||
                    "تحت الإشراف الطبي للدكتور جعفر لمداني (أخصائي المساعدة الطبية على الإنجاب والمدير الطبي) وفريق طب النساء والتوليد بقيادة الدكتورة عواطف شبيلة والدكتور محمد راجح، يرافقكم مركز PMA عبر مسار واضح ومتكامل من أول استشارة إلى لحظة استقبال مولودكم."
                  : pmaCms?.descriptionFr ||
                    "Sous la direction médicale du Dr. Djaffar Lemdani (spécialiste en PMA & Directeur Médical) et de nos gynécologues-obstétriciens fondateurs, le Centre PMA de LBF Private Hospital vous accompagne pas à pas — du premier bilan jusqu'à la naissance et aux soins néonataux."}
              </p>
            </div>

            {/* Numbered 4-Step Sequential Journey — Apple Auto-Glide Carousel on Mobile, 2x2 Grid on Desktop */}
            <LuxuryCarouselRail
              items={PMA_JOURNEY_STEPS}
              getKey={(step) => step.stepNumber}
              desktopBreakpoint="sm"
              cardWidthClass="w-[80vw] max-w-[300px]"
              desktopGridClass="gap-3 sm:gap-4 sm:grid-cols-2"
              autoPlayMs={5500}
              tone="light"
              ariaLabel={
                lang === "ar" ? "مراحل مسار PMA" : "Étapes du parcours PMA"
              }
              renderItem={(step) => (
                <div className="h-full bg-white rounded-2xl p-4 sm:p-5 border border-taupe/20 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="editorial-serif text-2xl font-medium text-wood-dark">
                      {step.stepNumber}
                    </span>
                    <span
                      className="h-[1px] flex-1 mx-3 bg-taupe/20"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="heading-sans text-[15px] font-semibold text-anthracite">
                    {t(step.title)}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-ink-muted leading-relaxed">
                    {t(step.description)}
                  </p>
                </div>
              )}
            />

            {/* Dedicated Real PMA & Embryology Team Strip */}
            <div className="bg-white rounded-2xl p-5 border border-taupe/22 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-taupe-dark">
                  {lang === "ar"
                    ? "الفريق الطبي والمخبري لمركز PMA"
                    : "Équipe Dédiée PMA & Embryologie"}
                </p>
                <a
                  href="#equipe"
                  className="text-xs font-medium text-wood-dark hover:text-anthracite transition-colors"
                >
                  {lang === "ar" ? "كل الطاقم ←" : "Tout le corps médical →"}
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pmaTeam.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-ivory/75 border border-taupe/15"
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden border border-taupe/25 shrink-0 bg-stone">
                      <SafeImage
                        src={doc.image}
                        alt={t(doc.name)}
                        objectPosition={doc.objectPosition || "center 18%"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="heading-sans text-xs font-semibold text-anthracite truncate">
                        {t(doc.name)}
                      </p>
                      <p className="text-[11px] text-ink-muted truncate">
                        {t(doc.role)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reassuring Confidentiality Bar + Primary PMA Booking CTA */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-taupe/20">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-anthracite/85">
                <HeartHandshake className="w-5 h-5 text-wood-dark shrink-0" strokeWidth={1.5} />
                <span>
                  {lang === "ar"
                    ? "أول استشارة خصوبة مع الطبيب المختص في خصوصية كاملة."
                    : "Entretien initial confidentiel avec un médecin spécialiste en fertilité."}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  href="/pma"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white hover:bg-stone border border-taupe/25 text-xs sm:text-sm font-medium text-anthracite transition-colors"
                >
                  <span>{lang === "ar" ? "صفحة PMA" : "Page Centre PMA"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-mineral rtl:-scale-x-100" />
                </Link>
                <button
                  type="button"
                  onClick={() => onBookSpecialty("pma")}
                  className="btn-lbf-dark inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium shrink-0 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-wood" strokeWidth={1.5} />
                  <span>
                    {lang === "ar"
                      ? "موعد سري في مركز PMA"
                      : "Rendez-vous Confidentiel PMA"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
