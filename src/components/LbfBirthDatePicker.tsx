"use client";

import React, { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ChevronDown, Check } from "lucide-react";
import { APPLE_EASE } from "./MotionPrimitives";

interface LbfBirthDatePickerProps {
  id: string;
  value: string; // YYYY-MM-DD or ""
  onChange: (isoDate: string) => void;
  lang: "fr" | "ar";
}

const MONTHS_FR = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const MONTHS_AR = [
  "جانفي",
  "فيفري",
  "مارس",
  "أفريل",
  "ماي",
  "جوان",
  "جويلية",
  "أوت",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 100 }, (_, i) => String(CURRENT_YEAR - i));

type OpenMenu = "day" | "month" | "year" | null;

/**
 * Bespoke Swiss-luxury 3-part Birth Date picker (Day · Month · Year)
 * Zero native browser OS date popup, instant selection for any birth year.
 */
export function LbfBirthDatePicker({
  id,
  value,
  onChange,
  lang,
}: LbfBirthDatePickerProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [yPart, mPart, dPart] = value ? value.split("-") : ["", "", ""];
  const [year, setYear] = useState(yPart || "");
  const [month, setMonth] = useState(mPart || "");
  const [day, setDay] = useState(dPart || "");

  useEffect(() => {
    if (!value) {
      setYear("");
      setMonth("");
      setDay("");
      return;
    }
    const [y, m, d] = value.split("-");
    setYear(y || "");
    setMonth(m || "");
    setDay(d || "");
  }, [value]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    if (openMenu) {
      document.addEventListener("mousedown", onOutside);
      window.addEventListener("keydown", onKey);
    }
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  const emitIfComplete = (ny: string, nm: string, nd: string) => {
    if (ny && nm && nd) {
      onChange(`${ny}-${nm}-${nd}`);
    }
  };

  const months = lang === "ar" ? MONTHS_AR : MONTHS_FR;
  const monthIdx = month ? parseInt(month, 10) - 1 : -1;
  const monthLabel =
    monthIdx >= 0 && monthIdx < 12
      ? months[monthIdx]
      : lang === "ar"
      ? "الشهر"
      : "Mois";

  return (
    <div ref={containerRef} id={id} className="relative">
      <div className="grid grid-cols-12 gap-1.5">
        {/* Day Selector */}
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === "day" ? null : "day"))}
          className={`col-span-3 px-2.5 py-3 rounded-xl bg-white border text-xs sm:text-sm font-medium flex items-center justify-between gap-1 transition-all cursor-pointer ${
            openMenu === "day"
              ? "border-mineral ring-2 ring-mineral/15 text-anthracite"
              : "border-taupe/28 text-anthracite hover:border-taupe/55"
          }`}
        >
          <span className={day ? "text-anthracite" : "text-taupe/80"} dir="ltr">
            {day || (lang === "ar" ? "اليوم" : "JJ")}
          </span>
          <ChevronDown
            className={`w-3 h-3 text-taupe-dark shrink-0 transition-transform ${
              openMenu === "day" ? "rotate-180" : ""
            }`}
            strokeWidth={1.7}
          />
        </button>

        {/* Month Selector */}
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === "month" ? null : "month"))}
          className={`col-span-5 px-2.5 py-3 rounded-xl bg-white border text-xs sm:text-sm font-medium flex items-center justify-between gap-1 transition-all cursor-pointer ${
            openMenu === "month"
              ? "border-mineral ring-2 ring-mineral/15 text-anthracite"
              : "border-taupe/28 text-anthracite hover:border-taupe/55"
          }`}
        >
          <span
            className={`truncate ${
              month ? "text-anthracite" : "text-taupe/80"
            }`}
          >
            {monthLabel}
          </span>
          <ChevronDown
            className={`w-3 h-3 text-taupe-dark shrink-0 transition-transform ${
              openMenu === "month" ? "rotate-180" : ""
            }`}
            strokeWidth={1.7}
          />
        </button>

        {/* Year Selector */}
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === "year" ? null : "year"))}
          className={`col-span-4 px-2.5 py-3 rounded-xl bg-white border text-xs sm:text-sm font-medium flex items-center justify-between gap-1 transition-all cursor-pointer ${
            openMenu === "year"
              ? "border-mineral ring-2 ring-mineral/15 text-anthracite"
              : "border-taupe/28 text-anthracite hover:border-taupe/55"
          }`}
        >
          <span
            className={year ? "text-anthracite" : "text-taupe/80"}
            dir="ltr"
          >
            {year || (lang === "ar" ? "السنة" : "AAAA")}
          </span>
          <Calendar
            className="w-3.5 h-3.5 text-mineral shrink-0"
            strokeWidth={1.5}
          />
        </button>
      </div>

      {/* Bespoke Frosted Popover */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: APPLE_EASE }}
            className="absolute top-full mt-2 inset-x-0 z-40 rounded-2xl bg-white/98 backdrop-blur-xl border border-taupe/24 shadow-[0_18px_48px_rgba(27,31,38,0.16)] p-2.5"
          >
            {openMenu === "day" && (
              <div className="grid grid-cols-7 gap-1">
                {DAYS.map((d) => {
                  const active = d === day;
                  return (
                    <button
                      key={d}
                      type="button"
                      dir="ltr"
                      onClick={() => {
                        setDay(d);
                        emitIfComplete(year, month, d);
                        setOpenMenu(month ? (year ? null : "year") : "month");
                      }}
                      className={`py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-anthracite text-ivory"
                          : "hover:bg-mineral-soft text-anthracite"
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            )}

            {openMenu === "month" && (
              <div className="grid grid-cols-3 gap-1">
                {months.map((label, idx) => {
                  const mCode = String(idx + 1).padStart(2, "0");
                  const active = mCode === month;
                  return (
                    <button
                      key={mCode}
                      type="button"
                      onClick={() => {
                        setMonth(mCode);
                        emitIfComplete(year, mCode, day);
                        setOpenMenu(year ? (day ? null : "day") : "year");
                      }}
                      className={`px-2 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                        active
                          ? "bg-anthracite text-ivory"
                          : "hover:bg-mineral-soft text-anthracite"
                      }`}
                    >
                      {active && <Check className="w-3 h-3 text-champagne" strokeWidth={2} />}
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {openMenu === "year" && (
              <div className="grid grid-cols-4 gap-1 max-h-52 overflow-y-auto overscroll-contain touch-pan-y pe-1">
                {YEARS.map((y) => {
                  const active = y === year;
                  return (
                    <button
                      key={y}
                      type="button"
                      dir="ltr"
                      onClick={() => {
                        setYear(y);
                        emitIfComplete(y, month, day);
                        setOpenMenu(day && month ? null : day ? "month" : "day");
                      }}
                      className={`py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-anthracite text-ivory"
                          : "hover:bg-mineral-soft text-anthracite"
                      }`}
                    >
                      {y}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
