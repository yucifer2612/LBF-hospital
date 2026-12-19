"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="lbf-scroll-progress no-print fixed top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-wood via-champagne to-wood origin-left rtl:origin-right z-50 pointer-events-none transition-opacity duration-150"
    />
  );
}
