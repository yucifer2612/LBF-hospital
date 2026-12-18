"use client";

import React from "react";
import {
  Phone,
  Calendar,
  Sparkles,
  AudioLines,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HOSPITAL_INFO } from "@/data/hospitalData";

interface FloatingConciergeProps {
  onOpenBooking: () => void;
  onOpenAi: (tab: "chat" | "voice") => void;
}

export function FloatingConcierge({
  onOpenBooking,
  onOpenAi,
}: FloatingConciergeProps) {
  const { lang } = useLanguage();

  return (
    <>
      {/* Desktop: Whisper-Quiet Minimalist AI & Voice Capsule (Zero screen clutter) */}
      <div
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
          <span>{lang === "ar" ? "مساعد LBF" : "Concierge IA"}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAi("voice")}
          className="w-9 h-9 rounded-full bg-wood hover:bg-wood-dark text-white flex items-center justify-center transition-colors cursor-pointer"
          aria-label={
            lang === "ar"
              ? "التحدث الصوتي Gemini 4 Live"
              : "Vocal en direct Gemini 4 Live"
          }
          title={
            lang === "ar"
              ? "مساعد صوتي مباشر (Gemini 4 Live)"
              : "Vocal en direct (Gemini 4 Live)"
          }
        >
          <AudioLines className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Mobile: Thumb-Friendly Sticky Concierge Bottom Bar */}
      <div
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-anthracite/96 backdrop-blur-xl border-t border-white/14 px-3 py-2 shadow-[0_-6px_24px_rgba(0,0,0,0.24)]"
        aria-label={lang === "ar" ? "شريط الوصول السريع" : "Barre rapide mobile"}
      >
        <div className="grid grid-cols-4 gap-1.5 max-w-md mx-auto">
          <a
            href={HOSPITAL_INFO.phoneMobileHref}
            className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl bg-white/6 text-ivory text-[10.5px] font-medium"
          >
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emergency" />
              <Phone className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
            </span>
            <span>{lang === "ar" ? "استعجالات" : "Urgences"}</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenAi("chat")}
            className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl bg-white/6 text-ivory text-[10.5px] font-medium cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
            <span>{lang === "ar" ? "محادثة IA" : "Chat IA"}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAi("voice")}
            className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl bg-wood/20 border border-wood/40 text-champagne text-[10.5px] font-medium cursor-pointer"
          >
            <AudioLines className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
            <span>{lang === "ar" ? "صوتي" : "Vocal"}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBooking}
            className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl bg-wood text-white text-[10.5px] font-semibold cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{lang === "ar" ? "موعد" : "RDV"}</span>
          </button>
        </div>
      </div>
    </>
  );
}
