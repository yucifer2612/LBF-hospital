"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  X,
  Stethoscope,
  UserRound,
  Building2,
  Sparkles,
  Calendar,
  ArrowUpRight,
  CornerDownLeft,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  SPECIALTIES,
  FOUNDERS,
  MEDICAL_TEAM,
  FLOOR_DIRECTORY,
  type SpecialtyId,
} from "@/data/hospitalData";
import { CHECKUP_PACKAGES } from "@/data/conciergeData";
import { SafeImage } from "./SafeImage";
import {
  APPLE_EASE,
  acquireScrollLock,
  releaseScrollLock,
  scrollToAfterUnlock,
} from "./MotionPrimitives";

interface SpotlightSearchModalProps {
  open: boolean;
  onClose: () => void;
  onBookWithDoctor: (
    specialtyId: SpecialtyId,
    doctorId?: string,
    note?: string
  ) => void;
  onOpenAi: (tab: "chat" | "voice") => void;
}

type SearchResultKind = "specialty" | "doctor" | "package" | "floor";

interface SearchResultItem {
  id: string;
  kind: SearchResultKind;
  titleFr: string;
  titleAr: string;
  subtitleFr: string;
  subtitleAr: string;
  searchable: string;
  image?: string;
  objectPosition?: string;
  specialtyId?: SpecialtyId;
  doctorId?: string;
  noteFr?: string;
  noteAr?: string;
  href?: string;
}

export function SpotlightSearchModal({
  open,
  onClose,
  onBookWithDoctor,
  onOpenAi,
}: SpotlightSearchModalProps) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const indexItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];

    // 1. Specialties (all 10)
    for (const spec of Object.values(SPECIALTIES)) {
      const extraText = [
        ...spec.procedures.map((p) => `${p.fr} ${p.ar}`),
        ...spec.equipment.map((e) => `${e.fr} ${e.ar}`),
        spec.consultationDays.fr,
        spec.consultationDays.ar,
      ].join(" ");
      items.push({
        id: `spec-${spec.id}`,
        kind: "specialty",
        titleFr: spec.name.fr,
        titleAr: spec.name.ar,
        subtitleFr: `${spec.floor.fr} • ${spec.consultationDays.fr}`,
        subtitleAr: `${spec.floor.ar} • ${spec.consultationDays.ar}`,
        searchable: `${spec.name.fr} ${spec.name.ar} ${spec.shortDesc.fr} ${spec.shortDesc.ar} ${spec.floor.fr} ${spec.floor.ar} ${extraText}`.toLowerCase(),
        specialtyId: spec.id,
      });
    }

    // 2. Co-Founders (3)
    for (const f of FOUNDERS) {
      items.push({
        id: `doc-${f.id}`,
        kind: "doctor",
        titleFr: f.name.fr,
        titleAr: f.name.ar,
        subtitleFr: `${f.title.fr} • ${f.specialty.fr}`,
        subtitleAr: `${f.title.ar} • ${f.specialty.ar}`,
        searchable: `${f.name.fr} ${f.name.ar} ${f.title.fr} ${f.title.ar} ${f.specialty.fr} ${f.specialty.ar} ${f.bio.fr} ${f.bio.ar}`.toLowerCase(),
        image: f.id === "dr-awatef-chebila" ? "/images/dr-chebila-scrub.jpg" : f.image,
        objectPosition: f.id === "dr-awatef-chebila" ? "center 15%" : f.objectPosition,
        specialtyId: f.specialtyId,
        doctorId: f.id,
      });
    }

    // 3. Verified Medical Specialists (9)
    for (const m of MEDICAL_TEAM) {
      const acts = m.expertise.map((e) => `${e.fr} ${e.ar}`).join(" ");
      items.push({
        id: `doc-${m.id}`,
        kind: "doctor",
        titleFr: m.name.fr,
        titleAr: m.name.ar,
        subtitleFr: m.role.fr,
        subtitleAr: m.role.ar,
        searchable: `${m.name.fr} ${m.name.ar} ${m.role.fr} ${m.role.ar} ${m.bio.fr} ${m.bio.ar} ${acts}`.toLowerCase(),
        image: m.image,
        objectPosition: m.objectPosition || "center 18%",
        specialtyId: m.specialtyId,
        doctorId: m.id,
      });
    }

    // 4. Check-up Packages (4)
    for (const pkg of CHECKUP_PACKAGES) {
      const inc = pkg.includes.map((i) => `${i.fr} ${i.ar}`).join(" ");
      items.push({
        id: `pkg-${pkg.id}`,
        kind: "package",
        titleFr: pkg.title.fr,
        titleAr: pkg.title.ar,
        subtitleFr: pkg.badge.fr,
        subtitleAr: pkg.badge.ar,
        searchable: `${pkg.title.fr} ${pkg.title.ar} ${pkg.subtitle.fr} ${pkg.subtitle.ar} ${inc} bilan check-up باقة فحص`.toLowerCase(),
        specialtyId: pkg.specialtyId,
        doctorId: pkg.recommendedDoctorId,
        noteFr: `${pkg.title.fr} — Demande de rendez-vous`,
        noteAr: `${pkg.title.ar} — طلب موعد وتفاصيل`,
      });
    }

    // 5. Architectural Floors (-1 to 5)
    for (const fl of FLOOR_DIRECTORY) {
      items.push({
        id: `floor-${fl.level}`,
        kind: "floor",
        titleFr: `Niveau ${fl.level}`,
        titleAr: `الطابق ${fl.level}`,
        subtitleFr: fl.services.fr,
        subtitleAr: fl.services.ar,
        searchable: `étage niveau طابق ${fl.level} ${fl.services.fr} ${fl.services.ar}`.toLowerCase(),
        href: "#plateau-technique",
      });
    }

    return items;
  }, []);

  const quickQueries =
    lang === "ar"
      ? [
          "أمراض الدم",
          "سكانير Siemens",
          "مركز PMA",
          "تنظير CPRE",
          "ولادة بدون ألم",
          "أطفال",
        ]
      : [
          "Hématologie jeudi",
          "Scanner Siemens",
          "Centre PMA",
          "CPRE / Endoscopie",
          "Accouchement sans douleur",
          "Pédiatrie",
        ];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Curated high-intent defaults when search bar is freshly opened
      return indexItems.filter((item) =>
        [
          "spec-pma",
          "spec-hematologie",
          "spec-radiologie",
          "doc-dr-belghanem-farid",
          "doc-dr-hamidaoui-souheila",
          "doc-dr-chellali",
          "doc-dr-sebak-ahlem",
          "pkg-pkg-fertility",
        ].includes(item.id)
      );
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return indexItems
      .filter((item) => tokens.every((tok) => item.searchable.includes(tok)))
      .slice(0, 10);
  }, [query, indexItems]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    acquireScrollLock();
    const tmr = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(tmr);
      releaseScrollLock();
    };
  }, [open]);

  const handleSelectItem = (item: SearchResultItem) => {
    onClose();
    setQuery("");
    if (item.specialtyId) {
      onBookWithDoctor(
        item.specialtyId,
        item.doctorId,
        lang === "ar" ? item.noteAr : item.noteFr
      );
      return;
    }
    if (item.href) {
      scrollToAfterUnlock(item.href);
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          results.length > 0 ? (prev + 1) % results.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        handleSelectItem(results[selectedIndex]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const kindLabel = (kind: SearchResultKind) => {
    switch (kind) {
      case "specialty":
        return lang === "ar" ? "تخصص" : "Spécialité";
      case "doctor":
        return lang === "ar" ? "طبيب" : "Praticien";
      case "package":
        return lang === "ar" ? "باقة فحص" : "Bilan";
      case "floor":
        return lang === "ar" ? "طابق" : "Étage";
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 h-[100dvh] z-50 flex items-start justify-center p-4 sm:p-6 pt-16 sm:pt-24 overflow-hidden overscroll-none"
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === "ar"
              ? "البحث السريع في المؤسسة الاستشفائية LBF"
              : "Recherche rapide LBF Private Hospital"
          }
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E1116]/72 backdrop-blur-sm touch-none overscroll-none"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: APPLE_EASE }}
            className="relative z-10 w-full max-w-2xl rounded-2xl bg-ivory text-anthracite border border-taupe/28 shadow-[0_28px_80px_rgba(14,17,22,0.38)] overflow-hidden overscroll-none flex flex-col max-h-[80dvh]"
          >
            {/* Search Input Header */}
            <div className="px-4 sm:px-5 py-3.5 bg-white border-b border-taupe/18 flex items-center gap-3 shrink-0 touch-none">
              <Search className="w-4 h-4 text-mineral shrink-0" strokeWidth={1.75} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "ar"
                    ? "ابحث عن طبيب، تخصص، سكانير، تنظير، باقة فحص أو طابق..."
                    : "Rechercher un praticien, une spécialité, Scanner, CPRE, bilan ou étage..."
                }
                className="flex-1 bg-transparent text-sm text-anthracite placeholder:text-taupe-dark/70 outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-xs text-taupe-dark hover:text-anthracite px-2 py-1 rounded-md cursor-pointer"
                >
                  {lang === "ar" ? "مسح" : "Effacer"}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-ivory hover:bg-stone border border-taupe/20 flex items-center justify-center text-anthracite cursor-pointer"
                aria-label={lang === "ar" ? "إغلاق البحث" : "Fermer la recherche"}
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Quick Suggestion Chips when Empty */}
            {!query.trim() && (
              <div className="px-4 sm:px-5 py-3 bg-stone/50 border-b border-taupe/14 flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="text-[11px] font-medium text-taupe-dark shrink-0">
                  {lang === "ar" ? "الأكثر بحثاً :" : "Accès rapide :"}
                </span>
                {quickQueries.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-anthracite hover:text-ivory border border-taupe/20 text-[11.5px] font-medium text-anthracite whitespace-nowrap transition-colors cursor-pointer shrink-0"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Results List */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-2.5 space-y-1">
              {results.length > 0 ? (
                results.map((item, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => handleSelectItem(item)}
                      className={`w-full text-start px-3.5 py-3 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        active
                          ? "bg-white border border-mineral/30 shadow-[0_4px_14px_rgba(27,31,38,0.06)]"
                          : "border border-transparent hover:bg-white/75"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image ? (
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-taupe/25 shrink-0 bg-stone">
                            <SafeImage
                              src={item.image}
                              alt={lang === "ar" ? item.titleAr : item.titleFr}
                              objectPosition={item.objectPosition || "center 18%"}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <span
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                              item.kind === "specialty"
                                ? "bg-mineral-soft/85 border-mineral/20 text-mineral"
                                : item.kind === "package"
                                ? "bg-wood/12 border-wood/25 text-wood-dark"
                                : "bg-stone border-taupe/22 text-anthracite"
                            }`}
                          >
                            {item.kind === "specialty" ? (
                              <Stethoscope className="w-4 h-4" strokeWidth={1.5} />
                            ) : item.kind === "package" ? (
                              <Sparkles className="w-4 h-4" strokeWidth={1.5} />
                            ) : item.kind === "floor" ? (
                              <Building2 className="w-4 h-4" strokeWidth={1.5} />
                            ) : (
                              <UserRound className="w-4 h-4" strokeWidth={1.5} />
                            )}
                          </span>
                        )}

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="heading-sans text-sm font-semibold text-anthracite truncate">
                              {lang === "ar" ? item.titleAr : item.titleFr}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${
                                item.kind === "doctor"
                                  ? "bg-stone text-taupe-dark"
                                  : item.kind === "specialty"
                                  ? "bg-mineral-soft text-mineral"
                                  : "bg-wood/12 text-wood-dark"
                              }`}
                            >
                              {kindLabel(item.kind)}
                            </span>
                          </div>
                          <p className="text-xs text-ink-muted truncate mt-0.5">
                            {lang === "ar" ? item.subtitleAr : item.subtitleFr}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-mineral shrink-0">
                        {item.specialtyId ? (
                          <>
                            <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span className="hidden sm:inline">
                              {lang === "ar" ? "موعد" : "Réserver"}
                            </span>
                          </>
                        ) : (
                          <ArrowUpRight
                            className="w-4 h-4 rtl:-scale-x-100"
                            strokeWidth={1.5}
                          />
                        )}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="py-10 px-4 text-center space-y-3">
                  <p className="text-sm text-ink-muted">
                    {lang === "ar"
                      ? `لم نجد نتيجة مطابقة لـ «${query}» في الدليل المباشر.`
                      : `Aucun résultat direct pour « ${query} » dans l'annuaire.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAi("chat");
                    }}
                    className="btn-lbf-dark inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-champagne" strokeWidth={1.5} />
                    <span>
                      {lang === "ar"
                        ? "اسأل مساعد LBF الذكي"
                        : "Demander à LBF Care"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Subtle Linear Footer Hints */}
            <div className="px-4 py-2.5 bg-white border-t border-taupe/16 flex items-center justify-between text-[11px] text-taupe-dark">
              <div className="hidden sm:flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="w-3 h-3" strokeWidth={1.5} />
                  {lang === "ar" ? "للاختيار" : "Sélectionner"}
                </span>
                <span>ESC {lang === "ar" ? "للإغلاق" : "Fermer"}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAi("chat");
                }}
                className="inline-flex items-center gap-1.5 font-medium text-mineral hover:text-anthracite transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                <span>
                  {lang === "ar"
                    ? "تفضّل التحدث مع مساعد LBF الذكي؟"
                    : "Poser une question libre à LBF Care"}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
