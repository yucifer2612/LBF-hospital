"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  ClipboardCheck,
  Sparkles,
  Plane,
  Calendar,
  Building2,
  Clock,
  Check,
  CheckCircle2,
  Share2,
  MessageCircle,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  CARE_PATHWAYS,
  CHECKUP_PACKAGES,
  PREP_CHECKLISTS,
} from "@/data/conciergeData";
import { HOSPITAL_INFO, type SpecialtyId } from "@/data/hospitalData";
import { SafeImage } from "./SafeImage";
import { LuxuryCarouselRail } from "./LuxuryCarouselRail";
import { APPLE_EASE, Reveal, SegmentedTabPill } from "./MotionPrimitives";

interface PatientHubSectionProps {
  onBookWithDoctor: (
    specialtyId: SpecialtyId,
    doctorId?: string,
    note?: string
  ) => void;
  onOpenAi: (tab: "chat" | "voice") => void;
}

type HubTabId = "orientation" | "bilans" | "preparation" | "diaspora";

export function PatientHubSection({
  onBookWithDoctor,
  onOpenAi,
}: PatientHubSectionProps) {
  const { lang, isRtl, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<HubTabId>("orientation");
  const [selectedPathId, setSelectedPathId] = useState(CARE_PATHWAYS[0].id);
  const [selectedChecklistId, setSelectedChecklistId] = useState(
    PREP_CHECKLISTS[0].id
  );
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  const tabs: {
    id: HubTabId;
    label: { fr: string; ar: string };
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    {
      id: "orientation",
      label: { fr: "Orientation", ar: "موجّه المريض" },
      icon: Compass,
    },
    {
      id: "bilans",
      label: { fr: "Bilans Check-Up", ar: "باقات الفحص" },
      icon: Sparkles,
    },
    {
      id: "preparation",
      label: { fr: "Préparation", ar: "دليل التحضير" },
      icon: ClipboardCheck,
    },
    {
      id: "diaspora",
      label: { fr: "Hors-Wilaya & Diaspora", ar: "خارج الولاية والجالية" },
      icon: Plane,
    },
  ];

  const activePath =
    CARE_PATHWAYS.find((p) => p.id === selectedPathId) || CARE_PATHWAYS[0];
  const activeChecklist =
    PREP_CHECKLISTS.find((c) => c.id === selectedChecklistId) ||
    PREP_CHECKLISTS[0];

  const toggleCheck = (key: string) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = activeChecklist.items.filter(
    (_, idx) => checkedMap[`${activeChecklist.id}-${idx}`]
  ).length;

  const shareChecklistWhatsApp = () => {
    const header =
      lang === "ar"
        ? `دليل التحضير — ${t(activeChecklist.title)} (LBF Private Hospital Tipaza)`
        : `Check-list de préparation — ${t(activeChecklist.title)} (LBF Private Hospital Tipaza)`;
    const lines = activeChecklist.items
      .map((item, idx) => `${idx + 1}. ${t(item)}`)
      .join("\n");
    const fullText = `${header}\n\n${lines}\n\n${t(activeChecklist.tip)}\nTél : ${HOSPITAL_INFO.phoneMobileDisplay}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(fullText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const diasporaWhatsapp = `https://wa.me/${HOSPITAL_INFO.whatsappNumber}?text=${encodeURIComponent(
    lang === "ar"
      ? "السلام عليكم، أتواصل من خارج تيبازة / من الخارج لتنسيق مواعيدي في المؤسسة الاستشفائية الخاصة LBF."
      : "Bonjour LBF Private Hospital Tipaza, je réside hors wilaya / à l'étranger et je souhaite coordonner un bilan ou un séjour médical."
  )}`;

  const DirectionalArrow = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section
      id="orientation"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-ivory border-b border-taupe/16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Centered Apple-Style Header */}
        <Reveal className="max-w-2xl mx-auto text-center space-y-3.5">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-taupe-dark">
            {lang === "ar" ? "مسار المريض الذكي" : "Conciergerie Patient"}
          </p>
          <h2 className="editorial-serif text-3xl sm:text-5xl leading-[1.1] text-anthracite">
            {lang === "ar"
              ? "كل ما تحتاجه لتنظيم زيارتك بكل بساطة"
              : "Votre parcours de soins, organisé avec clarté."}
          </h2>
          <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
            {lang === "ar"
              ? "اختر التوجيه المناسب، تصفّح باقات الفحص، جهّز ملفك قبل الزيارة، أو نسّق رحلتك الطبية من خارج تيبازة في مكان واحد."
              : "Orientez-vous vers le bon praticien, découvrez nos bilans coordonnés ou préparez votre venue en quelques instants."}
          </p>
        </Reveal>

        {/* Linear-Style Sliding Pill Segmented Control with Soft Edge Fade */}
        <div className="mt-7 sm:mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label={lang === "ar" ? "أدوات المريض" : "Outils du parcours patient"}
            className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white border border-taupe/20 shadow-[0_2px_12px_rgba(27,31,38,0.04)] overflow-x-auto max-w-full no-scrollbar lbf-scroll-fade"
          >
            {tabs.map((tab) => {
              const active = tab.id === activeTab;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    setActiveTab(tab.id);
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  className={`relative z-10 inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "text-ivory"
                      : "text-ink-muted hover:text-anthracite"
                  }`}
                >
                  {active && <SegmentedTabPill layoutId="patient-hub-pill" />}
                  <Icon
                    className={`w-3.5 h-3.5 ${active ? "text-wood" : "text-taupe-dark"}`}
                    strokeWidth={1.5}
                  />
                  <span>{t(tab.label)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Serene Content Stage */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            {/* TAB 1: Orientation Rapide */}
            {activeTab === "orientation" && (
              <motion.div
                key="hub-orientation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Mobile compact horizontal pill rail (< lg) with crisp shortLabels & auto-centering */}
                <div className="lg:col-span-6">
                  <div className="lg:hidden flex items-center gap-2 overflow-x-auto -mx-4 px-4 pb-2 no-scrollbar lbf-scroll-fade">
                    {CARE_PATHWAYS.map((path) => {
                      const active = path.id === selectedPathId;
                      return (
                        <button
                          key={path.id}
                          type="button"
                          onClick={(e) => {
                            setSelectedPathId(path.id);
                            e.currentTarget.scrollIntoView({
                              behavior: "smooth",
                              inline: "center",
                              block: "nearest",
                            });
                          }}
                          className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? "bg-anthracite text-ivory border-anthracite shadow-[0_6px_16px_rgba(27,31,38,0.14)]"
                              : "bg-white text-anthracite border-taupe/22"
                          }`}
                        >
                          {t(path.shortLabel)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="hidden lg:block space-y-2.5">
                  {CARE_PATHWAYS.map((path) => {
                    const active = path.id === selectedPathId;
                    return (
                      <button
                        key={path.id}
                        type="button"
                        onClick={() => setSelectedPathId(path.id)}
                        className={`w-full text-start px-5 py-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                          active
                            ? "bg-anthracite text-ivory border-anthracite shadow-[0_10px_28px_rgba(27,31,38,0.14)]"
                            : "bg-white border-taupe/18 text-anthracite hover:border-taupe/45"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="heading-sans text-sm font-semibold leading-snug">
                            {t(path.label)}
                          </p>
                          <p
                            className={`text-xs mt-0.5 truncate ${
                              active ? "text-ivory/68" : "text-ink-muted"
                            }`}
                          >
                            {t(path.subtitle)}
                          </p>
                        </div>
                        <DirectionalArrow
                          className={`w-4 h-4 shrink-0 ${
                            active ? "text-wood" : "text-taupe"
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>
                    );
                  })}
                  </div>
                </div>

                <div className="lg:col-span-6 lbf-card rounded-3xl p-5 sm:p-8 space-y-4 sm:space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 sm:pb-4 border-b border-taupe/16 text-[11.5px] sm:text-xs">
                    <span className="font-semibold text-wood-dark">
                      {lang === "ar" ? "الطبيب والقطب المقترح" : "Orientation Recommandée"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-ivory border border-taupe/18 text-taupe-dark">
                      <Building2 className="w-3 h-3 text-mineral shrink-0" strokeWidth={1.6} />
                      <span className="truncate">{t(activePath.floor)}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-taupe/22 shrink-0 bg-stone">
                      <SafeImage
                        src={activePath.recommendedDoctorImage}
                        alt={t(activePath.recommendedDoctorName)}
                        objectPosition={activePath.recommendedDoctorPos || "center 18%"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5 sm:space-y-1">
                      <h3 className="editorial-serif text-xl sm:text-2xl text-anthracite leading-tight">
                        {t(activePath.recommendedDoctorName)}
                      </h3>
                      <p className="text-[11.5px] sm:text-xs text-ink-muted leading-snug">
                        {t(activePath.recommendedDoctorRole)}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-[13.5px] text-ink-muted leading-relaxed bg-ivory/80 rounded-2xl p-3.5 sm:p-4 border border-taupe/15">
                    {t(activePath.prepSummary)}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-anthracite/80">
                    <Clock className="w-3.5 h-3.5 text-wood-dark shrink-0" strokeWidth={1.5} />
                    <span>{t(activePath.nextStepNote)}</span>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onBookWithDoctor(
                          activePath.specialtyId,
                          activePath.recommendedDoctorId
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-wood" strokeWidth={1.5} />
                      <span>
                        {lang === "ar" ? "حجز موعد مباشر" : "Réserver ce parcours"}
                      </span>
                    </button>

                    {activePath.checklistId && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedChecklistId(activePath.checklistId!);
                          setActiveTab("preparation");
                        }}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-ivory hover:bg-stone border border-taupe/22 text-anthracite text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                      >
                        <ClipboardCheck className="w-4 h-4 text-wood-dark" strokeWidth={1.5} />
                        <span>{lang === "ar" ? "التحضير" : "Check-list"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: Signature Check-Up Bilans */}
            {activeTab === "bilans" && (
              <motion.div
                key="hub-bilans"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
              >
                <LuxuryCarouselRail
                  items={CHECKUP_PACKAGES}
                  getKey={(pkg) => pkg.id}
                  desktopBreakpoint="md"
                  cardWidthClass="w-[82vw] max-w-[325px]"
                  desktopGridClass="gap-4 md:gap-5 md:grid-cols-2 lg:grid-cols-4"
                  autoPlayMs={6000}
                  tone="light"
                  ariaLabel={
                    lang === "ar" ? "باقات الفحص الشامل" : "Bilans Check-Up LBF"
                  }
                  renderItem={(pkg) => (
                    <article className="h-full lbf-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6 hover:border-taupe/40 transition-colors">
                      <div className="space-y-4">
                        <span className="inline-block text-[11px] font-medium text-wood-dark">
                          {t(pkg.badge)}
                        </span>
                        <div className="space-y-1.5">
                          <h3 className="heading-sans text-[17px] font-semibold text-anthracite leading-snug">
                            {t(pkg.title)}
                          </h3>
                          <p className="text-xs text-ink-muted leading-relaxed">
                            {t(pkg.subtitle)}
                          </p>
                        </div>
                        <ul className="space-y-2 pt-3 border-t border-taupe/14">
                          {pkg.includes.map((inc, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs text-anthracite/88 leading-snug"
                            >
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-mineral shrink-0 mt-0.5"
                                strokeWidth={1.5}
                              />
                              <span>{t(inc)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onBookWithDoctor(
                            pkg.specialtyId,
                            pkg.recommendedDoctorId,
                            `${t(pkg.title)} — ${
                              lang === "ar"
                                ? "طلب تفاصيل وموعد"
                                : "Demande d'informations et rendez-vous"
                            }`
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                        <span>
                          {lang === "ar" ? "حجز وطلب التفاصيل" : "Demander ce bilan"}
                        </span>
                      </button>
                    </article>
                  )}
                />
              </motion.div>
            )}

            {/* TAB 3: Interactive Preparation Checklists */}
            {activeTab === "preparation" && (
              <motion.div
                key="hub-preparation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="max-w-4xl mx-auto space-y-5"
              >
                <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {PREP_CHECKLISTS.map((chk) => {
                    const active = chk.id === selectedChecklistId;
                    return (
                      <button
                        key={chk.id}
                        type="button"
                        onClick={() => setSelectedChecklistId(chk.id)}
                        className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer border ${
                          active
                            ? "bg-anthracite text-ivory border-anthracite"
                            : "bg-white text-anthracite/75 border-taupe/22 hover:border-taupe/50"
                        }`}
                      >
                        {t(chk.title)}
                      </button>
                    );
                  })}
                </div>

                <div className="lbf-card rounded-3xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-taupe/16">
                    <div>
                      <p className="text-xs font-medium text-wood-dark">
                        {t(activeChecklist.tag)} • {t(activeChecklist.durationHint)}
                      </p>
                      <h3 className="editorial-serif text-2xl sm:text-3xl text-anthracite mt-0.5">
                        {t(activeChecklist.title)}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-taupe-dark">
                        {completedCount}/{activeChecklist.items.length}
                      </span>
                      <button
                        type="button"
                        onClick={shareChecklistWhatsApp}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ivory hover:bg-anthracite hover:text-ivory border border-taupe/22 text-xs font-medium text-anthracite transition-colors cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{lang === "ar" ? "واتساب" : "WhatsApp"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeChecklist.items.map((item, idx) => {
                      const key = `${activeChecklist.id}-${idx}`;
                      const checked = Boolean(checkedMap[key]);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleCheck(key)}
                          className={`text-start p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                            checked
                              ? "bg-mineral-soft/80 border-mineral/35"
                              : "bg-ivory/55 border-taupe/16 hover:border-taupe/40"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                              checked
                                ? "bg-mineral border-mineral text-white"
                                : "bg-white border-taupe/40"
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                          </span>
                          <span
                            className={`text-xs sm:text-[13px] leading-relaxed ${
                              checked ? "line-through text-ink-muted" : "text-anthracite"
                            }`}
                          >
                            {t(item)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs text-ink-muted bg-ivory/80 rounded-xl px-4 py-3 border border-taupe/15">
                    {t(activeChecklist.tip)}
                  </p>
                </div>
              </motion.div>
            )}

            {/* TAB 4: Patients Hors-Wilaya & Diaspora */}
            {activeTab === "diaspora" && (
              <motion.div
                key="hub-diaspora"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="max-w-5xl mx-auto rounded-3xl bg-anthracite text-ivory p-8 sm:p-10 border border-white/10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-champagne">
                      <Plane className="w-4 h-4 text-wood" strokeWidth={1.5} />
                      <span>
                        {lang === "ar"
                          ? "مرضى الولايات الأخرى والجالية بالخارج"
                          : "Patients Hors-Wilaya & Diaspora"}
                      </span>
                    </span>
                    <h3 className="editorial-serif text-3xl sm:text-4xl text-ivory leading-tight">
                      {lang === "ar"
                        ? "رحلتك الطبية إلى تيبازة، منظّمة مسبقاً."
                        : "Votre venue à Tipaza, coordonnée avant le départ."}
                    </h3>
                    <p className="text-sm text-ivory/75 leading-relaxed">
                      {lang === "ar"
                        ? "نجمع لكم الاستشارة، التحاليل المخبرية، السكانير أو متابعة مركز PMA وحجز الجناح الخاص VIP في جدول متكامل لتقليل عناء التنقل."
                        : "Nous regroupons vos consultations spécialisées, bilans biologiques, imagerie Siemens ou protocole PMA et préparons votre suite VIP pour un séjour serein."}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <a
                        href={diasporaWhatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-lbf-gold inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium"
                      >
                        <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                        <span>
                          {lang === "ar" ? "تنسيق عبر واتساب" : "Coordination WhatsApp"}
                        </span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onOpenAi("voice")}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/18 text-ivory text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                      >
                        <span>
                          {lang === "ar" ? "استفسار صوتي فوري" : "Parler à l'assistant vocal"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    {[
                      {
                        n: "01",
                        t: {
                          fr: "Pré-étude de votre dossier par WhatsApp",
                          ar: "مراجعة مسبقة لملفك عبر واتساب أو الهاتف",
                        },
                      },
                      {
                        n: "02",
                        t: {
                          fr: "Regroupement consultation, labo & scanner sur un créneau",
                          ar: "تجميع الاستشارة والمخبر والسكانير في زيارة واحدة",
                        },
                      },
                      {
                        n: "03",
                        t: {
                          fr: "Réservation anticipée de votre suite privée VIP",
                          ar: "حجز مسبق لغرفتك أو جناحك الخاص VIP",
                        },
                      },
                    ].map((s) => (
                      <div
                        key={s.n}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-white/6 border border-white/10"
                      >
                        <span className="editorial-serif text-xl text-wood shrink-0">
                          {s.n}
                        </span>
                        <span className="text-xs sm:text-[13px] text-ivory/90">
                          {t(s.t)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
