"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  QrCode,
  Phone,
  CalendarClock,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HOSPITAL_INFO } from "@/data/hospitalData";
import { LbfLogo } from "@/components/LbfLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PatientPortalInteractiveCard } from "@/components/PatientPortalSection";

export function ResultatsClient() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const searchParams = useSearchParams();
  const scannedCode = (searchParams.get("code") || "").trim().toUpperCase();

  return (
    <div className="min-h-screen bg-anthracite text-ivory flex flex-col">
      {/* Compact Quiet Luxury Top Bar */}
      <header className="sticky top-0 z-30 bg-anthracite/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" aria-label="LBF Private Hospital">
            <LbfLogo variant="navbar" tone="light" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher tone="dark" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/8 hover:bg-white/14 border border-white/14 text-xs font-medium text-ivory transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span className="hidden sm:inline">
                {isAr ? "العودة للموقع" : "Retour au site"}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-champagne">
            {scannedCode ? (
              <QrCode className="w-3.5 h-3.5 text-wood" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-wood" />
            )}
            <span>
              {scannedCode
                ? isAr
                  ? `تم قراءة رمز QR: ${scannedCode}`
                  : `Code QR détecté : ${scannedCode}`
                : isAr
                ? "بوابة النتائج السرية — المخبر والأشعة (-1)"
                : "Portail Résultats Sécurisé — Labo & Scanner (-1)"}
            </span>
          </div>

          <h1 className="editorial-serif text-3xl sm:text-5xl text-ivory leading-[1.12]">
            {isAr
              ? "اطّلع على نتائج تحاليلك وصور السكانير"
              : "Vos résultats d'analyses & d'imagerie en toute confidentialité"}
          </h1>

          <p className="text-sm text-ivory/72 leading-relaxed">
            {scannedCode
              ? isAr
                ? "تم إدخال رمز ملفك تلقائياً من تذكرة QR. أدخل تاريخ ميلادك فقط لفتح التقرير وتحميل ملف PDF المؤمّن."
                : "Votre code dossier est pré-rempli depuis votre ticket QR. Saisissez simplement votre date de naissance pour télécharger votre compte-rendu PDF chiffré."
              : isAr
              ? "أدخل رمز الملف الموجود على وصل المخبر أو الأشعة مع تاريخ ميلادك للوصول الفوري والآمن إلى ملفك الطبي."
              : "Saisissez le code dossier remis au Niveau -1 ainsi que votre date de naissance pour consulter et télécharger votre PDF sécurisé."}
          </p>
        </div>

        <PatientPortalInteractiveCard
          idPrefix="standalone-results"
          initialCode={scannedCode}
        />

        {/* Subtle Helpful Cross-Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Link
            href="/suivi"
            className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white/6 hover:bg-white/10 border border-white/12 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-mineral/30 border border-mineral/40 text-champagne flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-ivory">
                  {isAr ? "تتبّع حالة موعدك" : "Suivi de Rendez-vous"}
                </p>
                <p className="text-[11px] text-ivory/65 truncate">
                  {isAr
                    ? "تحقق من تأكيد موعدك برقم RDV-LBF"
                    : "Vérifiez la confirmation avec votre référence RDV-LBF"}
                </p>
              </div>
            </div>
          </Link>

          <a
            href={HOSPITAL_INFO.phoneMobileHref}
            className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white/6 hover:bg-white/10 border border-white/12 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-wood/25 border border-wood/40 text-champagne flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-ivory">
                  {isAr ? "مساعدة الاستقبال 24/24" : "Assistance Accueil 24/7"}
                </p>
                <p className="text-[11px] text-ivory/65" dir="ltr">
                  {HOSPITAL_INFO.phoneMobileDisplay} •{" "}
                  {HOSPITAL_INFO.phoneLandlineDisplay}
                </p>
              </div>
            </div>
          </a>
        </div>
      </main>
    </div>
  );
}
