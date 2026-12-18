"use client";

import React from "react";
import Link from "next/link";
import {
  FileCheck2,
  CalendarClock,
  Microscope,
  PhoneCall,
  ArrowUpRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HOSPITAL_INFO } from "@/data/hospitalData";

/**
 * Quiet-Luxury Mobile Quick-Access 2x2 Bento Dock (visible ONLY on < md screens).
 * Gives smartphone visitors instant 1-tap access to the 4 highest-intent clinic journeys
 * directly below the Hero without scrolling.
 */
export function MobileQuickDock() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <section
      aria-label={isAr ? "الوصول السريع" : "Accès rapide"}
      className="md:hidden bg-ivory pt-5 pb-3 px-4 border-b border-taupe/14"
    >
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-taupe-dark">
            {isAr ? "خدمات سريعة بلمسة واحدة" : "Accès Express Patient"}
          </p>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-mineral">
            <span className="w-1.5 h-1.5 rounded-full bg-mineral animate-pulse" />
            <span>24/7</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/resultats"
            className="min-w-0 overflow-hidden p-3.5 rounded-2xl bg-white border border-taupe/20 shadow-[0_4px_16px_rgba(27,31,38,0.03)] active:scale-[0.98] transition-transform flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-xl bg-mineral-tint text-mineral flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-taupe rtl:-scale-x-100" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-anthracite truncate">
                {isAr ? "النتائج و QR" : "Résultats & QR"}
              </p>
              <p className="text-[10.5px] text-ink-muted truncate mt-0.5">
                {isAr ? "المخبر والسكانير PDF" : "Labo & Scanner PDF"}
              </p>
            </div>
          </Link>

          <Link
            href="/suivi"
            className="min-w-0 overflow-hidden p-3.5 rounded-2xl bg-white border border-taupe/20 shadow-[0_4px_16px_rgba(27,31,38,0.03)] active:scale-[0.98] transition-transform flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-xl bg-wood/14 text-wood-dark flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-taupe rtl:-scale-x-100" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-anthracite truncate">
                {isAr ? "تتبّع موعدي" : "Suivi RDV"}
              </p>
              <p className="text-[10.5px] text-ink-muted truncate mt-0.5">
                {isAr ? "تأكيد + تقويم .ics" : "Statut & calendrier"}
              </p>
            </div>
          </Link>

          <Link
            href="/pma"
            className="min-w-0 overflow-hidden p-3.5 rounded-2xl bg-ivory-warm border border-wood/28 shadow-[0_4px_16px_rgba(27,31,38,0.03)] active:scale-[0.98] transition-transform flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-xl bg-white border border-wood/25 text-wood-dark flex items-center justify-center shrink-0">
                <Microscope className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-wood-dark rtl:-scale-x-100" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-anthracite truncate">
                {isAr ? "مركز PMA" : "Centre PMA"}
              </p>
              <p className="text-[10.5px] text-ink-muted truncate mt-0.5">
                {isAr ? "الطابق 2 • سري" : "Étage 2 • Confidentiel"}
              </p>
            </div>
          </Link>

          <a
            href={HOSPITAL_INFO.phoneMobileHref}
            className="min-w-0 overflow-hidden p-3.5 rounded-2xl bg-anthracite text-ivory border border-white/10 shadow-[0_6px_18px_rgba(27,31,38,0.14)] active:scale-[0.98] transition-transform flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-xl bg-emergency/22 border border-emergency/40 text-red-200 flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <span className="w-2 h-2 rounded-full bg-emergency animate-pulse" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ivory truncate">
                {isAr ? "استعجالات 24/24" : "Urgences 24/7"}
              </p>
              <p
                className="text-[10.5px] text-champagne font-medium truncate mt-0.5"
                dir="ltr"
              >
                {HOSPITAL_INFO.phoneMobileDisplay}
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
