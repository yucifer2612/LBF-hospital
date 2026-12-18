"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * Apple / Linear signature easing curve:
 * Instantaneous response with ultra-smooth deceleration and zero bounce.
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
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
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
