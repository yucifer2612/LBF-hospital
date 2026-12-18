"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface LuxuryCarouselRailProps<T> {
  items: T[];
  getKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number, isActive: boolean) => React.ReactNode;
  /** Desktop grid classes applied from desktopBreakpoint upward */
  desktopGridClass: string;
  /** Breakpoint where carousel switches to static multi-column desktop grid */
  desktopBreakpoint?: "sm" | "md" | "lg";
  /** Width class of each card on mobile (leaves ~16-22% peek of next card) */
  cardWidthClass?: string;
  /** Optional per-card extra class (e.g. md:col-span-2 for featured mosaic card) */
  getCardDesktopClass?: (item: T, index: number) => string;
  /** Auto-glide interval in ms (defaults to 5800ms for calm luxury pacing) */
  autoPlayMs?: number;
  /** Light or dark surface theme for progress pills & Play/Pause control */
  tone?: "light" | "dark";
  /** Reset index when this key changes (e.g. active filter tab) */
  resetKey?: string;
  /** Accessible region label */
  ariaLabel?: string;
  /** Optional extra wrapper class */
  className?: string;
}

const BP_CLASSES = {
  sm: {
    track:
      "flex sm:grid overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 sm:pb-0 no-scrollbar",
    cardReset: "sm:w-auto sm:max-w-none sm:scale-100 sm:opacity-100",
    controlsOnlyMobile: "sm:hidden",
    minWidthPx: 640,
  },
  md: {
    track:
      "flex md:grid overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none -mx-4 px-4 md:mx-0 md:px-0 pb-2 md:pb-0 no-scrollbar",
    cardReset: "md:w-auto md:max-w-none md:scale-100 md:opacity-100",
    controlsOnlyMobile: "md:hidden",
    minWidthPx: 768,
  },
  lg: {
    track:
      "flex lg:grid overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none -mx-4 px-4 lg:mx-0 lg:px-0 pb-2 lg:pb-0 no-scrollbar",
    cardReset: "lg:w-auto lg:max-w-none lg:scale-100 lg:opacity-100",
    controlsOnlyMobile: "lg:hidden",
    minWidthPx: 1024,
  },
} as const;

export function LuxuryCarouselRail<T>({
  items,
  getKey,
  renderItem,
  desktopGridClass,
  desktopBreakpoint = "sm",
  cardWidthClass = "w-[80vw] max-w-[330px]",
  getCardDesktopClass,
  autoPlayMs = 5800,
  tone = "light",
  resetKey,
  ariaLabel,
  className = "",
}: LuxuryCarouselRailProps<T>) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const bp = BP_CLASSES[desktopBreakpoint];

  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobileRail, setIsMobileRail] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [touchInteracting, setTouchInteracting] = useState(false);
  const [cycleTick, setCycleTick] = useState(0);

  // Detect mobile viewport & reduced-motion preference
  useEffect(() => {
    const updateMedia = () => {
      setIsMobileRail(window.innerWidth < bp.minWidthPx);
      setReducedMotion(
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
      );
    };
    updateMedia();
    window.addEventListener("resize", updateMedia, { passive: true });
    return () => window.removeEventListener("resize", updateMedia);
  }, [bp.minWidthPx]);

  // Pause auto-glide completely when offscreen (battery & UX best practice)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Reset cleanly when parent filter/tab changes
  useEffect(() => {
    setActiveIndex(0);
    setCycleTick((c) => c + 1);
    const container = containerRef.current;
    if (container && isMobileRail) {
      container.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [resetKey, items.length, isMobileRail]);

  // Smoothly scroll to a specific card centered in viewport (works identically in LTR & RTL!)
  const scrollToIndex = useCallback(
    (idx: number, smooth = true) => {
      const container = containerRef.current;
      const card = cardRefs.current[idx];
      if (!container || !card) return;
      const cRect = container.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const delta =
        cardRect.left - cRect.left - (cRect.width - cardRect.width) / 2;
      container.scrollBy({
        left: delta,
        behavior: smooth ? "smooth" : "auto",
      });
      setActiveIndex(idx);
      setCycleTick((c) => c + 1);
    },
    []
  );

  // Track which card is currently centered as user swipes or auto-glides
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isMobileRail) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const cRect = container.getBoundingClientRect();
        const centerX = cRect.left + cRect.width / 2;
        let closestIdx = 0;
        let closestDist = Infinity;
        for (let i = 0; i < items.length; i++) {
          const card = cardRefs.current[i];
          if (!card) continue;
          const r = card.getBoundingClientRect();
          const dist = Math.abs(r.left + r.width / 2 - centerX);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = i;
          }
        }
        setActiveIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
      });
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("scroll", onScroll);
    };
  }, [items.length, isMobileRail]);

  const isAutoPlaying =
    isMobileRail &&
    items.length > 1 &&
    isVisible &&
    !userPaused &&
    !touchInteracting &&
    !reducedMotion;

  // Calm Apple-style Auto-Glide timer
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setTimeout(() => {
      const next = (activeIndex + 1) % items.length;
      scrollToIndex(next, true);
    }, autoPlayMs);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, activeIndex, items.length, autoPlayMs, scrollToIndex, cycleTick]);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Intentional horizontal swipe handoff: vertical page scrolling never kills auto-glide!
  const handleUserTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
    setTouchInteracting(true);
  };
  const handleUserTouchMove = (e: React.TouchEvent) => {
    const t = e.touches[0];
    const start = touchStartRef.current;
    if (!t || !start) return;
    const dx = Math.abs(t.clientX - start.x);
    const dy = Math.abs(t.clientY - start.y);
    if (dx > 12 && dx > dy) {
      setUserPaused(true);
    }
  };
  const handleUserTouchEnd = () => {
    touchStartRef.current = null;
    setTouchInteracting(false);
  };

  const isDark = tone === "dark";
  const countStr = `${String(activeIndex + 1).padStart(2, "0")} / ${String(
    items.length
  ).padStart(2, "0")}`;

  return (
    <div className={className} role="region" aria-label={ariaLabel}>
      <div
        ref={containerRef}
        onTouchStart={handleUserTouchStart}
        onTouchMove={handleUserTouchMove}
        onTouchEnd={handleUserTouchEnd}
        onTouchCancel={handleUserTouchEnd}
        className={`${bp.track} ${desktopGridClass} items-stretch`}
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          const desktopExtra = getCardDesktopClass?.(item, idx) || "";
          return (
            <div
              key={getKey(item, idx)}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={`${cardWidthClass} shrink-0 snap-center flex flex-col transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? "scale-100 opacity-100" : "scale-[0.94] opacity-75"
              } ${bp.cardReset} ${desktopExtra}`}
            >
              {renderItem(item, idx, isActive)}
            </div>
          );
        })}
      </div>

      {/* Apple-Style Bottom Segmented Progress Capsule Bar + Play/Pause Control (Mobile Rail Only) */}
      {items.length > 1 && (
        <div
          className={`${bp.controlsOnlyMobile} mt-4 flex items-center justify-center gap-3`}
        >
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur-md ${
              isDark
                ? "bg-white/[0.08] border-white/14"
                : "bg-white/90 border-taupe/22 shadow-[0_4px_16px_rgba(27,31,38,0.05)]"
            }`}
          >
            {/* Segmented Progress Pills */}
            <div
              className="flex items-center gap-1"
              role="tablist"
              aria-label={isAr ? "شرائح العرض" : "Navigation du carrousel"}
            >
              {items.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={getKey(item, idx)}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${idx + 1} / ${items.length}`}
                    onClick={() => {
                      setUserPaused(true);
                      scrollToIndex(idx, true);
                    }}
                    className="py-1.5 px-0.5 flex items-center cursor-pointer"
                  >
                    <span
                      className={`relative block h-[5px] rounded-full overflow-hidden transition-all duration-300 ${
                        active
                          ? `w-7 ${isDark ? "bg-white/22" : "bg-taupe/25"}`
                          : `w-1.5 ${
                              isDark
                                ? "bg-white/30 hover:bg-white/50"
                                : "bg-taupe/40 hover:bg-taupe/70"
                            }`
                      }`}
                    >
                      {active && (
                        <span
                          key={`${activeIndex}-${cycleTick}-${isAutoPlaying}`}
                          className={`absolute inset-y-0 start-0 rounded-full ${
                            isDark ? "bg-champagne" : "bg-mineral"
                          } ${isAutoPlaying ? "lbf-pill-fill" : "w-full"}`}
                          style={
                            isAutoPlaying
                              ? ({
                                  "--pill-duration": `${autoPlayMs}ms`,
                                } as React.CSSProperties)
                              : undefined
                          }
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <span
              aria-hidden="true"
              className={`w-[1px] h-3.5 mx-0.5 ${
                isDark ? "bg-white/15" : "bg-taupe/22"
              }`}
            />

            {/* Calm Play / Pause Button */}
            <button
              type="button"
              onClick={() => {
                setUserPaused((p) => !p);
                setCycleTick((c) => c + 1);
              }}
              aria-label={
                userPaused
                  ? isAr
                    ? "تشغيل التمرير التلقائي الهادئ"
                    : "Reprendre le défilement doux"
                  : isAr
                  ? "إيقاف التمرير التلقائي"
                  : "Mettre en pause le défilement"
              }
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isDark
                  ? "text-ivory/85 hover:bg-white/14"
                  : "text-anthracite hover:bg-ivory"
              }`}
            >
              {userPaused ? (
                <Play className="w-3 h-3 fill-current ms-0.5" />
              ) : (
                <Pause className="w-3 h-3 fill-current" />
              )}
            </button>

            <span
              dir="ltr"
              className={`text-[10.5px] font-mono font-medium tabular-nums pe-0.5 ${
                isDark ? "text-champagne/85" : "text-taupe-dark"
              }`}
            >
              {countStr}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
