"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";

/**
 * Apple / Aman / Swiss Editorial signature easing curve:
 * Deliberate architectural inertia — glides seamlessly to rest with zero bounce.
 */
export const APPLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Reference-counted cross-browser scroll lock (Desktop + iOS Safari + Android Chrome / Custom Tabs).
 * Locks BOTH <html> and <body> (pinning body at exact scrollY) so touch swipes inside modals/sheets
 * can NEVER bleed through to the underlying page, even with `html { overflow-x: clip }`.
 * Restores exact scroll position instantaneously without triggering `scroll-behavior: smooth`.
 */
let activeScrollLocks = 0;
let lockedScrollY = 0;
let pendingScrollTarget: string | null = null;

interface SavedScrollStyles {
  htmlOverflow: string;
  htmlOverscroll: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyOverflow: string;
  bodyOverscroll: string;
  bodyPaddingRight: string;
}

let savedStyles: SavedScrollStyles | null = null;

export function isScrollLocked(): boolean {
  return activeScrollLocks > 0;
}

function executeSmoothScroll(targetSelector: string) {
  if (typeof document === "undefined") return;
  const el = targetSelector.startsWith("#")
    ? document.getElementById(targetSelector.slice(1))
    : document.querySelector(targetSelector);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export function scrollToAfterUnlock(targetSelector: string) {
  if (typeof window === "undefined") return;
  if (activeScrollLocks === 0) {
    executeSmoothScroll(targetSelector);
    return;
  }
  pendingScrollTarget = targetSelector;
}

export function acquireScrollLock() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  activeScrollLocks += 1;
  if (activeScrollLocks > 1) return;

  const html = document.documentElement;
  const body = document.body;

  lockedScrollY = window.scrollY || window.pageYOffset || html.scrollTop || 0;
  const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);

  savedStyles = {
    htmlOverflow: html.style.overflow,
    htmlOverscroll: html.style.overscrollBehavior,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyLeft: body.style.left,
    bodyRight: body.style.right,
    bodyWidth: body.style.width,
    bodyOverflow: body.style.overflow,
    bodyOverscroll: body.style.overscrollBehavior,
    bodyPaddingRight: body.style.paddingRight,
  };

  html.dataset.scrollLocked = "1";
  html.style.overflow = "hidden";
  html.style.overscrollBehavior = "none";

  body.style.position = "fixed";
  body.style.top = `-${lockedScrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";
  body.style.overscrollBehavior = "none";
  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${scrollbarWidth}px`;
  }
}

export function releaseScrollLock() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (activeScrollLocks === 0) return;
  activeScrollLocks -= 1;
  if (activeScrollLocks > 0) return;

  const html = document.documentElement;
  const body = document.body;
  const restoreY = lockedScrollY;
  const prevScrollBehavior = html.style.scrollBehavior;

  // Bypass CSS `html { scroll-behavior: smooth }` during exact scroll restoration
  html.style.scrollBehavior = "auto";
  delete html.dataset.scrollLocked;

  if (savedStyles) {
    html.style.overflow = savedStyles.htmlOverflow;
    html.style.overscrollBehavior = savedStyles.htmlOverscroll;
    body.style.position = savedStyles.bodyPosition;
    body.style.top = savedStyles.bodyTop;
    body.style.left = savedStyles.bodyLeft;
    body.style.right = savedStyles.bodyRight;
    body.style.width = savedStyles.bodyWidth;
    body.style.overflow = savedStyles.bodyOverflow;
    body.style.overscrollBehavior = savedStyles.bodyOverscroll;
    body.style.paddingRight = savedStyles.bodyPaddingRight;
    savedStyles = null;
  } else {
    html.style.overflow = "";
    html.style.overscrollBehavior = "";
    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.style.width = "";
    body.style.overflow = "";
    body.style.overscrollBehavior = "";
    body.style.paddingRight = "";
  }

  window.scrollTo(0, restoreY);

  window.requestAnimationFrame(() => {
    html.style.scrollBehavior = prevScrollBehavior;
    if (pendingScrollTarget) {
      const target = pendingScrollTarget;
      pendingScrollTarget = null;
      executeSmoothScroll(target);
    }
  });
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 22,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.78, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Architectural structural hairline that silently draws across on scroll
 * (RTL-aware, inspired by LBF's luminous vertical & horizontal reception geometry).
 */
export function ArchitecturalRule({
  className = "",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      initial={reduced ? { scaleX: 1 } : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.95, ease: APPLE_EASE }}
      className={`h-px w-full origin-left rtl:origin-right ${
        tone === "dark"
          ? "bg-gradient-to-r from-champagne/35 via-white/15 to-transparent rtl:bg-gradient-to-l"
          : "bg-gradient-to-r from-taupe/40 via-taupe/20 to-transparent rtl:bg-gradient-to-l"
      } ${className}`}
    />
  );
}

/**
 * Rhythmic staggered container for Bento grids, partner strips, doctor cards, and step flows.
 */
export function StaggerGroup({
  children,
  className = "",
  stagger = 0.07,
  delayChildren = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduced ? 0 : stagger,
            delayChildren: reduced ? 0 : delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
  y = 20,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: reduced ? { opacity: 1, y: 0 } : { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.72, ease: APPLE_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Continuous scroll-linked spatial parallax + optical lens settle for architectural photography.
 */
export function ParallaxImageFrame({
  children,
  className = "",
  intensity = 22,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-intensity, intensity]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={reduced ? undefined : { y }}
        initial={reduced ? undefined : { scale: 1.07 }}
        whileInView={reduced ? undefined : { scale: 1.03 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.05, ease: APPLE_EASE }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function SegmentedTabPill({
  layoutId,
  className = "bg-anthracite",
}: {
  layoutId: string;
  className?: string;
}) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={{ type: "spring", stiffness: 420, damping: 36, mass: 0.8 }}
      className={`absolute inset-0 rounded-full -z-10 ${className}`}
      aria-hidden="true"
    />
  );
}
