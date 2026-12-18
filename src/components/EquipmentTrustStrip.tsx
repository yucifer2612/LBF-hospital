"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { StaggerGroup, StaggerItem } from "./MotionPrimitives";

const MEDICAL_PARTNERS = [
  {
    name: "SIEMENS Healthineers",
    detail: {
      fr: "Scanner SOMATOM go. · Radio · Mammo",
      ar: "سكانير SOMATOM · أشعة وماموغراف",
    },
  },
  {
    name: "ALVO Medical",
    detail: {
      fr: "Blocs Serenada · Vela · Maternité",
      ar: "قاعات عمليات Serenada وولادة",
    },
  },
  {
    name: "FUJIFILM",
    detail: {
      fr: "Endoscopie Digestive HD · CPRE",
      ar: "وحدة التنظير الهضمي HD",
    },
  },
  {
    name: "OLYMPUS",
    detail: {
      fr: "Microscopie ICSI IX73 · PMA",
      ar: "الحقن المجهري IX73 · PMA",
    },
  },
  {
    name: "HILLROM",
    detail: {
      fr: "Literie Médicalisée & Suites VIP",
      ar: "أسرّة طبية وأجنحة VIP",
    },
  },
  {
    name: "IVFTech Sterica",
    detail: {
      fr: "Salle Blanche Embryologie",
      ar: "مخبر أجنة معقّم",
    },
  },
] as const;

export function EquipmentTrustStrip() {
  const { lang, t } = useLanguage();

  return (
    <section
      aria-label={
        lang === "ar"
          ? "التجهيزات والمنصات الطبية العالمية المعتمدة"
          : "Plateformes technologiques médicales certifiées"
      }
      className="bg-white border-b border-taupe/16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-7">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3.5 sm:gap-5 lg:gap-8">
          <div className="shrink-0 lg:pe-6 lg:border-e border-taupe/18 flex items-center justify-between lg:block">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-mineral">
              {lang === "ar" ? "تجهيزات عالمية معتمدة" : "Plateau Certifié"}
            </p>
            <p className="text-[11px] sm:text-xs text-ink-muted lg:mt-0.5">
              {lang === "ar"
                ? "معايير أوروبية ويابانية"
                : "Standards cliniques internationaux"}
            </p>
          </div>

          {/* Mobile: Ultra-Calm Continuous Luxury Marquee Ribbon */}
          <div
            dir="ltr"
            className="sm:hidden overflow-hidden -mx-4 px-2 lbf-scroll-fade"
          >
            <div className="lbf-marquee-track gap-6">
              {[...MEDICAL_PARTNERS, ...MEDICAL_PARTNERS].map((partner, i) => (
                <div
                  key={`${partner.name}-${i}`}
                  className="shrink-0 flex items-center gap-6"
                >
                  <div className="flex flex-col">
                    <span className="heading-sans text-[12px] font-semibold tracking-[0.05em] text-anthracite/85 whitespace-nowrap">
                      {partner.name}
                    </span>
                    <span className="text-[10.5px] text-taupe-dark whitespace-nowrap">
                      {t(partner.detail)}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="w-1 h-1 rounded-full bg-wood/55 shrink-0"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Tablet / Desktop: Architectural 6-Column Partner Grid */}
          <StaggerGroup
            stagger={0.055}
            className="hidden sm:grid flex-1 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-4"
          >
            {MEDICAL_PARTNERS.map((partner) => (
              <StaggerItem
                key={partner.name}
                y={12}
                className="group flex flex-col justify-center"
              >
                <span
                  dir="ltr"
                  className="heading-sans text-[12.5px] sm:text-[13px] font-semibold tracking-[0.04em] text-anthracite/85 group-hover:text-mineral transition-colors truncate"
                >
                  {partner.name}
                </span>
                <span className="text-[11px] text-taupe-dark leading-snug mt-0.5 line-clamp-1">
                  {t(partner.detail)}
                </span>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
