"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { LbfMonogramSvg } from "./LbfLogo";
import { acquireScrollLock, releaseScrollLock } from "./MotionPrimitives";

const INTRO_SESSION_KEY = "lbf_luxury_intro_seen_v1";

/**
 * Quiet-Luxury Architectural Site Entrance Curtain (Clinique La Prairie / Aman inspired).
 * - Displays once per fresh browser session (~1.95s silk choreography, skippable with 1 tap)
 * - Never blocks SSR/SEO or reduced-motion users
 * - Glides upward like obsidian silk to unveil the full-bleed Hero cinema canvas underneath
 */
export function LuxurySiteIntro() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [visible, setVisible] = useState(true);
  const lockHeldRef = useRef(false);

  const releaseIntroLock = () => {
    if (lockHeldRef.current) {
      lockHeldRef.current = false;
      releaseScrollLock();
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisible(false);
      return;
    }

    try {
      if (
        document.documentElement.dataset.lbfIntroSeen === "1" ||
        sessionStorage.getItem(INTRO_SESSION_KEY) === "1"
      ) {
        setVisible(false);
        return;
      }
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Proceed gracefully even if sessionStorage is restricted
    }

    if (!lockHeldRef.current) {
      lockHeldRef.current = true;
      acquireScrollLock();
    }

    const hideTimer = window.setTimeout(() => {
      releaseIntroLock();
      setVisible(false);
    }, 1850);

    return () => {
      window.clearTimeout(hideTimer);
      releaseIntroLock();
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      releaseIntroLock();
    }
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="lbf-luxury-intro"
          initial={{ y: "0%" }}
          exit={{
            y: "-100%",
            transition: { duration: 0.78, ease: [0.76, 0, 0.24, 1] },
          }}
          onClick={() => setVisible(false)}
          aria-hidden="true"
          className="lbf-intro-curtain fixed inset-0 h-[100dvh] z-[100] bg-[#13171D] text-ivory flex flex-col items-center justify-center overflow-hidden overscroll-none touch-none select-none cursor-pointer"
        >
          {/* Warm Brushed Champagne Ambient Aura */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 44%, rgba(156, 126, 99, 0.2), transparent 52%), radial-gradient(circle at 50% 80%, rgba(45, 76, 80, 0.16), transparent 55%)",
            }}
          />

          {/* Whisper-Thin Architectural Corner Framing */}
          <div className="pointer-events-none absolute inset-4 sm:inset-8 rounded-3xl border border-champagne/[0.08]" />

          {/* Central Crest + Typography Reveal */}
          <div className="relative z-10 flex flex-col items-center text-center px-6">
            {/* Emblem Crest with Orbiting Champagne Halo Ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center"
            >
              {/* Animated Circular Brushed-Gold Halo Drawing */}
              <svg
                viewBox="0 0 120 120"
                className="absolute inset-0 w-full h-full -rotate-90"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill="none"
                  stroke="rgba(221, 208, 195, 0.14)"
                  strokeWidth="1"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill="none"
                  stroke="url(#lbfIntroGold)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.5 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                />
                <defs>
                  <linearGradient id="lbfIntroGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#DDD0C3" />
                    <stop offset="50%" stopColor="#9C7E63" />
                    <stop offset="100%" stopColor="#F8F7F4" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Soft Inner Crest Disc with Subtle Specular Sheen */}
              <div className="relative w-[76px] h-[76px] sm:w-[88px] sm:h-[88px] rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md flex items-center justify-center overflow-hidden shadow-[0_18px_48px_rgba(0,0,0,0.45)]">
                <LbfMonogramSvg
                  className="w-10 h-10 sm:w-11 sm:h-11 relative z-10"
                  color="#F8F7F4"
                />
                <motion.span
                  initial={{ x: "-130%" }}
                  animate={{ x: "180%" }}
                  transition={{ duration: 1.1, delay: 0.3, ease: "easeInOut" }}
                  className="absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-champagne/30 to-transparent skew-x-[-20deg]"
                />
              </div>
            </motion.div>

            {/* Expanding Hairline Champagne Rule */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 mb-5 w-16 h-[1px] bg-gradient-to-r from-transparent via-champagne/75 to-transparent origin-center"
            />

            {/* Masked Editorial Wordmark Reveal */}
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className={`text-ivory ${
                  isAr
                    ? "text-2xl sm:text-3xl font-semibold"
                    : "editorial-serif text-3xl sm:text-[42px] tracking-[0.04em] font-normal"
                }`}
              >
                {isAr ? "المؤسسة الاستشفائية الخاصة LBF" : "Le Beau Fraisier"}
              </motion.p>
            </div>

            <div className="overflow-hidden mt-2">
              <motion.p
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="text-[10.5px] sm:text-xs uppercase tracking-[0.26em] text-champagne/82 font-medium"
              >
                {isAr
                  ? "تيبازة • التميّز الطبي في فضاء من السكينة"
                  : "LBF PRIVATE HOSPITAL • TIPAZA"}
              </motion.p>
            </div>
          </div>

          {/* Discreet Bottom Edge Champagne Accent + Tap to Skip */}
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            onClick={() => setVisible(false)}
            className="absolute bottom-7 text-[11px] tracking-[0.16em] uppercase text-champagne/80 hover:text-ivory transition-colors cursor-pointer"
          >
            {isAr ? "تخطّي" : "Entrer"}
          </motion.button>

          <div className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-wood/75 to-transparent" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
