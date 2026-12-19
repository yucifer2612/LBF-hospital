"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Building2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import {
  GALLERY_TABS,
  GALLERY_ITEMS,
  FLOOR_DIRECTORY,
  type GalleryCategoryId,
  type GalleryItem,
} from "@/data/hospitalData";
import { HOSPITALITY_TIERS } from "@/data/conciergeData";
import { SafeImage } from "./SafeImage";
import { LuxuryCarouselRail } from "./LuxuryCarouselRail";
import {
  APPLE_EASE,
  Reveal,
  SegmentedTabPill,
  acquireScrollLock,
  releaseScrollLock,
} from "./MotionPrimitives";

type ClinicTabId = GalleryCategoryId | "floors";

const FLOOR_PREVIEWS: Record<
  string,
  {
    image: string;
    objectPosition?: string;
    targetTab: GalleryCategoryId;
    ctaFr: string;
    ctaAr: string;
  }
> = {
  "-1": {
    image: "/images/scanner-radiologie.jpg",
    objectPosition: "center 58%",
    targetTab: "imagerie",
    ctaFr: "Voir Imagerie & Laboratoire",
    ctaAr: "استكشف الأشعة والمخبر",
  },
  "0": {
    image: "/images/hero-accueil.jpg",
    objectPosition: "center",
    targetTab: "architecture",
    ctaFr: "Voir Accueil & Endoscopie",
    ctaAr: "استكشف الاستقبال والتنظير",
  },
  "1": {
    image: "/images/bloc-operatoire.jpg",
    objectPosition: "center",
    targetTab: "blocs",
    ctaFr: "Voir Blocs & Maternité",
    ctaAr: "استكشف العمليات والولادة",
  },
  "2": {
    image: "/images/pma-care.jpg",
    objectPosition: "center 45%",
    targetTab: "imagerie",
    ctaFr: "Voir Laboratoire PMA",
    ctaAr: "استكشف مخبر PMA",
  },
  "3": {
    image: "/images/chambre-individuelle.jpg",
    objectPosition: "center 50%",
    targetTab: "hebergement",
    ctaFr: "Voir Chambres & Suites",
    ctaAr: "استكشف الغرف والأجنحة",
  },
  "4": {
    image: "/images/suite-salle-bain.jpg",
    objectPosition: "center",
    targetTab: "hebergement",
    ctaFr: "Voir Suites Privées VIP",
    ctaAr: "استكشف أجنحة VIP",
  },
  "5": {
    image: "/images/facade-sunburst.jpg",
    objectPosition: "center 35%",
    targetTab: "architecture",
    ctaFr: "Voir Architecture LBF",
    ctaAr: "استكشف هندسة العيادة",
  },
};

export function GallerySection() {
  const { lang, t } = useLanguage();
  const cms = useSiteCms();
  const [activeTab, setActiveTab] = useState<ClinicTabId>("architecture");
  const [selectedFloor, setSelectedFloor] = useState<string>("2");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems: GalleryItem[] = useMemo(() => {
    if (activeTab === "floors") return [];
    const overrides = cms.galleryImageOverrides || {};
    const customAdded: GalleryItem[] = (cms.customGalleryPhotos || [])
      .filter((p) => p.category === activeTab)
      .map((p) => ({
        id: p.id,
        category: p.category,
        title: { fr: p.titleFr, ar: p.titleAr },
        caption: { fr: p.captionFr, ar: p.captionAr },
        tag: { fr: p.tagFr, ar: p.tagAr },
        image: p.imageUrl,
        objectPosition: "center",
      }));

    const baseMerged: GalleryItem[] = GALLERY_ITEMS.filter(
      (item) => item.category === activeTab && !overrides[item.id]?.hidden
    ).map((item) => {
      const ov = overrides[item.id];
      if (!ov) return item;
      return {
        ...item,
        image: ov.imageUrl || item.image,
        title: {
          fr: ov.titleFr || item.title.fr,
          ar: ov.titleAr || item.title.ar,
        },
      };
    });

    return [...customAdded, ...baseMerged];
  }, [activeTab, cms.customGalleryPhotos, cms.galleryImageOverrides]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, visibleItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? visibleItems[lightboxIndex] : null;

  const allTabs: { id: ClinicTabId; label: { fr: string; ar: string } }[] = [
    ...GALLERY_TABS,
    {
      id: "floors",
      label: { fr: "Plan des 7 Étages", ar: "دليل الطوابق الـ 7" },
    },
  ];

  return (
    <section
      id="plateau-technique"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-stone border-b border-taupe/18"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Centered Header */}
        <Reveal className="max-w-2xl mx-auto text-center space-y-3.5">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-taupe-dark">
            {lang === "ar"
              ? "المؤسسة والتجهيزات والإقامة VIP"
              : "L'Établissement & Plateau Technique"}
          </p>
          <h2 className="editorial-serif text-3xl sm:text-5xl leading-[1.1] text-anthracite">
            {lang === "ar"
              ? "مرافق عالمية المستوى وضيافة استشفائية هادئة"
              : "Architecture, technologies et suites privées."}
          </h2>
        </Reveal>

        {/* Linear-Style Sliding Pill Tabs with Soft Edge Fade */}
        <div className="mt-7 sm:mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label={lang === "ar" ? "فئات المعرض" : "Visite de la clinique"}
            className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white border border-taupe/20 shadow-[0_2px_12px_rgba(27,31,38,0.04)] overflow-x-auto max-w-full no-scrollbar lbf-scroll-fade"
          >
            {allTabs.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    setActiveTab(tab.id);
                    setLightboxIndex(null);
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  className={`relative z-10 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active ? "text-ivory" : "text-ink-muted hover:text-anthracite"
                  }`}
                >
                  {active && <SegmentedTabPill layoutId="clinic-gallery-pill" />}
                  <span>{t(tab.label)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            {activeTab === "floors" ? (
              /* Interactive Architectural 7-Floor Blueprint View */
              <motion.div
                key="tab-floors"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                {(() => {
                  const activeFlObj =
                    FLOOR_DIRECTORY.find((f) => f.level === selectedFloor) ||
                    FLOOR_DIRECTORY[3];
                  const preview =
                    FLOOR_PREVIEWS[activeFlObj.level] || FLOOR_PREVIEWS["0"];
                  return (
                    <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-taupe/22 bg-white shadow-[0_14px_38px_rgba(27,31,38,0.06)]">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone">
                        <SafeImage
                          key={activeFlObj.level}
                          src={preview.image}
                          alt={
                            lang === "ar"
                              ? `الطابق ${activeFlObj.level} — ${t(activeFlObj.services)}`
                              : `Niveau ${activeFlObj.level} — ${t(activeFlObj.services)}`
                          }
                          objectPosition={preview.objectPosition || "center"}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-anthracite/70 via-transparent to-transparent" />
                        <span className="absolute top-3.5 start-3.5 px-3 py-1 rounded-full bg-anthracite/82 backdrop-blur-md text-xs font-semibold text-champagne border border-white/14">
                          {lang === "ar"
                            ? `الطابق ${activeFlObj.level}`
                            : `Niveau ${activeFlObj.level}`}
                        </span>
                      </div>
                      <div className="p-5 space-y-3">
                        <p className="text-xs sm:text-sm font-medium text-anthracite leading-snug">
                          {t(activeFlObj.services)}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-taupe/14 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-taupe-dark">
                            <Building2
                              className="w-3.5 h-3.5 text-mineral"
                              strokeWidth={1.5}
                            />
                            {lang === "ar"
                              ? "اضغط على أي طابق للمعاينة"
                              : "Sélectionnez un niveau"}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveTab(preview.targetTab)}
                            className="font-semibold text-mineral hover:text-anthracite transition-colors cursor-pointer"
                          >
                            {lang === "ar" ? preview.ctaAr : preview.ctaFr} →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="lg:col-span-7 bg-white rounded-3xl border border-taupe/20 divide-y divide-taupe/14 overflow-hidden">
                  {FLOOR_DIRECTORY.map((fl) => {
                    const isSelected = fl.level === selectedFloor;
                    return (
                      <button
                        key={fl.level}
                        type="button"
                        onClick={() => setSelectedFloor(fl.level)}
                        className={`w-full text-start px-6 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-mineral-soft/65"
                            : "hover:bg-ivory/65"
                        }`}
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <span
                            className={`w-10 h-10 rounded-xl heading-sans font-semibold text-sm flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? "bg-mineral text-ivory"
                                : "bg-anthracite text-champagne"
                            }`}
                          >
                            {fl.level}
                          </span>
                          <span className="text-xs sm:text-sm font-medium text-anthracite leading-snug">
                            {t(fl.services)}
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 rtl:rotate-180 transition-colors ${
                            isSelected ? "text-mineral" : "text-taupe/60"
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="space-y-6 sm:space-y-8"
              >
                {/* Museum-Grade Featured-Hero Mosaic (Desktop) / Apple Auto-Glide Depth Carousel (Mobile) */}
                <LuxuryCarouselRail
                  items={visibleItems}
                  getKey={(item) => item.id}
                  resetKey={activeTab}
                  desktopBreakpoint="md"
                  cardWidthClass="w-[84vw] max-w-[360px]"
                  desktopGridClass="gap-3.5 md:gap-5 md:grid-cols-2 lg:grid-cols-3"
                  getCardDesktopClass={(item) =>
                    item.featured ? "md:col-span-2 lg:col-span-2" : ""
                  }
                  autoPlayMs={5400}
                  tone="light"
                  ariaLabel={
                    lang === "ar" ? "معرض صور العيادة" : "Galerie photo LBF"
                  }
                  renderItem={(item, idx) => {
                    const isFeatured = Boolean(item.featured);
                    return (
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="group h-full w-full lbf-card rounded-2xl overflow-hidden text-start flex flex-col cursor-pointer transition-all hover:border-taupe/45 hover:shadow-[0_16px_38px_rgba(27,31,38,0.08)]"
                      >
                        <div
                          className={`relative w-full h-full overflow-hidden bg-stone ${
                            isFeatured
                              ? "aspect-[4/3] md:aspect-[16/10] lg:aspect-[16/9]"
                              : "aspect-[4/3]"
                          }`}
                        >
                          <SafeImage
                            src={item.image}
                            alt={t(item.title)}
                            objectPosition={item.objectPosition || "center"}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-anthracite/72 via-anthracite/10 to-transparent" />

                          <span className="absolute top-3.5 start-3.5 px-3 py-1 rounded-full bg-anthracite/75 backdrop-blur-md text-[11px] font-medium text-ivory border border-white/14">
                            {t(item.tag)}
                          </span>

                          <div className="absolute bottom-3.5 inset-x-4 flex items-end justify-between gap-3">
                            <h3
                              className={`heading-sans font-semibold text-ivory leading-snug ${
                                isFeatured ? "text-sm sm:text-lg" : "text-sm"
                              }`}
                            >
                              {t(item.title)}
                            </h3>
                            <span className="w-8 h-8 rounded-full bg-white/92 text-anthracite flex items-center justify-center shrink-0 group-hover:bg-wood group-hover:text-white transition-colors">
                              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  }}
                />

                {/* Concise Hospitality Tier Strip shown ONLY inside the Hébergement VIP Tab */}
                {activeTab === "hebergement" && (
                  <LuxuryCarouselRail
                    items={HOSPITALITY_TIERS}
                    getKey={(tier) => tier.id}
                    desktopBreakpoint="md"
                    cardWidthClass="w-[82vw] max-w-[330px]"
                    desktopGridClass="gap-3.5 md:gap-5 md:grid-cols-3 pt-2"
                    autoPlayMs={6200}
                    tone="light"
                    ariaLabel={
                      lang === "ar" ? "فئات الإقامة VIP" : "Gammes d'hébergement VIP"
                    }
                    renderItem={(tier) => (
                      <div
                        className={`h-full rounded-2xl p-5 sm:p-6 border ${
                          tier.highlight
                            ? "bg-anthracite text-ivory border-wood/40"
                            : "bg-white text-anthracite border-taupe/20"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <h4 className="editorial-serif text-xl">{t(tier.name)}</h4>
                          {tier.highlight && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-wood text-white text-[10.5px] font-medium">
                              <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                              VIP
                            </span>
                          )}
                        </div>
                        <ul className="space-y-1.5">
                          {tier.amenities.map((am, i) => (
                            <li
                              key={i}
                              className={`flex items-start gap-2 text-xs leading-snug ${
                                tier.highlight ? "text-ivory/85" : "text-ink-muted"
                              }`}
                            >
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  tier.highlight ? "text-champagne" : "text-mineral"
                                }`}
                                strokeWidth={1.5}
                              />
                              <span>{t(am)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Lightbox Modal with Filmstrip */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <div
            className="fixed inset-0 h-[100dvh] z-50 flex items-center justify-center p-4 sm:p-8 overflow-hidden overscroll-none touch-none"
            role="dialog"
            aria-modal="true"
            aria-label={t(activeLightboxItem.title)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIndex(null)}
              className="fixed inset-0 bg-[#0E1116]/94 backdrop-blur-md touch-none overscroll-none"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22, ease: APPLE_EASE }}
              className="relative z-10 w-full max-w-5xl flex flex-col gap-4"
            >
              <div className="flex items-center justify-between text-ivory">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs">
                    {t(activeLightboxItem.tag)}
                  </span>
                  <span className="text-xs text-ivory/65">
                    {lightboxIndex + 1} / {visibleItems.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-ivory flex items-center justify-center cursor-pointer"
                  aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden bg-anthracite border border-white/12 flex items-center justify-center max-h-[65vh]">
                <img
                  src={activeLightboxItem.image}
                  alt={t(activeLightboxItem.title)}
                  className="max-h-[65vh] w-auto max-w-full object-contain"
                />

                {visibleItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + visibleItems.length) %
                            visibleItems.length
                        )
                      }
                      className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-anthracite/80 hover:bg-anthracite text-ivory border border-white/15 flex items-center justify-center cursor-pointer"
                      aria-label={lang === "ar" ? "الصورة السابقة" : "Photo précédente"}
                    >
                      <ChevronLeft
                        className="w-5 h-5 rtl:rotate-180"
                        strokeWidth={1.5}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex + 1) % visibleItems.length
                        )
                      }
                      className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-anthracite/80 hover:bg-anthracite text-ivory border border-white/15 flex items-center justify-center cursor-pointer"
                      aria-label={lang === "ar" ? "الصورة التالية" : "Photo suivante"}
                    >
                      <ChevronRight
                        className="w-5 h-5 rtl:rotate-180"
                        strokeWidth={1.5}
                      />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-ivory">
                <div className="space-y-1">
                  <h3 className="heading-sans text-lg font-semibold">
                    {t(activeLightboxItem.title)}
                  </h3>
                  <p className="text-xs sm:text-sm text-ivory/75 max-w-2xl">
                    {t(activeLightboxItem.caption)}
                  </p>
                </div>

                {visibleItems.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
                    {visibleItems.map((thumb, idx) => (
                      <button
                        key={thumb.id}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className={`w-14 h-10 rounded-lg overflow-hidden border transition-all cursor-pointer shrink-0 ${
                          idx === lightboxIndex
                            ? "border-wood ring-2 ring-wood/60 opacity-100"
                            : "border-white/15 opacity-55 hover:opacity-90"
                        }`}
                        aria-label={t(thumb.title)}
                      >
                        <img
                          src={thumb.image}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
