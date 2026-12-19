"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  Calendar,
  ArrowDown,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import { HOSPITAL_FILM, UI_COPY } from "@/data/hospitalData";
import { APPLE_EASE, acquireScrollLock, releaseScrollLock } from "./MotionPrimitives";

interface HeroSectionProps {
  onOpenBooking: () => void;
  onOpenPortal: () => void;
  onOpenAi: (tab: "chat" | "voice") => void;
}

export function HeroSection({
  onOpenBooking,
  onOpenAi,
}: HeroSectionProps) {
  const { lang, isRtl, t } = useLanguage();
  const cms = useSiteCms();
  const heroCms = cms.hero;
  const customPoster =
    heroCms?.posterUrl && heroCms.posterUrl !== HOSPITAL_FILM.poster
      ? heroCms.posterUrl
      : null;
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [cinemaModalOpen, setCinemaModalOpen] = useState(false);

  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  React.useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    if (reduced || conn?.saveData) {
      vid.pause();
      setIsPlaying(false);
    }
  }, []);

  React.useEffect(() => {
    if (!cinemaModalOpen) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCinemaModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [cinemaModalOpen]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden bg-anthracite text-ivory min-h-[88vh] sm:min-h-[92vh] lg:min-h-screen flex flex-col justify-between"
    >
      {/* Pure Unobstructed Full-Bleed Cinema Video Canvas (or Custom Admin Hero Photo) with Scroll Parallax */}
      <motion.div
        style={reduced ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        {customPoster ? (
          <img
            src={customPoster}
            alt="LBF Private Hospital Tipaza"
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <video
            ref={videoRef}
            src={HOSPITAL_FILM.bgSrc}
            poster={heroCms?.posterUrl || HOSPITAL_FILM.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
        )}
        {/* Calibrated architectural scrim: deeper calm veil on mobile so glowing facade text stays serene behind editorial copy */}
        <div
          className={`absolute inset-0 ${
            isRtl
              ? "bg-gradient-to-l from-[#11151B]/95 via-[#151920]/76 to-[#151920]/42 sm:from-[#13171D]/92 sm:via-anthracite/66 sm:to-anthracite/24"
              : "bg-gradient-to-r from-[#11151B]/95 via-[#151920]/76 to-[#151920]/42 sm:from-[#13171D]/92 sm:via-anthracite/66 sm:to-anthracite/24"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#11151B]/94 via-[#11151B]/18 to-[#11151B]/34" />
      </motion.div>

      {/* Main Uncluttered Editorial Stage (calibrated mobile top clearance + scroll drift) */}
      <motion.div
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-7 sm:pt-36 sm:pb-14 lg:pt-44 lg:pb-16 flex-1 flex flex-col justify-end"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7 sm:gap-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: APPLE_EASE }}
            className="max-w-2xl space-y-4 sm:space-y-6"
          >
            <p className="inline-flex items-center gap-2 text-[10.5px] sm:text-[11px] font-medium tracking-[0.18em] sm:tracking-[0.2em] uppercase text-champagne">
              <span className="w-1.5 h-1.5 rounded-full bg-wood shrink-0" aria-hidden="true" />
              <span>
                {lang === "ar"
                  ? heroCms?.eyebrowAr || UI_COPY.hero.eyebrow.ar
                  : heroCms?.eyebrowFr || UI_COPY.hero.eyebrow.fr}
              </span>
            </p>

            <h1 className="editorial-serif text-[34px] sm:text-6xl lg:text-[74px] font-normal leading-[1.08] sm:leading-[1.04] tracking-[-0.015em] text-ivory">
              <span className="block">
                {lang === "ar"
                  ? heroCms?.titleLine1Ar || UI_COPY.hero.titleLine1.ar
                  : heroCms?.titleLine1Fr || UI_COPY.hero.titleLine1.fr}
              </span>
              <span className="block text-champagne">
                {lang === "ar"
                  ? heroCms?.titleLine2Ar || UI_COPY.hero.titleLine2.ar
                  : heroCms?.titleLine2Fr || UI_COPY.hero.titleLine2.fr}
              </span>
            </h1>

            <p className="text-[14px] sm:text-[17px] leading-relaxed text-ivory/82 max-w-[54ch] font-light">
              {lang === "ar"
                ? heroCms?.subtitleAr ||
                  "مركز رائد للمساعدة على الإنجاب (PMA)، قاعات عمليات حديثة، تصوير طبي Siemens واستعجالات 24/24 في قلب تيبازة."
                : heroCms?.subtitleFr ||
                  "Centre PMA de référence, chirurgie moderne, imagerie Siemens et urgences 24/24h réunis dans un cadre architectural apaisant à Tipaza."}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
              <button
                type="button"
                onClick={onOpenBooking}
                className="btn-lbf-gold inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
              >
                <Calendar className="w-4 h-4" strokeWidth={1.5} />
                <span>{t(UI_COPY.hero.primaryCta)}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAi("chat")}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/20 text-ivory text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-champagne" strokeWidth={1.5} />
                <span>
                  {lang === "ar" ? "مساعد LBF الذكي" : "LBF Care"}
                </span>
              </button>

              <a
                href="#poles"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-3 text-sm text-ivory/80 hover:text-ivory transition-colors"
              >
                <span>{t(UI_COPY.hero.secondaryCta)}</span>
                <ArrowDown className="w-4 h-4 opacity-75" strokeWidth={1.5} />
              </a>
            </div>
          </motion.div>

          {/* Discreet Corner Cinema Control Capsule */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.25, ease: APPLE_EASE }}
            className="self-start lg:self-end"
          >
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#151920]/76 backdrop-blur-xl border border-white/14 text-[11px] text-ivory/85">
              <button
                type="button"
                onClick={togglePlay}
                className="w-8 h-8 rounded-full hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
                aria-label={
                  isPlaying
                    ? lang === "ar"
                      ? "إيقاف مؤقت للفيديو"
                      : "Mettre la vidéo en pause"
                    : lang === "ar"
                    ? "تشغيل الفيديو"
                    : "Lire la vidéo"
                }
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" strokeWidth={1.5} />
                ) : (
                  <Play className="w-3.5 h-3.5 ms-0.5" strokeWidth={1.5} />
                )}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="w-8 h-8 rounded-full hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
                aria-label={
                  isMuted
                    ? lang === "ar"
                      ? "تفعيل الصوت"
                      : "Activer le son"
                    : lang === "ar"
                    ? "كتم الصوت"
                    : "Couper le son"
                }
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-ivory/65" strokeWidth={1.5} />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                )}
              </button>
              <span className="h-3.5 w-[1px] bg-white/15 mx-0.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setCinemaModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/12 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3 h-3 text-wood" strokeWidth={1.5} />
                <span>{lang === "ar" ? "الفيلم الكامل" : "Film LBF"}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Razor-Clean Bottom Architectural Metrics Dock */}
      <div className="relative z-10 border-t border-white/10 bg-[#151920]/82 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {UI_COPY.hero.metrics.map((metric, idx) => (
              <div
                key={idx}
                className={`py-3.5 sm:py-5 px-3 sm:px-6 flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 border-white/10 ${
                  idx >= 2 ? "border-t lg:border-t-0" : ""
                } ${idx % 2 === 1 ? "border-s" : ""} ${
                  idx > 0 ? "lg:border-s" : "lg:ps-0"
                }`}
              >
                <span className="editorial-serif text-xl sm:text-[26px] font-medium text-champagne shrink-0">
                  {metric.value}
                </span>
                <span className="text-[11.5px] sm:text-xs text-ivory/75 leading-snug">
                  {t(metric.label)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fullscreen Cinema Film Lightbox */}
      <AnimatePresence>
        {cinemaModalOpen && (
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
              onClick={() => setCinemaModalOpen(false)}
              className="fixed inset-0 bg-[#0E1116]/92 backdrop-blur-md touch-none overscroll-none"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: APPLE_EASE }}
              className="relative z-10 w-full max-w-4xl rounded-2xl overflow-hidden bg-anthracite border border-white/15 shadow-2xl"
            >
              <div className="px-5 py-3.5 bg-anthracite-soft border-b border-white/10 flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-ivory">
                  {t(HOSPITAL_FILM.title)}
                </span>
                <button
                  type="button"
                  onClick={() => setCinemaModalOpen(false)}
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
