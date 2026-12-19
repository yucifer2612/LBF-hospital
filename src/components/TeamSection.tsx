"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Calendar,
  Instagram,
  CheckCircle2,
  Quote,
  ArrowUpRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import {
  MEDICAL_TEAM,
  TEAM_FILTER_TABS,
  HOSPITAL_INFO,
  type SpecialtyId,
  type TeamFilterId,
  type TeamMember,
} from "@/data/hospitalData";
import { SafeImage } from "./SafeImage";
import { LuxuryCarouselRail } from "./LuxuryCarouselRail";
import {
  APPLE_EASE,
  Reveal,
  SegmentedTabPill,
  acquireScrollLock,
  releaseScrollLock,
} from "./MotionPrimitives";

interface TeamSectionProps {
  onBookSpecialty: (specialtyId: SpecialtyId, doctorId?: string) => void;
}

export function TeamSection({ onBookSpecialty }: TeamSectionProps) {
  const { lang, t } = useLanguage();
  const cms = useSiteCms();
  const [activeFilter, setActiveFilter] = useState<TeamFilterId>("all");
  const [activeMember, setActiveMember] = useState<TeamMember | null>(null);

  const filteredMembers = useMemo(() => {
    const ovMap = cms.doctorOverrides || {};
    const merged = MEDICAL_TEAM.filter((m) => !ovMap[m.id]?.hidden).map((m) => {
      const ov = ovMap[m.id];
      if (!ov) return m;
      return {
        ...m,
        image: ov.imageUrl || m.image,
        role: {
          fr: ov.roleFr || m.role.fr,
          ar: ov.roleAr || m.role.ar,
        },
        bio: {
          fr: ov.bioFr || m.bio.fr,
          ar: ov.bioAr || m.bio.ar,
        },
      };
    });
    if (activeFilter === "all") return merged;
    return merged.filter((m) => m.teamFilter === activeFilter);
  }, [activeFilter, cms.doctorOverrides]);

  useEffect(() => {
    if (!activeMember) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveMember(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeMember]);

  return (
    <section
      id="equipe"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-ivory border-b border-taupe/16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Apple-Style Header */}
        <Reveal className="max-w-2xl mx-auto text-center space-y-3.5">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-taupe-dark">
            {lang === "ar"
              ? "الطاقم الطبي والأخصائيون"
              : "Corps Médical & Spécialistes"}
          </p>
          <h2 className="editorial-serif text-3xl sm:text-5xl leading-[1.1] text-anthracite">
            {lang === "ar"
              ? "أخصائيون يجمعون بين الدقة والإنسانية"
              : "L'excellence clinique incarnée."}
          </h2>
          <p className="text-sm text-ink-muted">
            {lang === "ar"
              ? "اضغط على أي طبيب لاكتشاف اختصاصاته الدقيقة وحجز موعد معه مباشرة."
              : "Cliquez sur un praticien pour consulter ses actes et réserver directement."}
          </p>
        </Reveal>

        {/* Linear-Style Sliding Pill Specialty Filters with Soft Edge Fade */}
        <div className="mt-7 sm:mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label={
              lang === "ar" ? "تصفية حسب التخصص" : "Filtrer par spécialité"
            }
            className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white border border-taupe/20 shadow-[0_2px_12px_rgba(27,31,38,0.04)] overflow-x-auto max-w-full no-scrollbar lbf-scroll-fade"
          >
            {TEAM_FILTER_TABS.map((tab) => {
              const active = tab.id === activeFilter;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    setActiveFilter(tab.id);
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  className={`relative z-10 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active ? "text-ivory" : "text-ink-muted hover:text-anthracite"
                  }`}
                >
                  {active && <SegmentedTabPill layoutId="team-filter-pill" />}
                  <span>{t(tab.label)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Apple Leadership Minimalist 3-Column Grid (Desktop) / Auto-Glide Depth Carousel (Mobile) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFilter}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25, ease: APPLE_EASE }}
          >
            <LuxuryCarouselRail
              className="mt-7 sm:mt-10"
              items={filteredMembers}
              getKey={(member) => member.id}
              resetKey={activeFilter}
              desktopBreakpoint="sm"
              cardWidthClass="w-[79vw] max-w-[308px]"
              desktopGridClass="gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
              autoPlayMs={5500}
              tone="light"
              ariaLabel={
                lang === "ar" ? "الطاقم الطبي" : "Équipe médicale LBF"
              }
              renderItem={(member) => (
                <div className="h-full group lbf-card rounded-2xl overflow-hidden flex flex-col justify-between transition-all hover:border-taupe/45 hover:shadow-[0_14px_34px_rgba(27,31,38,0.07)]">
                  <button
                    type="button"
                    onClick={() => setActiveMember(member)}
                    className="text-start flex-1 flex flex-col cursor-pointer"
                  >
                    <div className="relative aspect-[4/3.4] w-full overflow-hidden bg-stone">
                      <SafeImage
                        src={member.image}
                        alt={t(member.name)}
                        objectPosition={member.objectPosition || "center 18%"}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-anthracite/35 via-transparent to-transparent opacity-60" />
                      <span className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/88 text-anthracite flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" strokeWidth={1.5} />
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 space-y-1">
                      <h3 className="editorial-serif text-2xl text-anthracite leading-snug">
                        {t(member.name)}
                      </h3>
                      <p className="text-xs font-medium text-wood-dark line-clamp-1">
                        {t(member.role)}
                      </p>
                    </div>
                  </button>

                  <div className="px-4 sm:px-5 py-3.5 bg-ivory/50 border-t border-taupe/14 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveMember(member)}
                      className="text-xs font-medium text-taupe-dark hover:text-anthracite transition-colors cursor-pointer"
                    >
                      {lang === "ar" ? "عرض التخصصات" : "Voir le profil"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onBookSpecialty(member.specialtyId, member.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3 h-3 text-wood" strokeWidth={1.5} />
                      <span>{lang === "ar" ? "موعد" : "Rendez-vous"}</span>
                    </button>
                  </div>
                </div>
              )}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Specialist Full Profile & Clinical Acts Modal */}
      <AnimatePresence>
        {activeMember && (
          <div
            className="fixed inset-0 h-[100dvh] z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden overscroll-none"
            role="dialog"
            aria-modal="true"
            aria-labelledby="specialist-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveMember(null)}
              className="fixed inset-0 bg-anthracite/75 backdrop-blur-xs touch-none overscroll-none"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: APPLE_EASE }}
              className="relative z-10 w-full max-w-2xl bg-ivory rounded-2xl overflow-hidden overscroll-none shadow-2xl border border-taupe/25 max-h-[90dvh] flex flex-col"
            >
              <div className="relative h-64 sm:h-72 bg-anthracite shrink-0 overflow-hidden touch-none">
                <SafeImage
                  src={activeMember.image}
                  alt={t(activeMember.name)}
                  objectPosition={activeMember.objectPosition || "center 18%"}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-anthracite via-anthracite/30 to-transparent" />

                <button
                  type="button"
                  onClick={() => setActiveMember(null)}
                  className="absolute top-4 end-4 w-9 h-9 rounded-full bg-anthracite/75 hover:bg-anthracite text-ivory border border-white/15 flex items-center justify-center cursor-pointer"
                  aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>

                <div className="absolute bottom-5 inset-x-6 text-ivory space-y-1">
                  <p className="text-xs font-medium text-champagne">
                    {t(activeMember.role)}
                  </p>
                  <h3
                    id="specialist-modal-title"
                    className="editorial-serif text-3xl leading-tight"
                  >
                    {t(activeMember.name)}
                  </h3>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-6 sm:p-7 space-y-5">
                <blockquote className="p-4 rounded-xl bg-white border border-taupe/18 flex items-start gap-3">
                  <Quote
                    className="w-4 h-4 text-wood-dark shrink-0 mt-1"
                    strokeWidth={1.5}
                  />
                  <p className="editorial-serif italic text-base sm:text-lg text-anthracite leading-snug">
                    « {t(activeMember.motto)} »
                  </p>
                </blockquote>

                <p className="text-sm text-ink-muted leading-relaxed">
                  {t(activeMember.bio)}
                </p>

                <div className="space-y-3 bg-white p-5 rounded-xl border border-taupe/18">
                  <p className="text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                    {lang === "ar"
                      ? "مجالات الخبرة والتدخلات الطبية"
                      : "Domaines d'expertise & actes pratiqués"}
                  </p>
                  <ul className="space-y-2.5">
                    {activeMember.expertise.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-anthracite"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-mineral shrink-0 mt-0.5"
                          strokeWidth={1.5}
                        />
                        <span>{t(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <a
                    href={HOSPITAL_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-taupe/25 hover:border-anthracite text-xs font-medium text-anthracite transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-wood-dark" strokeWidth={1.5} />
                    <span dir="ltr">{HOSPITAL_INFO.instagramHandle}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      const specId = activeMember.specialtyId;
                      const docId = activeMember.id;
                      setActiveMember(null);
                      onBookSpecialty(specId, docId);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-wood" strokeWidth={1.5} />
                    <span>
                      {lang === "ar"
                        ? "حجز استشارة مع هذا الطبيب"
                        : "Prendre rendez-vous avec ce praticien"}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
