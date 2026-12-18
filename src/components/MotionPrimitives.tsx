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
 * Reference-counted body scroll lock so nested modals (e.g., PatientPortalModal + ReportPreviewModal)
 * never prematurely unlock scrolling when an inner modal closes.
 */
let activeScrollLocks = 0;

export function acquireScrollLock() {
  if (typeof document === "undefined") return;
  activeScrollLocks += 1;
  document.body.style.overflow = "hidden";
}

export function releaseScrollLock() {
  if (typeof document === "undefined") return;
  activeScrollLocks = Math.max(0, activeScrollLocks - 1);
  if (activeScrollLocks === 0) {
    document.body.style.overflow = "";
  }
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
