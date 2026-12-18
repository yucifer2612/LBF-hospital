"use client";

import React, { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  FAQ_CATEGORIES,
  MEDICAL_FAQS,
  type FaqCategoryId,
} from "@/data/conciergeData";
import {
  APPLE_EASE,
  Reveal,
  ArchitecturalRule,
  SegmentedTabPill,
} from "./MotionPrimitives";

interface FaqSectionProps {
  onOpenAiConcierge: () => void;
}

export function FaqSection({ onOpenAiConcierge }: FaqSectionProps) {
  const { lang, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId>("urgences");
  const [openId, setOpenId] = useState<string>(MEDICAL_FAQS[0].id);
  const [showAllMobile, setShowAllMobile] = useState(false);

  const visibleFaqs = useMemo(
    () => MEDICAL_FAQS.filter((f) => f.category === activeCategory),
    [activeCategory]
  );

  const handleCategoryChange = (cat: FaqCategoryId) => {
    setActiveCategory(cat);
    setShowAllMobile(false);
    const first = MEDICAL_FAQS.find((f) => f.category === cat);
    if (first) setOpenId(first.id);
  };

  return (
    <section
      id="faq"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-ivory border-b border-taupe/16"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8">
          <div className="space-y-2.5">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-taupe-dark">
              {lang === "ar" ? "إجابات واضحة وموثوقة" : "Questions Fréquentes"}
            </p>
            <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[42px] leading-tight text-anthracite">
              {lang === "ar"
                ? "كل ما تحتاج معرفته قبل زيارتك"
                : "Vos questions essentielles, en toute clarté."}
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenAiConcierge}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs font-medium transition-colors self-start md:self-auto cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
            <span>
              {lang === "ar"
                ? "اسأل مساعد LBF الذكي"
                : "Poser une question à LBF Care"}
            </span>
          </button>
        </Reveal>
        <ArchitecturalRule />

        {/* Linear-Style Sliding Category Tabs with Soft Edge Fade */}
        <div className="mt-7 flex">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-taupe/20 overflow-x-auto max-w-full no-scrollbar lbf-scroll-fade">
            {FAQ_CATEGORIES.map((cat) => {
              const active = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={(e) => {
                    handleCategoryChange(cat.id);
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
                  {active && <SegmentedTabPill layoutId="faq-cat-pill" />}
                  <span>{t(cat.label)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion */}
        <div className="mt-6 space-y-3">
          {visibleFaqs.map((faq, idx) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`lbf-card rounded-2xl overflow-hidden transition-colors ${
                  !showAllMobile && idx >= 3 ? "hidden sm:block" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? "" : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 text-start flex items-center justify-between gap-4 cursor-pointer hover:bg-ivory/50 transition-colors"
                >
                  <span className="heading-sans text-sm sm:text-[15px] font-semibold text-anthracite leading-snug">
                    {t(faq.question)}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-wood-dark shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: APPLE_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-ink-muted leading-relaxed border-t border-taupe/12">
                        {t(faq.answer)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {visibleFaqs.length > 3 && (
            <div className="sm:hidden pt-1 text-center">
              <button
                type="button"
                onClick={() => setShowAllMobile((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-taupe/25 text-xs font-medium text-anthracite cursor-pointer"
              >
                <span>
                  {showAllMobile
                    ? lang === "ar"
                      ? "عرض أقل"
                      : "Afficher moins"
                    : lang === "ar"
                    ? `عرض المزيد (+${visibleFaqs.length - 3})`
                    : `Voir plus de questions (+${visibleFaqs.length - 3})`}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-mineral transition-transform ${
                    showAllMobile ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
