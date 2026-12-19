"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, ExternalLink, Star, BadgeCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import { HOSPITAL_INFO, TESTIMONIALS } from "@/data/hospitalData";
import { Reveal } from "./MotionPrimitives";

export function TestimonialsSection() {
  const { lang, isRtl, t } = useLanguage();
  const cms = useSiteCms();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchXRef = useRef<number | null>(null);

  const activeList = useMemo(() => {
    const hidden = new Set(cms.hiddenTestimonialIds || []);
    const custom = (cms.customTestimonials || []).map((c) => ({
      id: c.id,
      author: { fr: c.authorFr, ar: c.authorAr },
      department: { fr: c.departmentFr, ar: c.departmentAr },
      quote: { fr: c.quoteFr, ar: c.quoteAr },
      sourceMeta: { fr: c.sourceMetaFr, ar: c.sourceMetaAr },
    }));
    const base = TESTIMONIALS.filter((item) => !hidden.has(item.id));
    const combined = [...custom, ...base];
    return combined.length > 0 ? combined : TESTIMONIALS;
  }, [cms.customTestimonials, cms.hiddenTestimonialIds]);

  const safeIndex = index % activeList.length;
  const current = activeList[safeIndex];

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeList.length);
    }, 7000);
    return () => window.clearInterval(id);
  }, [paused, activeList.length]);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % activeList.length);
  };

  return (
    <section
      id="temoignages"
      className="py-14 sm:py-20 lg:py-28 bg-stone border-b border-taupe/18"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-taupe/22 text-xs font-medium text-anthracite">
            <span className="inline-flex items-center gap-0.5 text-wood" aria-label="5/5">
              {[0, 1, 2, 3, 4].map((s) => (
                <Star key={s} className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
              ))}
            </span>
            <span className="text-taupe/40">•</span>
            <span className="text-mineral font-semibold">
              {lang === "ar" ? "آراء حقيقية موثّقة من Google Maps" : "Avis authentiques vérifiés sur Google"}
            </span>
          </div>
          <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[46px] italic font-normal text-anthracite leading-tight">
            « {t(HOSPITAL_INFO.testimonialSlogan)} »
          </h2>
        </Reveal>

        {/* Minimalist Editorial Quote Card */}
        <Reveal delay={0.08}>
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={(e) => {
            touchXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const startX = touchXRef.current;
            const endX = e.changedTouches[0]?.clientX;
            touchXRef.current = null;
            if (startX === null || endX === undefined) return;
            const delta = endX - startX;
            if (Math.abs(delta) < 42) return;
            setPaused(true);
            if (isRtl ? delta > 0 : delta < 0) {
              handleNext();
            } else {
              handlePrev();
            }
          }}
          className="lbf-card rounded-3xl p-6 sm:p-12 lg:p-14 relative shadow-[0_14px_40px_rgba(27,31,38,0.04)]"
        >
          <div className="flex flex-col items-center gap-3 mb-6">
            <span className="w-11 h-11 rounded-full bg-ivory border border-taupe/20 flex items-center justify-center text-wood-dark">
              <Quote className="w-5 h-5" strokeWidth={1.5} />
            </span>
            <div className="inline-flex items-center gap-1 text-wood" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((s) => (
                <Star key={s} className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
              ))}
            </div>
          </div>

          <div className="min-h-[210px] sm:min-h-[175px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={current.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="text-center space-y-6 max-w-3xl mx-auto"
              >
                <p className="editorial-serif text-lg sm:text-2xl lg:text-[26px] leading-[1.52] text-anthracite">
                  “{t(current.quote)}”
                </p>

                <footer className="space-y-1.5">
                  <p className="heading-sans text-sm font-semibold text-anthracite">
                    {t(current.author)}
                  </p>
                  <p className="text-xs text-taupe-dark">
                    {t(current.department)}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-mineral bg-mineral-soft/80 border border-mineral/18 px-3 py-0.5 rounded-full">
                    <BadgeCheck className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{t(current.sourceMeta)}</span>
                  </p>
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="mt-10 pt-6 border-t border-taupe/18 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrev}
              className="w-10 h-10 rounded-full border border-taupe/25 bg-ivory/60 hover:bg-anthracite hover:text-ivory hover:border-anthracite text-anthracite flex items-center justify-center transition-colors cursor-pointer"
              aria-label={lang === "ar" ? "الشهادة السابقة" : "Témoignage précédent"}
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
            </button>

            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label={lang === "ar" ? "شهادات المرضى" : "Témoignages patients"}
            >
              {activeList.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === safeIndex}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === safeIndex
                      ? "w-8 bg-anthracite"
                      : "w-2 bg-taupe/35 hover:bg-taupe/65"
                  }`}
                  aria-label={`${i + 1} / ${activeList.length}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-10 h-10 rounded-full border border-taupe/25 bg-ivory/60 hover:bg-anthracite hover:text-ivory hover:border-anthracite text-anthracite flex items-center justify-center transition-colors cursor-pointer"
              aria-label={lang === "ar" ? "الشهادة التالية" : "Témoignage suivant"}
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        </Reveal>

        {/* Quiet Google Maps Review Bridge */}
        <div className="mt-7 flex justify-center">
          <a
            href={HOSPITAL_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 hover:bg-white border border-taupe/22 text-xs font-medium text-anthracite hover:border-mineral/40 transition-colors"
          >
            <span>
              {lang === "ar"
                ? "هل زرتم عيادتنا؟ شاركونا تجربتكم على Google Maps"
                : "Vous avez consulté chez LBF ? Partagez votre avis sur Google Maps"}
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-mineral shrink-0" strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </section>
  );
}
