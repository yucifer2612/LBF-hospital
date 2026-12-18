"use client";

import React, { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Check, ChevronDown } from "lucide-react";
import { useLanguage, type Language } from "@/context/LanguageContext";
import { APPLE_EASE } from "./MotionPrimitives";

interface LanguageSwitcherProps {
  tone?: "light" | "dark";
  align?: "end" | "start";
  placement?: "bottom" | "top";
}

const LANGUAGES: {
  code: Language;
  short: string;
  nativeName: string;
  regionLabel: string;
  dirTag: string;
}[] = [
  {
    code: "fr",
    short: "FR",
    nativeName: "Français",
    regionLabel: "Algérie • Édition Française",
    dirTag: "LTR",
  },
  {
    code: "ar",
    short: "العربية",
    nativeName: "العربية",
    regionLabel: "الجزائر • النسخة العربية",
    dirTag: "RTL",
  },
];

/**
 * Bespoke Apple / Swiss Luxury frosted glass language selector.
 * Adapts seamlessly between transparent dark Hero header and frosted Ivory scrolled island.
 */
export function LanguageSwitcher({
  tone = "dark",
  align = "end",
  placement = "bottom",
}: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isLight = tone === "light";
  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) {
      document.addEventListener("mousedown", handleOutside);
      window.addEventListener("keydown", handleKey);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={lang === "ar" ? "تغيير لغة الموقع" : "Choisir la langue"}
        className={`group inline-flex items-center gap-1.5 sm:gap-2 h-8 sm:h-9 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer border ${
          isLight
            ? open
              ? "bg-white/16 border-wood/60 text-ivory shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
              : "bg-white/[0.07] hover:bg-white/[0.13] border-white/16 text-ivory/92 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
            : open
            ? "bg-white border-wood/60 text-anthracite shadow-[0_4px_14px_rgba(27,31,38,0.08)]"
            : "bg-white/80 hover:bg-white border-taupe/26 text-anthracite shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
        }`}
      >
        <Globe
          className={`w-3.5 h-3.5 transition-colors ${
            isLight ? "text-champagne" : "text-wood-dark"
          }`}
          strokeWidth={1.5}
        />
        <span className="tracking-wide">
          <span className="sm:hidden">
            {current.code === "ar" ? "عربي" : "FR"}
          </span>
          <span className="hidden sm:inline">{current.short}</span>
        </span>
        <ChevronDown
          className={`w-3 h-3 opacity-70 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.75}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: placement === "top" ? -8 : 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placement === "top" ? -6 : 6, scale: 0.96 }}
            transition={{ duration: 0.2, ease: APPLE_EASE }}
            className={`absolute ${
              placement === "top" ? "bottom-full mb-2.5" : "top-full mt-2.5"
            } w-[min(16rem,calc(100vw-2rem))] rounded-2xl p-1.5 z-50 backdrop-blur-2xl border shadow-[0_20px_50px_rgba(20,23,28,0.22)] ${
              align === "end" ? "end-0" : "start-0"
            } ${
              isLight
                ? "bg-anthracite/95 border-white/15 text-ivory"
                : "bg-white/96 border-taupe/22 text-anthracite"
            }`}
          >
            <div
              className={`px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] ${
                isLight ? "text-champagne/75" : "text-taupe-dark"
              }`}
            >
              {lang === "ar" ? "اللغة والمنطقة" : "Langue & Affichage"}
            </div>

            <div className="space-y-1">
              {LANGUAGES.map((item) => {
                const active = item.code === lang;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(item.code);
                      setOpen(false);
                    }}
                    className={`w-full text-start px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      active
                        ? isLight
                          ? "bg-white/12 border border-wood/40"
                          : "bg-ivory border border-wood/35"
                        : isLight
                        ? "hover:bg-white/[0.06] border border-transparent"
                        : "hover:bg-ivory/70 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg text-[11px] font-semibold flex items-center justify-center shrink-0 border ${
                          active
                            ? "bg-wood text-white border-wood"
                            : isLight
                            ? "bg-white/8 text-champagne border-white/12"
                            : "bg-white text-taupe-dark border-taupe/22"
                        }`}
                      >
                        {item.code.toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-[13px] font-semibold leading-tight ${
                            isLight ? "text-ivory" : "text-anthracite"
                          }`}
                        >
                          {item.nativeName}
                        </p>
                        <p
                          className={`text-[11px] mt-0.5 truncate ${
                            isLight ? "text-ivory/60" : "text-ink-muted"
                          }`}
                        >
                          {item.regionLabel}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-opacity ${
                        active
                          ? "bg-wood/18 text-wood opacity-100"
                          : "opacity-0"
                      }`}
                    >
                      <Check className="w-3 h-3" strokeWidth={2.25} />
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
