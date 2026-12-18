"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Geometric SVG approximation of the official LBF Private Hospital monogram.
 */
export function LbfMonogramSvg({
  className = "w-9 h-9",
  color = "currentColor",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 10C8 8.9 8.9 8 10 8H24C25.1 8 26 8.9 26 10V36H45C46.1 36 47 36.9 47 38V50C47 51.1 46.1 52 45 52H10C8.9 52 8 51.1 8 50V10Z"
        fill={color}
      />
      <path
        d="M8 60C8 58.9 8.9 58 10 58H24C25.1 58 26 58.9 26 60V74H31V60C31 58.9 31.9 58 33 58H45C46.1 58 47 58.9 47 60V74H58C59.1 74 60 74.9 60 76V90C60 91.1 59.1 92 58 92H10C8.9 92 8 91.1 8 90V60Z"
        fill={color}
      />
      <path
        d="M33 10C33 8.9 33.9 8 35 8H68C81.5 8 91 16.5 91 29C91 36.8 87.2 43.2 81 46.6C88.5 50.4 93 57.6 93 66.8C93 81.2 82.2 92 67.5 92H68C66.9 92 66 91.1 66 90V76C66 74.9 66.9 74 68 74H68.5C73.8 74 77.5 70.6 77.5 65.5C77.5 60.4 73.8 57 68.5 57H54C52.9 57 52 56.1 52 55V38C52 36.9 52.9 36 54 36H67C71.8 36 75 33.2 75 29C75 24.8 71.8 22 67 22H35C33.9 22 33 21.1 33 20V10Z"
        fill={color}
      />
    </svg>
  );
}

interface LbfLogoProps {
  variant?: "navbar" | "full";
  tone?: "dark" | "light";
  className?: string;
}

export function LbfLogo({
  variant = "navbar",
  tone = "dark",
  className = "",
}: LbfLogoProps) {
  const { lang } = useLanguage();
  const [imgError, setImgError] = useState(false);

  if (variant === "full") {
    const src =
      tone === "light" ? "/images/logo-lbf-light.png" : "/images/logo-lbf.png";
    if (!imgError) {
      return (
        <img
          src={src}
          alt="LBF Private Hospital — المؤسسة الاستشفائية الخاصة"
          className={`object-contain select-none ${className || "h-24 w-auto"}`}
          onError={() => setImgError(true)}
        />
      );
    }
    return (
      <div className={`inline-flex flex-col items-start gap-2 ${className}`}>
        <LbfMonogramSvg
          className="w-14 h-14"
          color={tone === "light" ? "#F8F7F4" : "#8F8676"}
        />
        <span
          className={`text-xs tracking-[0.22em] font-semibold uppercase ${
            tone === "light" ? "text-ivory/90" : "text-taupe-dark"
          }`}
        >
          PRIVATE HOSPITAL
        </span>
      </div>
    );
  }

  // Bespoke Swiss architectural monogram + refined wordmark lockup
  const isLight = tone === "light";

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none group ${className}`}>
      <div
        className={`relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl transition-all duration-300 shrink-0 ${
          isLight
            ? "bg-white/[0.08] border border-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] group-hover:border-wood/60"
            : "bg-gradient-to-b from-white to-stone/50 border border-taupe/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(27,31,38,0.06)] group-hover:border-wood/50"
        }`}
      >
        <LbfMonogramSvg
          className="w-5 h-5 sm:w-[22px] sm:h-[22px] transition-transform duration-300 group-hover:scale-[1.04]"
          color={isLight ? "#F8F7F4" : "#8F8676"}
        />
      </div>

      <div className="flex flex-col leading-none min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            className={`heading-sans text-[13.5px] sm:text-[14.5px] font-semibold tracking-[-0.01em] transition-colors truncate ${
              isLight ? "text-ivory" : "text-anthracite"
            }`}
          >
            <span className="sm:hidden">
              {lang === "ar" ? "مستشفى LBF" : "LBF Hospital"}
            </span>
            <span className="hidden sm:inline">
              {lang === "ar" ? "المؤسسة الاستشفائية LBF" : "LBF Private Hospital"}
            </span>
          </span>
        </div>
        <span
          className={`mt-0.5 sm:mt-1 transition-colors truncate ${
            lang === "ar"
              ? "text-[10px] sm:text-[10.5px] font-medium"
              : "editorial-serif italic text-[11.5px] sm:text-[13px] tracking-[0.02em]"
          } ${isLight ? "text-champagne/88" : "text-taupe-dark"}`}
        >
          <span className="sm:hidden">
            {lang === "ar" ? "تيبازة • 24/24" : "Le Beau Fraisier"}
          </span>
          <span className="hidden sm:inline">
            {lang === "ar" ? "لو بو فريزيي • تيبازة" : "Le Beau Fraisier • Tipaza"}
          </span>
        </span>
      </div>
    </div>
  );
}
