"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Filter,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  Check,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  DAYS_OF_WEEK,
  WEEKLY_SCHEDULE,
  SPECIALTIES,
  type DayKey,
  type SpecialtyId,
} from "@/data/hospitalData";
import type { ScheduleSlotOverride } from "@/lib/adminTypes";
import {
  APPLE_EASE,
  Reveal,
  ArchitecturalRule,
  SegmentedTabPill,
} from "./MotionPrimitives";

interface ScheduleSectionProps {
  onBookSlot: (specialtyId: SpecialtyId, day: DayKey) => void;
}

export function ScheduleSection({ onBookSlot }: ScheduleSectionProps) {
  const { lang, t } = useLanguage();
  // Default to Jeudi to showcase LBF's complete verified Thursday lineup
  const [selectedDay, setSelectedDay] = useState<DayKey>("jeudi");
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyId | "all">("all");
  const [specMenuOpen, setSpecMenuOpen] = useState(false);
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [liveOverrides, setLiveOverrides] = useState<
    Record<string, ScheduleSlotOverride>
  >({});
  const [hematoNote, setHematoNote] = useState<{ fr?: string; ar?: string }>({});
  const specMenuRef = useRef<HTMLDivElement | null>(null);
  const [liveClock, setLiveClock] = useState<{
    timeStr: string;
    todayKey: DayKey;
    labOpen: boolean;
  } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/public/cms")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            scheduleOverrides?: Record<string, ScheduleSlotOverride>;
            hematologyNoteFr?: string;
            hematologyNoteAr?: string;
          } | null
        ) => {
          if (!alive || !data) return;
          if (data.scheduleOverrides) setLiveOverrides(data.scheduleOverrides);
          if (data.hematologyNoteFr || data.hematologyNoteAr) {
            setHematoNote({
              fr: data.hematologyNoteFr,
              ar: data.hematologyNoteAr,
            });
          }
        }
      )
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        specMenuRef.current &&
        !specMenuRef.current.contains(e.target as Node)
      ) {
        setSpecMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSpecMenuOpen(false);
    };
    if (specMenuOpen) {
      document.addEventListener("mousedown", onOutside);
      window.addEventListener("keydown", onKey);
    }
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [specMenuOpen]);

  useEffect(() => {
    const computeAlgiersStatus = () => {
      try {
        const now = new Date();
        const fmtTime = new Intl.DateTimeFormat("fr-DZ", {
          timeZone: "Africa/Algiers",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now);
        const weekdayEn = new Intl.DateTimeFormat("en-US", {
          timeZone: "Africa/Algiers",
          weekday: "short",
        })
          .format(now)
          .toLowerCase();
        const hourNum = parseInt(fmtTime.split(":")[0] || "12", 10);
        const dayMap: Record<string, DayKey> = {
          sun: "dimanche",
          mon: "lundi",
          tue: "mardi",
          wed: "mercredi",
          thu: "jeudi",
          fri: "vendredi",
          sat: "samedi",
        };
        const key = dayMap[weekdayEn.slice(0, 3)] || "jeudi";
        setLiveClock({
          timeStr: fmtTime,
          todayKey: key,
          labOpen: hourNum >= 7 && hourNum < 20,
        });
      } catch {
        // Ignore Intl edge cases
      }
    };
    computeAlgiersStatus();
    const id = window.setInterval(computeAlgiersStatus, 60000);
    return () => window.clearInterval(id);
  }, []);

  const specialtyOptions = useMemo(() => Object.values(SPECIALTIES), []);

  const filteredSlots = useMemo(() => {
    return WEEKLY_SCHEDULE.filter((slot) => {
      if (slot.day !== selectedDay) return false;
      if (liveOverrides[slot.id]?.active === false) return false;
      if (selectedSpecialty !== "all" && slot.specialtyId !== selectedSpecialty) {
        return false;
      }
      return true;
    }).map((slot) => {
      const ov = liveOverrides[slot.id];
      if (!ov || (!ov.hoursFr && !ov.hoursAr)) return slot;
      return {
        ...slot,
        hours: {
          fr: ov.hoursFr || slot.hours.fr,
          ar: ov.hoursAr || slot.hours.ar,
        },
      };
    });
  }, [selectedDay, selectedSpecialty, liveOverrides]);

  // If current day has no match for chosen specialty, find days where that specialty IS available
  const alternativeDays = useMemo(() => {
    if (selectedSpecialty === "all" || filteredSlots.length > 0) return [];
    const daysSet = new Set(
      WEEKLY_SCHEDULE.filter((s) => s.specialtyId === selectedSpecialty).map(
        (s) => s.day
      )
    );
    return DAYS_OF_WEEK.filter((d) => daysSet.has(d.key));
  }, [selectedSpecialty, filteredSlots.length]);

  const activeDayObj = DAYS_OF_WEEK.find((d) => d.key === selectedDay)!;

  return (
    <section id="planning" className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-stone">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 sm:pb-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-taupe-dark">
              {lang === "ar"
                ? "البرنامج الأسبوعي للاستشارات"
                : "Planning des Consultations"}
            </p>
            <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] text-anthracite">
              {lang === "ar"
                ? "تعرّف على مواعيد التخصصات واحجز فحصك مباشرة"
                : "Consultez le programme de la semaine en temps réel."}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            {liveClock && (
              <button
                type="button"
                onClick={() => setSelectedDay(liveClock.todayKey)}
                className="inline-flex items-center gap-2 text-xs font-medium text-ivory bg-anthracite hover:bg-anthracite-soft px-4 py-2.5 rounded-full transition-colors cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#5FA4A9] ring-2 ring-[#5FA4A9]/25 shrink-0" />
                <span dir="ltr">{liveClock.timeStr} (Tipaza)</span>
                <span className="text-white/30">•</span>
                <span>
                  {lang === "ar"
                    ? liveClock.labOpen
                      ? "مفتوح الآن (اليوم)"
                      : "مداومة 24/24 (اليوم)"
                    : liveClock.labOpen
                    ? "Ouvert • Voir aujourd'hui"
                    : "Garde 24/7 • Aujourd'hui"}
                </span>
              </button>
            )}

            <div className="flex items-center gap-2 text-xs sm:text-sm text-ink-muted bg-white px-4 py-2.5 rounded-full border border-taupe/20">
              <span className="w-2 h-2 rounded-full bg-wood shrink-0" />
              <span>
                {lang === "ar"
                  ? hematoNote.ar || "أمراض الدم: كل خميس من 08:00"
                  : hematoNote.fr || "Hématologie : chaque jeudi dès 08h00"}
              </span>
            </div>
          </div>
        </Reveal>
        <ArchitecturalRule />

        {/* Interactive Controls: Day Tabs + Specialty Filter */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Linear-Style Sliding Pill Day Selector with Soft Edge Fade */}
          <div
            role="tablist"
            aria-label={
              lang === "ar" ? "أيام الأسبوع" : "Jours de la semaine"
            }
            className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-taupe/20 overflow-x-auto max-w-full no-scrollbar lbf-scroll-fade"
          >
            {DAYS_OF_WEEK.map((day) => {
              const active = day.key === selectedDay;
              const isThursday = day.key === "jeudi";
              return (
                <button
                  key={day.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    setSelectedDay(day.key);
                    setShowAllMobile(false);
                    e.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  className={`relative z-10 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "text-ivory"
                      : "text-ink-muted hover:text-anthracite"
                  }`}
                >
                  {active && <SegmentedTabPill layoutId="schedule-day-pill" />}
                  <span>{t(day.label)}</span>
                  {isThursday && (
                    <span
                      className={`ms-1.5 inline-block w-1.5 h-1.5 rounded-full ${
                        active ? "bg-wood" : "bg-wood/75"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bespoke Frosted-Glass Specialty Filter Dropdown */}
          <div ref={specMenuRef} className="relative flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe-dark shrink-0">
              <Filter className="w-3.5 h-3.5 text-mineral" strokeWidth={1.5} />
              <span>{lang === "ar" ? "التخصص :" : "Spécialité :"}</span>
            </span>

            <button
              type="button"
              onClick={() => setSpecMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={specMenuOpen}
              className={`inline-flex items-center justify-between gap-2.5 bg-white border rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium text-anthracite min-w-[220px] transition-all cursor-pointer ${
                specMenuOpen
                  ? "border-mineral ring-2 ring-mineral/15 shadow-xs"
                  : "border-taupe/28 hover:border-taupe/55"
              }`}
            >
              <span className="truncate">
                {selectedSpecialty === "all"
                  ? lang === "ar"
                    ? "جميع التخصصات"
                    : "Toutes les spécialités"
                  : t(SPECIALTIES[selectedSpecialty].name)}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-taupe-dark shrink-0 transition-transform duration-200 ${
                  specMenuOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.7}
              />
            </button>

            <AnimatePresence>
              {specMenuOpen && (
                <motion.div
                  role="listbox"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: APPLE_EASE }}
                  className="absolute top-full mt-2 end-0 w-72 max-h-72 overflow-y-auto rounded-2xl bg-white/98 backdrop-blur-2xl border border-taupe/22 shadow-[0_20px_48px_rgba(27,31,38,0.16)] p-1.5 z-30"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedSpecialty === "all"}
                    onClick={() => {
                      setSelectedSpecialty("all");
                      setSpecMenuOpen(false);
                    }}
                    className={`w-full text-start px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selectedSpecialty === "all"
                        ? "bg-mineral-soft/85 text-mineral"
                        : "text-anthracite hover:bg-ivory"
                    }`}
                  >
                    <span>
                      {lang === "ar"
                        ? "جميع التخصصات"
                        : "Toutes les spécialités"}
                    </span>
                    {selectedSpecialty === "all" && (
                      <Check className="w-3.5 h-3.5 text-mineral shrink-0" strokeWidth={2} />
                    )}
                  </button>

                  <div className="my-1 border-t border-taupe/14" />

                  {specialtyOptions.map((spec) => {
                    const active = selectedSpecialty === spec.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setSelectedSpecialty(spec.id);
                          setSpecMenuOpen(false);
                        }}
                        className={`w-full text-start px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active
                            ? "bg-mineral-soft/85 text-mineral font-semibold"
                            : "text-anthracite hover:bg-ivory font-medium"
                        }`}
                      >
                        <span className="truncate">{t(spec.name)}</span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-mineral shrink-0" strokeWidth={2} />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Schedule List Container */}
        <div className="mt-6 lbf-card rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(27,31,38,0.04)]">
          {/* Sub-header Bar */}
          <div className="px-6 py-4 bg-stone/60 border-b border-taupe/18 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-wood-dark" strokeWidth={1.5} />
              <span className="heading-sans text-sm font-semibold text-anthracite">
                {lang === "ar"
                  ? `البرنامج ليوم ${t(activeDayObj.label)}`
                  : `Consultations du ${t(activeDayObj.label)}`}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-taupe/20 text-xs text-taupe-dark font-medium">
                {filteredSlots.length}{" "}
                {lang === "ar" ? "أقسام" : filteredSlots.length > 1 ? "services" : "service"}
              </span>
            </div>

            {selectedDay === "jeudi" && selectedSpecialty === "all" && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-wood-dark">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                {lang === "ar"
                  ? "جميع التخصصات متوفرة يوم الخميس"
                  : "Journée complète — 9 services disponibles"}
              </span>
            )}
          </div>

          {/* Rows */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedDay}-${selectedSpecialty}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: APPLE_EASE }}
              className="divide-y divide-taupe/14"
            >
              {filteredSlots.length > 0 ? (
                <>
                  {filteredSlots.map((slot, idx) => (
                    <div
                      key={slot.id}
                      className={`px-4 sm:px-6 py-3.5 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 transition-colors hover:bg-ivory/50 ${
                        slot.featured ? "bg-[#FBF9F6]" : "bg-white"
                      } ${!showAllMobile && idx >= 4 ? "hidden md:flex" : ""}`}
                    >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 min-w-0">
                      {/* Service Title + Note */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="heading-sans text-[15px] font-semibold text-anthracite">
                            {t(slot.serviceTitle)}
                          </h3>
                          {slot.featured && (
                            <span className="px-2 py-0.5 rounded-full bg-wood/15 text-wood-dark text-[11px] font-medium">
                              {lang === "ar" ? "مميز" : "À la une"}
                            </span>
                          )}
                          {slot.continuous && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-mineral-soft border border-mineral/20 text-mineral text-[11px] font-medium">
                              <CheckCircle2 className="w-3 h-3 text-mineral" strokeWidth={1.5} />
                              {lang === "ar" ? "متواصل 7/7" : "Continu 7j/7"}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-taupe" strokeWidth={1.5} />
                            <strong className="font-medium text-anthracite/90">
                              {t(slot.hours)}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-taupe" strokeWidth={1.5} />
                            <span>{t(slot.location)}</span>
                          </span>
                          {slot.note && (
                            <span className="text-wood-dark font-medium">
                              {t(slot.note)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Direct Slot Booking Action */}
                    <button
                      type="button"
                      onClick={() => onBookSlot(slot.specialtyId, slot.day)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-anthracite/15 bg-ivory hover:bg-anthracite hover:text-ivory text-anthracite text-xs font-medium transition-colors shrink-0 cursor-pointer self-start md:self-center"
                    >
                      <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>
                        {lang === "ar"
                          ? "احجز هذا الموعد"
                          : "Réserver ce créneau"}
                      </span>
                    </button>
                  </div>
                  ))}
                  {filteredSlots.length > 4 && (
                    <div className="md:hidden px-4 py-3.5 bg-ivory/70 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllMobile((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-taupe/25 text-xs font-semibold text-anthracite cursor-pointer"
                      >
                        <span>
                          {showAllMobile
                            ? lang === "ar"
                              ? "عرض أقل"
                              : "Réduire la liste"
                            : lang === "ar"
                            ? `عرض كل المواعيد (+${filteredSlots.length - 4})`
                            : `Voir tous les créneaux (+${filteredSlots.length - 4})`}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-mineral transition-transform ${
                            showAllMobile ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="px-6 py-12 text-center space-y-4">
                  <p className="text-sm text-ink-muted">
                    {lang === "ar"
                      ? `لا توجد استشارة مجدولة لهذا التخصص يوم ${t(activeDayObj.label)}.`
                      : `Aucune consultation programmée pour cette spécialité le ${t(activeDayObj.label)}.`}
                  </p>
                  {alternativeDays.length > 0 ? (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="text-xs text-taupe-dark">
                        {lang === "ar"
                          ? "متوفر في الأيام التالية :"
                          : "Disponible les jours suivants :"}
                      </span>
                      {alternativeDays.map((alt) => (
                        <button
                          key={alt.key}
                          type="button"
                          onClick={() => setSelectedDay(alt.key)}
                          className="px-3.5 py-1.5 rounded-full bg-anthracite text-ivory text-xs font-medium hover:bg-anthracite-soft transition-colors cursor-pointer"
                        >
                          {t(alt.label)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedSpecialty("all")}
                      className="px-4 py-2 rounded-full bg-anthracite text-ivory text-xs font-medium cursor-pointer"
                    >
                      {lang === "ar"
                        ? "عرض جميع التخصصات"
                        : "Afficher toutes les spécialités"}
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
