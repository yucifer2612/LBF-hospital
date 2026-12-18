"use client";

import React, { useState, useMemo, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { APPLE_EASE } from "./MotionPrimitives";

interface LbfCalendarPickerProps {
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  minDate: string; // YYYY-MM-DD (Algiers today)
  allowedWeekdays?: number[]; // JS weekday 0=Sun..6=Sat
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

// Algerian calendar week order: Sunday -> Saturday
const WEEKDAYS_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const WEEKDAYS_AR = ["أحد", "إثن", "ثلا", "أرب", "خمي", "جمع", "سبت"];

function toIso(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function parseIso(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }
  return { year: y, month: m - 1, day: d };
}

export function formatReadableDate(iso: string, lang: "fr" | "ar"): string {
  const { year, month, day } = parseIso(iso);
  const dt = new Date(Date.UTC(year, month, day, 12, 0, 0));
  const weekdayIdx = dt.getUTCDay();
  const fullDaysFr = [
    "Dimanche",
    "Lundi",
    "Mardi",
    "Mercredi",
    "Jeudi",
    "Vendredi",
    "Samedi",
  ];
  const fullDaysAr = [
    "الأحد",
    "الإثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ];
  if (lang === "ar") {
    return `${fullDaysAr[weekdayIdx]} ${day} ${MONTHS_AR[month]} ${year}`;
  }
  return `${fullDaysFr[weekdayIdx]} ${day} ${MONTHS_FR[month]} ${year}`;
}

export function findEarliestAllowedDate(
  minDate: string,
  allowedWeekdays?: number[]
): string {
  const { year, month, day } = parseIso(minDate);
  const cursor = new Date(Date.UTC(year, month, day, 12, 0, 0));
  // Start checking from tomorrow for scheduled consultations
  cursor.setUTCDate(cursor.getUTCDate() + 1);
  for (let i = 0; i < 31; i++) {
    const wd = cursor.getUTCDay();
    if (!allowedWeekdays || allowedWeekdays.length === 0 || allowedWeekdays.includes(wd)) {
      return toIso(
        cursor.getUTCFullYear(),
        cursor.getUTCMonth(),
        cursor.getUTCDate()
      );
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return minDate;
}

export function LbfCalendarPicker({
  value,
  onChange,
  minDate,
  allowedWeekdays,
  lang,
}: LbfCalendarPickerProps) {
  const parsedVal = parseIso(value || minDate);
  const parsedMin = parseIso(minDate);

  const [viewYear, setViewYear] = useState(parsedVal.year);
  const [viewMonth, setViewMonth] = useState(parsedVal.month);
  const [direction, setDirection] = useState<1 | -1>(1);

  // Sync visible month whenever parent snaps value (e.g. specialty change -> next Thursday)
  useEffect(() => {
    const p = parseIso(value || minDate);
    setViewYear(p.year);
    setViewMonth(p.month);
  }, [value, minDate]);

  const canGoPrev =
    viewYear > parsedMin.year ||
    (viewYear === parsedMin.year && viewMonth > parsedMin.month);

  // Limit forward browsing cleanly to +6 months
  const maxMonthTotal = parsedMin.year * 12 + parsedMin.month + 6;
  const currentMonthTotal = viewYear * 12 + viewMonth;
  const canGoNext = currentMonthTotal < maxMonthTotal;

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    setDirection(-1);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNext) return;
    setDirection(1);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1, 12, 0, 0));
    const startWeekday = firstOfMonth.getUTCDay(); // 0=Sun..6=Sat
    const daysInMonth = new Date(
      Date.UTC(viewYear, viewMonth + 1, 0, 12, 0, 0)
    ).getUTCDate();

    const cells: ({ day: number; iso: string; weekday: number } | null)[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(viewYear, viewMonth, d);
      const weekday = (startWeekday + d - 1) % 7;
      cells.push({ day: d, iso, weekday });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthTitle =
    lang === "ar"
      ? `${MONTHS_AR[viewMonth]} ${viewYear}`
      : `${MONTHS_FR[viewMonth]} ${viewYear}`;
  const weekdays = lang === "ar" ? WEEKDAYS_AR : WEEKDAYS_FR;

  const isSpecialtyRestricted =
    Boolean(allowedWeekdays) &&
    allowedWeekdays!.length > 0 &&
    allowedWeekdays!.length < 7;

  return (
    <div className="rounded-2xl bg-white border border-taupe/22 shadow-[0_6px_24px_rgba(27,31,38,0.04)] p-4 sm:p-5 select-none">
      {/* Calendar Top Header */}
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-taupe/14">
        <div>
          <p className="heading-sans text-sm sm:text-[15px] font-semibold text-anthracite capitalize">
            {monthTitle}
          </p>
          <p className="text-[11px] text-taupe-dark mt-0.5">
            {lang === "ar"
              ? "اختر يوماً متاحاً من التقويم"
              : "Sélectionnez un jour disponible"}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={!canGoPrev}
            aria-label={lang === "ar" ? "الشهر السابق" : "Mois précédent"}
            className="w-8 h-8 rounded-full border border-taupe/22 bg-ivory/75 hover:bg-stone disabled:opacity-30 disabled:cursor-not-allowed text-anthracite flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft
              className="w-4 h-4 rtl:rotate-180"
              strokeWidth={1.6}
            />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            disabled={!canGoNext}
            aria-label={lang === "ar" ? "الشهر القادم" : "Mois suivant"}
            className="w-8 h-8 rounded-full border border-taupe/22 bg-ivory/75 hover:bg-stone disabled:opacity-30 disabled:cursor-not-allowed text-anthracite flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight
              className="w-4 h-4 rtl:rotate-180"
              strokeWidth={1.6}
            />
          </button>
        </div>
      </div>

      {/* Weekday Labels (Sun -> Sat) */}
      <div className="grid grid-cols-7 gap-1 mt-3 mb-1.5 text-center">
        {weekdays.map((wd, idx) => {
          const isAllowedWd =
            !allowedWeekdays ||
            allowedWeekdays.length === 0 ||
            allowedWeekdays.includes(idx);
          return (
            <span
              key={wd}
              className={`text-[10.5px] font-semibold uppercase tracking-wider py-1 ${
                isAllowedWd ? "text-taupe-dark" : "text-taupe/45"
              }`}
            >
              {wd}
            </span>
          );
        })}
      </div>

      {/* Animated Days Matrix */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${viewYear}-${viewMonth}`}
          initial={{ opacity: 0, x: direction * 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -10 }}
          transition={{ duration: 0.18, ease: APPLE_EASE }}
          className="grid grid-cols-7 gap-1"
        >
          {calendarCells.map((cell, i) => {
            if (!cell) {
              return <div key={`empty-${i}`} className="aspect-square" />;
            }

            const isPast = cell.iso < minDate;
            const isToday = cell.iso === minDate;
            const isSelected = cell.iso === value;
            const isDayAllowed =
              !allowedWeekdays ||
              allowedWeekdays.length === 0 ||
              allowedWeekdays.includes(cell.weekday);
            const isDisabled = isPast || !isDayAllowed;

            return (
              <button
                key={cell.iso}
                type="button"
                disabled={isDisabled}
                onClick={() => onChange(cell.iso)}
                aria-pressed={isSelected}
                aria-label={formatReadableDate(cell.iso, lang)}
                className={`relative aspect-square rounded-xl text-xs sm:text-[13px] flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? "bg-anthracite text-ivory font-semibold shadow-[0_6px_16px_rgba(27,31,38,0.22)] cursor-pointer"
                    : isDisabled
                    ? "text-taupe/38 cursor-not-allowed"
                    : isToday
                    ? "bg-mineral-soft/80 text-mineral font-semibold ring-1 ring-mineral/40 hover:bg-mineral hover:text-ivory cursor-pointer"
                    : "text-anthracite font-medium hover:bg-mineral-soft/75 hover:text-mineral cursor-pointer"
                }`}
              >
                <span dir="ltr">{cell.day}</span>
                {/* Subtle availability indicator dot */}
                {!isDisabled && (
                  <span
                    aria-hidden="true"
                    className={`w-1 h-1 rounded-full mt-0.5 ${
                      isSelected
                        ? "bg-champagne"
                        : isSpecialtyRestricted
                        ? "bg-mineral"
                        : "bg-mineral/45"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Footer Legend + Quick Jump to Earliest Slot */}
      <div className="mt-3.5 pt-3 border-t border-taupe/14 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3 text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-mineral" />
            <span>{lang === "ar" ? "متاح" : "Disponible"}</span>
          </span>
          {isSpecialtyRestricted && (
            <span className="inline-flex items-center gap-1.5 text-taupe/75">
              <span className="w-1.5 h-1.5 rounded-full bg-taupe/35" />
              <span>{lang === "ar" ? "غير مجدول" : "Non programmé"}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onChange(findEarliestAllowedDate(minDate, allowedWeekdays))}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-mineral-soft/85 hover:bg-mineral text-mineral hover:text-ivory font-medium transition-colors cursor-pointer"
        >
          <Sparkles className="w-3 h-3" strokeWidth={1.6} />
          <span>{lang === "ar" ? "أقرب موعد" : "Prochain créneau"}</span>
        </button>
      </div>
    </div>
  );
}
