"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Sparkles, AudioLines } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { APPLE_EASE, isScrollLocked } from "./MotionPrimitives";

interface FloatingConciergeProps {
  onOpenBooking: () => void;
  onOpenAi: (tab: "chat" | "voice") => void;
  hidden?: boolean;
}

export function FloatingConcierge({
  onOpenBooking,
  onOpenAi,
  hidden = false,
}: FloatingConciergeProps) {
  const { lang } = useLanguage();
  const [pastHero, setPastHero] = useState(false);
  const [recededForReading, setRecededForReading] = useState(false);
  const lastYRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (isScrollLocked()) return;
      const y = window.scrollY;
      setPastHero(y > 340);

      const delta = y - lastYRef.current;
      lastYRef.current = y;

      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }

      if (delta > 12 && y > 420) {
        // User actively reading downward: gracefully tuck pill away so 0 content is blocked
        setRecededForReading(true);
        idleTimerRef.current = window.setTimeout(() => {
          setRecededForReading(false);
        }, 1600);
      } else if (delta < -6) {
        // User scrolls slightly up: bring pill back instantly into thumb reach
        setRecededForReading(false);
      }
    };

    lastYRef.current = window.scrollY;
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  return (
    <>
      {/* Desktop: Whisper-Quiet Minimalist AI & Voice Capsule */}
      <AnimatePresence>
        {!hidden && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: APPLE_EASE }}
            className="no-print hidden md:flex fixed bottom-6 end-6 z-30 items-center gap-1.5 p-1.5 rounded-full bg-anthracite/92 backdrop-blur-xl border border-white/14 shadow-[0_14px_40px_rgba(0,0,0,0.26)]"
            aria-label={
              lang === "ar" ? "المساعد الذكي والصوتي" : "Concierge IA & Vocal"
            }
          >
            <button
              type="button"
              onClick={() => onOpenAi("chat")}
              className="inline-flex items-center gap-2 ps-3.5 pe-3 py-2 rounded-full hover:bg-white/10 text-ivory text-xs font-medium transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
              <span>{lang === "ar" ? "مساعد LBF" : "LBF Care"}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenAi("voice")}
              className="w-9 h-9 rounded-full bg-wood hover:bg-wood-dark text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={
                lang === "ar"
                  ? "مساعد LBF الصوتي المباشر"
                  : "LBF Care • Assistant Vocal Direct"
              }
              title={
                lang === "ar"
                  ? "مساعد LBF الصوتي المباشر"
                  : "LBF Care • Assistant Vocal Direct"
              }
            >
              <AudioLines className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile: Apple-Style Scroll-Aware Floating Glass Pill (Recedes cleanly while reading down, rises on scroll-up or pause) */}
      <AnimatePresence>
        {pastHero && !hidden && !recededForReading && (
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 34, scale: 0.94 }}
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            style={{
              bottom: "max(14px, calc(env(safe-area-inset-bottom) + 10px))",
            }}
            className="no-print md:hidden fixed inset-x-0 z-30 flex justify-center px-4 pointer-events-none"
            aria-label={
              lang === "ar" ? "شريط الوصول السريع" : "Barre rapide mobile"
            }
          >
            <div className="pointer-events-auto inline-flex items-center gap-1.5 p-1.5 rounded-full bg-[#161A21]/92 backdrop-blur-2xl border border-champagne/22 shadow-[0_14px_38px_rgba(10,13,18,0.44)]">
              {/* LBF Care Chat */}
              <button
                type="button"
                onClick={() => onOpenAi("chat")}
                className="inline-flex items-center gap-1.5 ps-3.5 pe-3 py-2 rounded-full text-ivory hover:bg-white/10 active:scale-[0.98] text-xs font-medium transition-all cursor-pointer"
              >
                <Sparkles
                  className="w-3.5 h-3.5 text-champagne"
                  strokeWidth={1.5}
                />
                <span>{lang === "ar" ? "مساعد LBF" : "LBF Care"}</span>
              </button>

              {/* Direct Voice Pill Button (Mineral Petrol Teal accent) */}
              <button
                type="button"
                onClick={() => onOpenAi("voice")}
                className="w-9 h-9 rounded-full bg-mineral/90 hover:bg-mineral active:scale-[0.96] border border-[#7AB3B8]/40 text-ivory flex items-center justify-center transition-all cursor-pointer"
                aria-label={
                  lang === "ar" ? "المساعد الصوتي المباشر" : "Vocal Direct"
                }
              >
                <AudioLines className="w-4 h-4" strokeWidth={1.6} />
              </button>

              <span
                aria-hidden="true"
                className="w-[1px] h-4 bg-white/15 mx-0.5"
              />

              {/* Single Clear Primary CTA: RDV */}
              <button
                type="button"
                onClick={onOpenBooking}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-wood hover:bg-wood-dark active:scale-[0.98] text-white text-xs font-semibold shadow-[0_2px_12px_rgba(156,126,99,0.34)] transition-all cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>{lang === "ar" ? "حجز موعد" : "RDV"}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
