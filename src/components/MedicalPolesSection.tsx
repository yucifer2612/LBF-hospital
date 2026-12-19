"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Stethoscope,
  Baby,
  HeartPulse,
  Microscope,
  ScanLine,
  Activity,
  ShieldAlert,
  Syringe,
  Clock,
  CheckCircle2,
  X,
  Calendar,
  ChevronRight,
  ChevronLeft,
  Building2,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  MEDICAL_POLES,
  SPECIALTIES,
  getPractitionersForSpecialty,
  type PoleId,
  type SpecialtyId,
  type SpecialtyItem,
} from "@/data/hospitalData";
import { SafeImage } from "./SafeImage";
import {
  Reveal,
  ArchitecturalRule,
  StaggerGroup,
  StaggerItem,
  SegmentedTabPill,
  acquireScrollLock,
  releaseScrollLock,
} from "./MotionPrimitives";

interface MedicalPolesSectionProps {
  onBookSpecialty: (specialtyId: SpecialtyId, doctorId?: string) => void;
}

const SPECIALTY_ICONS: Record<SpecialtyId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  pma: Sparkles,
  gynecologie: HeartPulse,
  pediatrie: Baby,
  chirurgie: Activity,
  anesthesie: Syringe,
  gastrologie: Stethoscope,
  hematologie: Microscope,
  radiologie: ScanLine,
  biologie: Microscope,
  urgences: ShieldAlert,
};

export function MedicalPolesSection({
  onBookSpecialty,
}: MedicalPolesSectionProps) {
  const { lang, isRtl, t } = useLanguage();
  const [selectedSpecialty, setSelectedSpecialty] =
    useState<SpecialtyItem | null>(null);
  const [activeMobilePole, setActiveMobilePole] =
    useState<PoleId>("mere-enfant");

  const mobilePoleTabs: { id: PoleId; shortFr: string; shortAr: string }[] = [
    { id: "mere-enfant", shortFr: "Mère & PMA", shortAr: "الأم و PMA" },
    { id: "chirurgie-critiques", shortFr: "Chirurgie", shortAr: "الجراحة" },
    { id: "medecine-specialites", shortFr: "Médecine", shortAr: "الطب" },
    { id: "diagnostic", shortFr: "Diagnostic", shortAr: "التشخيص" },
  ];

  useEffect(() => {
    if (!selectedSpecialty) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedSpecialty(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedSpecialty]);

  const DirectionalChevron = isRtl ? ChevronLeft : ChevronRight;
  const drawerPractitioners = selectedSpecialty
    ? getPractitionersForSpecialty(selectedSpecialty.id)
    : [];

  return (
    <section
      id="poles"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-stone relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 pb-7 sm:pb-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-taupe-dark">
              {lang === "ar" ? "الأقطاب الطبية المتخصصة" : "Pôles d'Excellence"}
            </p>
            <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] text-anthracite">
              {lang === "ar"
                ? "رعاية طبية وجراحية متكاملة تحت سقف واحد"
                : "Une médecine pluridisciplinaire, organisée par pôles."}
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-ink-muted max-w-md leading-relaxed">
            {lang === "ar"
              ? "اضغط على أي تخصص لاكتشاف التجهيزات، الفحوصات، أيام الاستشارة وحجز موعدك مباشرة في القسم المناسب."
              : "Sélectionnez une spécialité pour consulter le plateau technique associé, les jours de consultation et réserver directement dans le service concerné."}
          </p>
        </Reveal>
        <ArchitecturalRule />

        {/* Mobile Pole Selector Tabs (< lg) — Cuts ~2000px of vertical scroll while keeping every specialty 1 tap away */}
        <div className="lg:hidden mt-6">
          <div
            role="tablist"
            aria-label={lang === "ar" ? "الأقطاب الطبية" : "Pôles médicaux"}
            className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-taupe/22 shadow-[0_2px_10px_rgba(27,31,38,0.04)] overflow-x-auto max-w-full no-scrollbar lbf-scroll-fade"
          >
            {mobilePoleTabs.map((tab) => {
              const active = activeMobilePole === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    setActiveMobilePole(tab.id);
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  className={`relative z-10 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active ? "text-ivory" : "text-ink-muted hover:text-anthracite"
                  }`}
                >
                  {active && <SegmentedTabPill layoutId="mobile-pole-pill" />}
                  <span>{lang === "ar" ? tab.shortAr : tab.shortFr}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Architectural Bento Grid of 5 Poles with Quiet Stagger */}
        <StaggerGroup stagger={0.075} className="mt-5 lg:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
          {MEDICAL_POLES.map((pole, idx) => {
            // Asymmetric editorial grid rhythm:
            // Pole 1 (Mère-Enfant & PMA, 3 specialties): 7 cols
            // Pole 2 (Chirurgie & Soins Critiques, 2 specialties): 5 cols
            // Pole 3 (Médecine & Spécialités, 2 specialties): 5 cols
            // Pole 4 (Diagnostic & Plateau Technique, 2 specialties): 7 cols
            // Pole 5 (Urgences 24/7): full 12 cols sleek dark architectural banner
            const colSpan =
              idx === 0
                ? "lg:col-span-7"
                : idx === 1
                ? "lg:col-span-5"
                : idx === 2
                ? "lg:col-span-5"
                : idx === 3
                ? "lg:col-span-7"
                : "lg:col-span-12";

            const isEmergency = pole.accent === "emergency";
            const mobileVisibility =
              isEmergency || pole.id === activeMobilePole
                ? "flex"
                : "hidden lg:flex";

            if (isEmergency) {
              const urg = SPECIALTIES.urgences;
              return (
                <StaggerItem
                  key={pole.id}
                  className={`${colSpan} rounded-2xl bg-anthracite text-ivory p-7 sm:p-9 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6`}
                >
                  <div className="space-y-3 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emergency/20 border border-emergency/40 text-xs font-medium text-red-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emergency" />
                        {lang === "ar" ? "مفتوح 24/24 • 7/7" : "Ouvert 24h/24 • 7j/7"}
                      </span>
                      <span className="text-xs text-ivory/65">
                        {t(pole.floorTag)}
                      </span>
                    </div>
                    <h3 className="editorial-serif text-2xl sm:text-3xl text-ivory">
                      {t(pole.name)}
                    </h3>
                    <p className="text-sm text-ivory/78 leading-relaxed">
                      {t(pole.subtitle)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedSpecialty(urg)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-ivory text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                    >
                      <span>
                        {lang === "ar" ? "تفاصيل القسم" : "Voir le protocole"}
                      </span>
                      <DirectionalChevron className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <a
                      href="tel:+213550874242"
                      dir="ltr"
                      className="btn-lbf-gold inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium"
                    >
                      <span>0550 87 42 42</span>
                    </a>
                  </div>
                </StaggerItem>
              );
            }

            return (
              <StaggerItem
                key={pole.id}
                className={`${colSpan} ${mobileVisibility} lbf-card rounded-2xl p-5 sm:p-8 flex-col justify-between gap-5 sm:gap-6`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-taupe/22 shrink-0 bg-stone hidden sm:block">
                        <SafeImage
                          src={pole.previewImage}
                          alt={t(pole.name)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe-dark">
                          <Building2
                            className={`w-3.5 h-3.5 ${
                              pole.accent === "wood"
                                ? "text-wood-dark"
                                : "text-mineral"
                            }`}
                            strokeWidth={1.5}
                          />
                          {t(pole.floorTag)}
                        </span>
                        <h3 className="heading-sans text-xl sm:text-[22px] font-semibold text-anthracite tracking-tight mt-0.5">
                          {t(pole.name)}
                        </h3>
                      </div>
                    </div>
                    {pole.accent === "wood" && (
                      <span className="px-2.5 py-1 rounded-full bg-wood/12 text-wood-dark text-[11px] font-medium shrink-0">
                        {lang === "ar" ? "مركز PMA رائد" : "Centre PMA Dédié"}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {t(pole.subtitle)}
                  </p>
                </div>

                {/* Clickable Specialties List inside the Pole */}
                <div className="grid grid-cols-1 gap-3">
                  {pole.specialtyIds.map((specId) => {
                    const spec = SPECIALTIES[specId];
                    const Icon = SPECIALTY_ICONS[specId];
                    return (
                      <button
                        key={specId}
                        type="button"
                        onClick={() => setSelectedSpecialty(spec)}
                        className={`group w-full text-start p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                          spec.flagship
                            ? "bg-[#FBF9F6] border-wood/38 hover:border-wood/75"
                            : "bg-ivory/65 border-taupe/18 hover:bg-ivory hover:border-mineral/32"
                        }`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                              spec.flagship
                                ? "bg-wood/12 border-wood/30 text-wood-dark"
                                : "bg-white border-taupe/20 text-taupe-dark group-hover:text-mineral group-hover:border-mineral/30"
                            }`}
                          >
                            <Icon className="w-4 h-4" strokeWidth={1.5} />
                          </div>
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="heading-sans text-[15px] font-semibold text-anthracite">
                                {t(spec.name)}
                              </span>
                            </div>
                            <p className="text-xs sm:text-[13px] text-ink-muted leading-relaxed line-clamp-2">
                              {t(spec.shortDesc)}
                            </p>
                            {spec.highlightNote && (
                              <div className="pt-1">
                                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-wood-dark">
                                  <Clock className="w-3 h-3" strokeWidth={1.5} />
                                  {t(spec.highlightNote)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <span className="w-8 h-8 rounded-full border border-taupe/20 bg-white flex items-center justify-center shrink-0 text-taupe-dark group-hover:bg-anthracite group-hover:text-ivory group-hover:border-anthracite transition-colors mt-0.5">
                          <DirectionalChevron className="w-4 h-4" strokeWidth={1.5} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>

      {/* Slide-Over Specialty Detail Drawer */}
      <AnimatePresence>
        {selectedSpecialty && (
          <div
            className="fixed inset-0 h-[100dvh] z-50 flex justify-end overflow-hidden overscroll-none"
            role="dialog"
            aria-modal="true"
            aria-labelledby="specialty-drawer-title"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSpecialty(null)}
              className="fixed inset-0 bg-anthracite/55 backdrop-blur-xs touch-none overscroll-none"
            />

            {/* Drawer Panel */}
            <motion.aside
              initial={{ x: isRtl ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "-100%" : "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 w-full max-w-xl bg-ivory h-full shadow-2xl border-s border-taupe/25 flex flex-col overflow-hidden overscroll-none"
            >
              {/* Header Image & Close */}
              <div className="relative h-56 shrink-0 bg-anthracite touch-none">
                <SafeImage
                  src={selectedSpecialty.image}
                  alt={t(selectedSpecialty.name)}
                  objectPosition={selectedSpecialty.objectPosition || "center"}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-anthracite/90 via-anthracite/35 to-anthracite/20" />
                <button
                  type="button"
                  onClick={() => setSelectedSpecialty(null)}
                  className="absolute top-4 end-4 w-10 h-10 rounded-full bg-anthracite/70 hover:bg-anthracite text-ivory backdrop-blur-md border border-white/15 flex items-center justify-center cursor-pointer transition-colors"
                  aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <div className="absolute bottom-5 inset-x-6 space-y-1.5 text-ivory">
                  <span className="inline-block text-[11px] font-medium tracking-wider uppercase text-champagne">
                    {t(selectedSpecialty.floor)}
                  </span>
                  <h3
                    id="specialty-drawer-title"
                    className="editorial-serif text-2xl sm:text-3xl leading-tight"
                  >
                    {t(selectedSpecialty.name)}
                  </h3>
                </div>
              </div>

              {/* Scrollable Clinical Body */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-6 py-6 space-y-6">
                {/* Consultation Days Highlight */}
                <div className="p-4 rounded-xl bg-white border border-taupe/20 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-wood-dark mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-xs font-medium text-taupe-dark">
                      {lang === "ar" ? "أيام ومواعيد الاستشارة" : "Jours de consultation"}
                    </p>
                    <p className="text-sm font-medium text-anthracite mt-0.5">
                      {t(selectedSpecialty.consultationDays)}
                    </p>
                  </div>
                </div>

                {/* Verified LBF Practitioners in this Service */}
                {drawerPractitioners.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="heading-sans text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                      {lang === "ar"
                        ? "الأطباء والأخصائيون في هذا القسم"
                        : "Praticiens du service"}
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {drawerPractitioners.map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => {
                            const specId = selectedSpecialty.id;
                            setSelectedSpecialty(null);
                            onBookSpecialty(specId, doc.id);
                          }}
                          className="group w-full text-start flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-taupe/20 hover:border-mineral/40 hover:shadow-xs transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-full overflow-hidden border border-taupe/25 shrink-0 bg-stone">
                              <SafeImage
                                src={doc.image}
                                alt={t(doc.name)}
                                objectPosition={doc.objectPosition || "center 18%"}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="heading-sans text-sm font-semibold text-anthracite truncate group-hover:text-mineral transition-colors">
                                {t(doc.name)}
                              </p>
                              <p className="text-xs text-ink-muted truncate">
                                {t(doc.role)}
                              </p>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-mineral-soft/80 text-mineral text-[11px] font-medium shrink-0 group-hover:bg-anthracite group-hover:text-ivory transition-colors">
                            <Calendar className="w-3 h-3" strokeWidth={1.5} />
                            <span>{lang === "ar" ? "حجز" : "RDV"}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Full Overview */}
                <div className="space-y-2">
                  <h4 className="heading-sans text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                    {lang === "ar" ? "نظرة عامة عن القسم" : "Présentation du service"}
                  </h4>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {t(selectedSpecialty.fullDesc)}
                  </p>
                </div>

                {/* Procedures */}
                <div className="space-y-3">
                  <h4 className="heading-sans text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                    {lang === "ar" ? "الفحوصات والتدخلات الطبية" : "Actes & prises en charge"}
                  </h4>
                  <ul className="space-y-2">
                    {selectedSpecialty.procedures.map((proc, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-anthracite"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-mineral shrink-0 mt-0.5"
                          strokeWidth={1.5}
                        />
                        <span>{t(proc)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Equipment */}
                <div className="space-y-3">
                  <h4 className="heading-sans text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                    {lang === "ar" ? "التجهيزات الطبية المتوفرة" : "Plateau technique associé"}
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {selectedSpecialty.equipment.map((eq, i) => (
                      <div
                        key={i}
                        className="px-4 py-3 rounded-xl bg-mineral-soft/55 border border-mineral/15 text-sm text-anthracite"
                      >
                        {t(eq)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sticky Footer Action */}
              <div className="p-5 bg-white border-t border-taupe/20 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSpecialty(null)}
                  className="px-4 py-2.5 rounded-full border border-taupe/30 text-sm font-medium text-anthracite hover:bg-ivory transition-colors cursor-pointer"
                >
                  {lang === "ar" ? "إغلاق" : "Fermer"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedSpecialty.id;
                    setSelectedSpecialty(null);
                    onBookSpecialty(id);
                  }}
                  className="btn-lbf-dark flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-medium cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-wood" strokeWidth={1.5} />
                  <span>
                    {lang === "ar"
                      ? "حجز موعد في هذا القسم"
                      : "Réserver dans ce service"}
                  </span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
