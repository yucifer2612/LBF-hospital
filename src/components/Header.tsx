"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Phone,
  MapPin,
  Menu,
  X,
  Calendar,
  FileCheck2,
  ArrowUpRight,
  Search,
  Megaphone,
  CalendarClock,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import { HOSPITAL_INFO, UI_COPY } from "@/data/hospitalData";
import { LbfLogo } from "./LbfLogo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import {
  APPLE_EASE,
  acquireScrollLock,
  releaseScrollLock,
  isScrollLocked,
  scrollToAfterUnlock,
} from "./MotionPrimitives";

interface HeaderProps {
  onOpenBooking: () => void;
  onOpenPortal: () => void;
  onOpenSearch: () => void;
}

const SECTION_IDS = [
  "orientation",
  "poles",
  "centre-pma",
  "planning",
  "plateau-technique",
  "equipe",
  "contact",
] as const;

export function Header({ onOpenBooking, onOpenPortal, onOpenSearch }: HeaderProps) {
  const { lang, t } = useLanguage();
  const cms = useSiteCms();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const phoneMobileDisplay =
    cms.contact?.phoneMobileDisplay || HOSPITAL_INFO.phoneMobileDisplay;
  const phoneMobileHref = `tel:${phoneMobileDisplay.replace(/\s+/g, "").replace(/^0/, "+213")}`;
  const phoneLandlineDisplay =
    cms.contact?.phoneLandlineDisplay || HOSPITAL_INFO.phoneLandlineDisplay;
  const phoneLandlineHref = `tel:${phoneLandlineDisplay.replace(/\s+/g, "").replace(/^0/, "+213")}`;
  const addressDisplay =
    lang === "ar"
      ? cms.contact?.addressAr || HOSPITAL_INFO.addressStreet.ar
      : cms.contact?.addressFr || HOSPITAL_INFO.addressStreet.fr;
  const mapsHref = cms.contact?.mapsUrl || HOSPITAL_INFO.mapsUrl;
  const hasAnnouncement =
    Boolean(cms.announcementEnabled) &&
    Boolean(cms.announcementFr || cms.announcementAr);

  useEffect(() => {
    const onScroll = () => {
      if (isScrollLocked()) return;
      const y = window.scrollY;
      setScrolled(y > 42);
      if (y < 240) setActiveSection("");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy for smooth Linear-style active indicator
  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isScrollLocked()) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && window.scrollY >= 220) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -58% 0px", threshold: [0.05, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const navLinks = [
    { id: "orientation", href: "#orientation", label: lang === "ar" ? "التوجيه" : "Parcours" },
    { id: "poles", href: "#poles", label: lang === "ar" ? "التخصصات" : "Spécialités" },
    { id: "centre-pma", href: "#centre-pma", label: lang === "ar" ? "مركز PMA" : "PMA" },
    { id: "planning", href: "#planning", label: lang === "ar" ? "البرنامج" : "Planning" },
    { id: "plateau-technique", href: "#plateau-technique", label: lang === "ar" ? "العيادة" : "Clinique" },
    { id: "equipe", href: "#equipe", label: lang === "ar" ? "الأطباء" : "Équipe" },
    { id: "contact", href: "#contact", label: lang === "ar" ? "الموقع" : "Accès" },
  ];

  // Use dark-glass transparent tone over Hero at top, morph to frosted ivory island on scroll
  const isLightHeader = !scrolled && !mobileOpen;
  const highlightedId = hoveredNav || activeSection;

  return (
    <header
      className={`fixed top-0 inset-x-0 pointer-events-none ${
        mobileOpen ? "z-[60]" : "z-40"
      }`}
    >
      {/* Top 24/7 Emergency Utility Ribbon — cleanly collapses on scroll so floating island breathes */}
      <div
        className={`pointer-events-auto transition-all duration-300 ease-out overflow-hidden ${
          scrolled
            ? "max-h-0 opacity-0 border-transparent"
            : "max-h-10 opacity-100 bg-[#13171D]/78 backdrop-blur-md border-b border-white/[0.08]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-8 sm:h-9 flex items-center justify-between gap-2 sm:gap-3 text-[11px] sm:text-[11.5px] text-ivory">
          <div className="flex items-center gap-2 shrink-0">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emergency opacity-80" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emergency" />
            </span>
            <span className="font-medium tracking-[0.03em] text-ivory/92">
              <span className="sm:hidden">
                {lang === "ar" ? "استعجالات 24/24" : "Urgences 24/7"}
              </span>
              <span className="hidden sm:inline">
                {t(HOSPITAL_INFO.emergencyHours)}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2.5" dir="ltr">
              <a
                href={phoneMobileHref}
                className="inline-flex items-center gap-1.5 text-ivory hover:text-champagne transition-colors font-semibold sm:font-medium"
              >
                <Phone className="w-3 h-3 text-wood" strokeWidth={1.6} />
                <span>{phoneMobileDisplay}</span>
              </a>
              <span className="text-white/20 hidden sm:inline">·</span>
              <a
                href={phoneLandlineHref}
                className="hidden sm:inline text-ivory/72 hover:text-ivory transition-colors"
              >
                {phoneLandlineDisplay}
              </a>
            </div>

            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 text-ivory/72 hover:text-champagne transition-colors border-s border-white/12 ps-4"
            >
              <MapPin className="w-3 h-3 text-wood" strokeWidth={1.5} />
              <span>{addressDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Live Admin CMS Public Announcement Ribbon (only shown when enabled in /admin -> Site Public) */}
      {hasAnnouncement && !bannerDismissed && !scrolled && (
        <div className="pointer-events-auto bg-mineral/95 backdrop-blur-md border-b border-white/12 text-ivory">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Megaphone className="w-3.5 h-3.5 text-champagne shrink-0" strokeWidth={1.6} />
              <p className="truncate font-medium">
                {lang === "ar"
                  ? cms.announcementAr || cms.announcementFr
                  : cms.announcementFr || cms.announcementAr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label={lang === "ar" ? "إغلاق الإعلان" : "Fermer l'annonce"}
              className="w-5 h-5 rounded-full hover:bg-white/15 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Main Adaptive Architectural Bar: Transparent Glass on Hero -> Floating Alabaster Island on Scroll */}
      <div
        className={`pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolled ? "px-2.5 sm:px-5 pt-2 sm:pt-2.5" : "px-0 pt-0"
        }`}
      >
        <nav
          aria-label={lang === "ar" ? "التنقل الرئيسي" : "Navigation principale"}
          className={`pointer-events-auto mx-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            scrolled
              ? "max-w-7xl rounded-2xl bg-ivory/92 backdrop-blur-2xl border border-taupe/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_14px_40px_-10px_rgba(27,31,38,0.13)] px-3 sm:px-5"
              : mobileOpen
              ? "max-w-full bg-ivory border-b border-taupe/18 px-3.5 sm:px-6 lg:px-8"
              : "max-w-full bg-gradient-to-b from-[#13171D]/68 via-[#13171D]/30 to-transparent border-b border-white/[0.06] px-3.5 sm:px-6 lg:px-8"
          }`}
        >
          <div
            className={`mx-auto flex items-center justify-between gap-2 sm:gap-3 transition-all duration-300 ${
              scrolled ? "h-[54px] sm:h-16" : "max-w-7xl h-[58px] sm:h-[70px]"
            }`}
          >
            {/* Brand Monogram & Wordmark */}
            <a
              href="#top"
              className="focus-visible:rounded-xl shrink-0"
              aria-label={t(HOSPITAL_INFO.brandFull)}
            >
              <LbfLogo
                variant="navbar"
                tone={isLightHeader ? "light" : "dark"}
              />
            </a>

            {/* Linear-Style Center Navigation Pill Track */}
            <div
              onMouseLeave={() => setHoveredNav(null)}
              className={`hidden xl:flex items-center gap-0.5 p-1 rounded-full border transition-all duration-300 ${
                isLightHeader
                  ? "bg-white/[0.06] border-white/[0.11] backdrop-blur-md"
                  : "bg-stone/55 border-taupe/18"
              }`}
            >
              {navLinks.map((item) => {
                const isHighlighted = highlightedId === item.id;
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onMouseEnter={() => setHoveredNav(item.id)}
                    className={`relative z-10 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors duration-200 ${
                      isLightHeader
                        ? isHighlighted || isActive
                          ? "text-ivory"
                          : "text-ivory/75 hover:text-ivory"
                        : isHighlighted || isActive
                        ? "text-anthracite"
                        : "text-ink-muted hover:text-anthracite"
                    }`}
                  >
                    {isHighlighted && (
                      <motion.span
                        layoutId="header-nav-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                          mass: 0.75,
                        }}
                        className={`absolute inset-0 rounded-full -z-10 ${
                          isLightHeader
                            ? "bg-white/15 border border-white/15"
                            : "bg-white shadow-[0_1px_4px_rgba(27,31,38,0.07)] border border-taupe/18"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative flex items-center gap-1.5">
                      {isActive && (
                        <span
                          className="w-1 h-1 rounded-full bg-wood"
                          aria-hidden="true"
                        />
                      )}
                      {item.label}
                    </span>
                  </a>
                );
              })}
            </div>

            {/* Right Precision Control Cluster */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Compact Live 24/7 Phone Badge appears neatly when scrolled */}
              <AnimatePresence>
                {scrolled && (
                  <motion.a
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.2, ease: APPLE_EASE }}
                    href={HOSPITAL_INFO.phoneMobileHref}
                    dir="ltr"
                    className="hidden 2xl:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/85 hover:bg-white border border-taupe/22 text-[11.5px] font-semibold text-anthracite transition-colors"
                    title={t(HOSPITAL_INFO.emergencyHours)}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emergency" />
                    <span>{HOSPITAL_INFO.phoneMobileDisplay}</span>
                  </motion.a>
                )}
              </AnimatePresence>

              {/* Spotlight Quick Search Trigger (⌘K) */}
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label={
                  lang === "ar"
                    ? "البحث السريع عن طبيب أو تخصص"
                    : "Recherche rapide (Cmd+K)"
                }
                title={lang === "ar" ? "بحث سريع (Ctrl+K)" : "Recherche rapide (⌘K)"}
                className={`inline-flex items-center justify-center gap-2 w-8 h-8 sm:w-auto sm:h-9 px-0 sm:px-3 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                  isLightHeader
                    ? "bg-white/[0.07] hover:bg-white/[0.14] border-white/16 text-ivory/92"
                    : "bg-white/85 hover:bg-white border-taupe/24 text-anthracite"
                }`}
              >
                <Search
                  className={`w-3.5 h-3.5 ${
                    isLightHeader ? "text-champagne" : "text-mineral"
                  }`}
                  strokeWidth={1.6}
                />
                <span className="hidden lg:inline text-[11px] opacity-70" dir="ltr">
                  ⌘K
                </span>
              </button>

              {/* Bespoke Frosted Glass Language Selector */}
              <LanguageSwitcher
                tone={isLightHeader ? "light" : "dark"}
                align="end"
              />

              {/* Subtle Results Trigger */}
              <button
                type="button"
                onClick={onOpenPortal}
                className={`hidden md:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                  isLightHeader
                    ? "bg-white/[0.06] hover:bg-white/[0.13] border-white/15 text-ivory/90"
                    : "bg-white/75 hover:bg-white border-taupe/22 text-anthracite"
                }`}
              >
                <FileCheck2
                  className={`w-3.5 h-3.5 ${
                    isLightHeader ? "text-champagne" : "text-mineral"
                  }`}
                  strokeWidth={1.5}
                />
                <span>{lang === "ar" ? "النتائج" : "Résultats"}</span>
              </button>

              {/* Specular Primary Appointment CTA */}
              <button
                type="button"
                onClick={onOpenBooking}
                className={`hidden sm:inline-flex items-center gap-2 h-9 px-4 rounded-full text-xs font-medium cursor-pointer ${
                  isLightHeader ? "btn-lbf-gold" : "btn-lbf-dark"
                }`}
              >
                <Calendar
                  className={`w-3.5 h-3.5 ${
                    isLightHeader ? "text-white" : "text-wood"
                  }`}
                  strokeWidth={1.5}
                />
                <span>{t(UI_COPY.nav.bookCta)}</span>
              </button>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className={`xl:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full border transition-colors cursor-pointer ${
                  isLightHeader
                    ? "bg-white/10 border-white/18 text-ivory"
                    : "bg-white border-taupe/25 text-anthracite"
                }`}
                aria-expanded={mobileOpen}
                aria-label={
                  mobileOpen
                    ? lang === "ar"
                      ? "إغلاق القائمة"
                      : "Fermer le menu"
                    : lang === "ar"
                    ? "فتح القائمة"
                    : "Ouvrir le menu"
                }
              >
                {mobileOpen ? (
                  <X className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Menu className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* Architectural Full-Viewport Mobile Glass Sheet (Zero header-overlap at any scroll depth) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: APPLE_EASE }}
            role="dialog"
            aria-modal="true"
            aria-label={lang === "ar" ? "قائمة التنقل" : "Menu de navigation"}
            className="pointer-events-auto xl:hidden fixed inset-0 h-[100dvh] z-[60] bg-ivory/98 backdrop-blur-2xl flex flex-col overflow-hidden overscroll-none"
          >
            {/* Dedicated Clean Sheet Top Bar */}
            <div className="px-4 h-16 border-b border-taupe/18 flex items-center justify-between gap-3 shrink-0 bg-white/85 touch-none">
              <LbfLogo variant="navbar" tone="dark" />
              <div className="flex items-center gap-2">
                <LanguageSwitcher tone="dark" align="end" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={lang === "ar" ? "إغلاق القائمة" : "Fermer le menu"}
                  className="w-9 h-9 rounded-full bg-ivory border border-taupe/25 text-anthracite flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch]">
              <div className="max-w-lg mx-auto px-5 py-6 flex flex-col gap-6 pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+1.5rem))]">
              <div className="flex flex-col divide-y divide-taupe/14">
                {navLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileOpen(false);
                      scrollToAfterUnlock(item.href);
                    }}
                    className="py-4 text-xl editorial-serif text-anthracite hover:text-wood-dark transition-colors flex items-center justify-between"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="w-4 h-4 text-taupe rtl:-scale-x-100"
                      strokeWidth={1.5}
                    />
                  </a>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenBooking();
                  }}
                  className="btn-lbf-dark w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full text-sm font-medium cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-wood" strokeWidth={1.5} />
                  <span>{t(UI_COPY.nav.bookCta)}</span>
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/resultats"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-full bg-white border border-taupe/25 text-anthracite text-xs font-medium"
                  >
                    <FileCheck2
                      className="w-3.5 h-3.5 text-mineral shrink-0"
                      strokeWidth={1.5}
                    />
                    <span className="truncate">
                      {lang === "ar" ? "النتائج (QR)" : "Résultats (QR)"}
                    </span>
                  </Link>
                  <Link
                    href="/suivi"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-full bg-white border border-taupe/25 text-anthracite text-xs font-medium"
                  >
                    <CalendarClock
                      className="w-3.5 h-3.5 text-wood-dark shrink-0"
                      strokeWidth={1.5}
                    />
                    <span className="truncate">
                      {lang === "ar" ? "تتبّع موعدي" : "Suivi RDV"}
                    </span>
                  </Link>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-anthracite text-ivory space-y-2.5 text-xs">
                <div className="flex items-center gap-2 text-red-200 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emergency" />
                  <span>{t(HOSPITAL_INFO.emergencyHours)}</span>
                </div>
                <div className="flex items-center gap-4 text-base heading-sans font-semibold" dir="ltr">
                  <a href={HOSPITAL_INFO.phoneMobileHref} className="hover:text-wood">
                    {HOSPITAL_INFO.phoneMobileDisplay}
                  </a>
                  <span className="text-white/25">|</span>
                  <a href={HOSPITAL_INFO.phoneLandlineHref} className="text-ivory/80 font-medium">
                    {HOSPITAL_INFO.phoneLandlineDisplay}
                  </a>
                </div>
                <p className="text-ivory/65">{t(HOSPITAL_INFO.location)}</p>
              </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
