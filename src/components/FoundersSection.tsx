"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Instagram,
  Calendar,
  Play,
  X,
  Award,
  Volume2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import {
  FOUNDERS,
  HOSPITAL_FILM,
  type SpecialtyId,
} from "@/data/hospitalData";
import { SafeImage } from "./SafeImage";
import { LuxuryCarouselRail } from "./LuxuryCarouselRail";
import {
  Reveal,
  ArchitecturalRule,
  acquireScrollLock,
  releaseScrollLock,
} from "./MotionPrimitives";

interface FoundersSectionProps {
  onBookSpecialty: (specialtyId: SpecialtyId, doctorId?: string) => void;
}

export function FoundersSection({ onBookSpecialty }: FoundersSectionProps) {
  const { lang, t } = useLanguage();
  const cms = useSiteCms();
  const [filmOpen, setFilmOpen] = useState(false);

  const liveFounders = useMemo(() => {
    const ovMap = cms.doctorOverrides || {};
    return FOUNDERS.map((f) => {
      const ov = ovMap[f.id];
      if (!ov) return f;
      return {
        ...f,
        image: ov.imageUrl || f.image,
        title: {
          fr: ov.roleFr || f.title.fr,
          ar: ov.roleAr || f.title.ar,
        },
        bio: {
          fr: ov.bioFr || f.bio.fr,
          ar: ov.bioAr || f.bio.ar,
        },
      };
    });
  }, [cms.doctorOverrides]);

  useEffect(() => {
    if (!filmOpen) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilmOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [filmOpen]);

  return (
    <section
      id="fondateurs"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-anthracite text-ivory relative overflow-hidden"
    >
      {/* Subtle warm ambient light matching the founders' studio backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 15%, rgba(156, 126, 99, 0.24), transparent 46%), radial-gradient(circle at 84% 82%, rgba(45, 76, 80, 0.3), transparent 48%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Watch Official Film CTA */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/14 text-xs font-medium text-champagne">
              <Award className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
              <span>
                {lang === "ar"
                  ? "المؤسِّسون والإدارة الطبية"
                  : "Direction & Co-Fondateurs"}
              </span>
            </div>

            <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] text-ivory">
              {lang === "ar"
                ? "رؤية طبية مشتركة بقيادة مؤسِّسي المؤسسة الاستشفائية LBF"
                : "Fondée par des médecins, dédiée à l'excellence clinique."}
            </h2>
            <p className="text-sm sm:text-[15px] text-ivory/75 leading-relaxed">
              {lang === "ar"
                ? "أسس المستشفى الخاص LBF ثلاثة أطباء أخصائيين مرموقين في طب النساء والتوليد والمساعدة الطبية على الإنجاب، لتقديم مستوى استشفائي متميز في قلب تيبازة."
                : "Née de l'alliance de trois médecins spécialistes reconnus en gynécologie-obstétrique et fertilité, LBF Private Hospital porte une ambition claire : offrir à Tipaza des soins de référence dans un cadre irréprochable."}
            </p>
          </div>

          {/* Launch Official Film Button */}
          <button
            type="button"
            onClick={() => setFilmOpen(true)}
            className="group inline-flex items-center gap-3.5 px-5 py-3 rounded-full bg-white/8 hover:bg-white/14 border border-white/18 text-ivory transition-colors self-start lg:self-auto cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-wood group-hover:bg-wood-dark text-white flex items-center justify-center transition-colors shrink-0">
              <Play className="w-3.5 h-3.5 fill-current ms-0.5" strokeWidth={1.5} />
            </span>
            <div className="text-start">
              <span className="block text-xs font-semibold text-ivory">
                {lang === "ar"
                  ? "شاهد الفيديو التعريفي"
                  : "Découvrir le film LBF"}
              </span>
              <span className="block text-[11px] text-champagne">
                {lang === "ar"
                  ? "جولة مرئية داخل المؤسسة"
                  : "Immersion vidéo avec son"}
              </span>
            </div>
          </button>
        </Reveal>
        <ArchitecturalRule tone="dark" />

        {/* 3 Co-Founders Editorial Portrait Cards (Apple Auto-Glide Depth Carousel on Mobile, 3-Col Grid on Desktop) */}
        <LuxuryCarouselRail
          className="mt-8 lg:mt-12"
          items={liveFounders}
          getKey={(founder) => founder.id}
          desktopBreakpoint="lg"
          cardWidthClass="w-[84vw] max-w-[360px]"
          desktopGridClass="gap-4 lg:gap-6 lg:grid-cols-3"
          autoPlayMs={6500}
          tone="dark"
          ariaLabel={
            lang === "ar" ? "المؤسسون والإدارة الطبية" : "Direction & Co-Fondateurs"
          }
          renderItem={(founder) => (
            <div className="h-full group rounded-2xl overflow-hidden bg-anthracite-soft border border-white/12 flex flex-col justify-between shadow-[0_20px_48px_rgba(0,0,0,0.28)]">
              <div>
                {/* Cinema Interview Portrait */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#151920]">
                  <SafeImage
                    src={founder.image}
                    alt={t(founder.name)}
                    objectPosition={founder.objectPosition}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-anthracite-soft via-transparent to-black/15" />

                  <span className="absolute top-3.5 start-3.5 px-3 py-1 rounded-full bg-anthracite/82 backdrop-blur-md border border-white/15 text-[11px] font-medium text-champagne">
                    {t(founder.badge)}
                  </span>
                </div>

                {/* Biography & Credentials */}
                <div className="p-5 sm:p-6 space-y-2.5 sm:space-y-3">
                  <div className="space-y-1">
                    <h3 className="editorial-serif text-2xl sm:text-[26px] text-ivory leading-snug">
                      {t(founder.name)}
                    </h3>
                    <p className="text-xs font-semibold text-wood">
                      {t(founder.title)}
                    </p>
                    <p className="text-xs text-champagne/88">
                      {t(founder.specialty)}
                    </p>
                  </div>

                  <p className="text-xs sm:text-[13.5px] text-ivory/75 leading-relaxed pt-0.5">
                    {t(founder.bio)}
                  </p>
                </div>
              </div>

              {/* Footer Links: Official Instagram + Consultation CTA */}
              <div className="px-5 sm:px-6 py-3.5 sm:py-4 bg-anthracite/75 border-t border-white/10 flex items-center justify-between gap-3">
                <a
                  href={founder.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-ivory/75 hover:text-champagne transition-colors truncate"
                >
                  <Instagram className="w-3.5 h-3.5 text-wood shrink-0" strokeWidth={1.5} />
                  <span dir="ltr" className="truncate">
                    {founder.instagramHandle}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => onBookSpecialty(founder.specialtyId, founder.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-wood text-ivory text-xs font-medium transition-colors shrink-0 cursor-pointer"
                >
                  <Calendar className="w-3 h-3" strokeWidth={1.5} />
                  <span>{lang === "ar" ? "موعد" : "Consulter"}</span>
                </button>
              </div>
            </div>
          )}
        />
      </div>

      {/* Full Institutional Film Cinema Modal */}
      <AnimatePresence>
        {filmOpen && (
          <div
            className="fixed inset-0 h-[100dvh] z-50 flex items-center justify-center p-4 sm:p-8 overflow-hidden overscroll-none touch-none"
            role="dialog"
            aria-modal="true"
            aria-label={t(HOSPITAL_FILM.title)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFilmOpen(false)}
              className="fixed inset-0 bg-[#0E1116]/92 backdrop-blur-md touch-none overscroll-none"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 w-full max-w-4xl rounded-2xl overflow-hidden bg-anthracite border border-white/15 shadow-2xl"
            >
              <div className="px-5 py-3.5 bg-anthracite-soft border-b border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs text-ivory">
                  <Volume2 className="w-4 h-4 text-wood" strokeWidth={1.5} />
                  <span className="font-medium">{t(HOSPITAL_FILM.title)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFilmOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-ivory flex items-center justify-center cursor-pointer"
                  aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="aspect-video w-full bg-black">
                <video
                  src={HOSPITAL_FILM.src}
                  poster={HOSPITAL_FILM.poster}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
