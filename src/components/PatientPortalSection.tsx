"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileCheck2,
  ShieldCheck,
  Lock,
  FlaskConical,
  ScanLine,
  Printer,
  Eye,
  X,
  LogOut,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { DEMO_PATIENT_ACCESS, HOSPITAL_INFO } from "@/data/hospitalData";
import { LbfLogo } from "./LbfLogo";
import { LbfBirthDatePicker } from "./LbfBirthDatePicker";
import {
  Reveal,
  ArchitecturalRule,
  acquireScrollLock,
  releaseScrollLock,
} from "./MotionPrimitives";

type ReportType = "lab" | "radiology";

function ReportPreviewModal({
  previewReport,
  onClose,
}: {
  previewReport: ReportType | null;
  onClose: () => void;
}) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!previewReport) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewReport, onClose]);

  return (
    <AnimatePresence>
      {previewReport && (
        <div
          className="fixed inset-0 h-[100dvh] z-[60] flex items-center justify-center p-4 sm:p-6 overflow-hidden overscroll-none"
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === "ar"
              ? "معاينة التقرير الطبي PDF"
              : "Aperçu du rapport médical PDF"
          }
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-anthracite/75 backdrop-blur-xs no-print touch-none overscroll-none"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-3xl bg-white text-anthracite rounded-2xl shadow-2xl border border-taupe/25 overflow-hidden overscroll-none max-h-[90dvh] flex flex-col"
          >
            {/* Modal Top Toolbar (Non-printed) */}
            <div className="no-print px-6 py-4 bg-stone/70 border-b border-taupe/20 flex items-center justify-between gap-3 shrink-0 touch-none">
              <span className="text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                {lang === "ar"
                  ? "معاينة التقرير الطبي — جاهز للطباعة أو PDF"
                  : "Aperçu Clinique PDF — Prêt à imprimer"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs font-medium cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                  <span>
                    {lang === "ar"
                      ? "طباعة / حفظ PDF"
                      : "Imprimer / Enregistrer PDF"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white border border-taupe/25 flex items-center justify-center text-anthracite hover:bg-ivory cursor-pointer"
                  aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Printable Clinical Document */}
            <div
              id="lbf-printable-report"
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-6 sm:p-10 space-y-7 bg-white"
            >
              {/* Hospital Letterhead */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b-2 border-anthracite/15">
                <LbfLogo variant="navbar" tone="dark" />
                <div className="text-xs text-ink-muted sm:text-end space-y-0.5">
                  <p className="font-semibold text-anthracite">
                    {t(HOSPITAL_INFO.location)}
                  </p>
                  <p>
                    {lang === "ar" ? "الهاتف :" : "Tél :"}{" "}
                    <span dir="ltr">
                      {HOSPITAL_INFO.phoneMobileDisplay} /{" "}
                      {HOSPITAL_INFO.phoneLandlineDisplay}
                    </span>
                  </p>
                  <p dir="ltr">{HOSPITAL_INFO.email}</p>
                </div>
              </div>

              {/* Patient Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-ivory/75 border border-taupe/20 text-xs">
                <div>
                  <p className="text-taupe-dark">
                    {lang === "ar" ? "المريض" : "Patient"}
                  </p>
                  <p className="font-semibold text-anthracite mt-0.5">
                    {t(DEMO_PATIENT_ACCESS.patientName)}
                  </p>
                </div>
                <div>
                  <p className="text-taupe-dark">
                    {lang === "ar" ? "رقم الملف" : "Code Dossier"}
                  </p>
                  <p className="font-semibold text-anthracite mt-0.5" dir="ltr">
                    {DEMO_PATIENT_ACCESS.code}
                  </p>
                </div>
                <div>
                  <p className="text-taupe-dark">
                    {lang === "ar" ? "الطبيب الموجّه" : "Médecin Prescripteur"}
                  </p>
                  <p className="font-semibold text-anthracite mt-0.5">
                    {t(DEMO_PATIENT_ACCESS.prescribingDoctor)}
                  </p>
                </div>
              </div>

              {previewReport === "lab" ? (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-medium text-mineral uppercase tracking-wider">
                      {lang === "ar"
                        ? "مخبر التحاليل الطبية — الطابق (-1)"
                        : "Laboratoire d'Analyses Médicales — Niveau -1"}
                    </p>
                    <h4 className="heading-sans text-xl font-semibold text-anthracite mt-1">
                      {t(DEMO_PATIENT_ACCESS.labReport.title)}
                    </h4>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-taupe/20">
                    <table className="w-full text-xs sm:text-sm text-start">
                      <thead className="bg-stone/70 text-anthracite">
                        <tr>
                          <th className="py-3 px-4 text-start font-semibold">
                            {lang === "ar" ? "التحليل" : "Paramètre"}
                          </th>
                          <th className="py-3 px-4 text-start font-semibold">
                            {lang === "ar" ? "النتيجة" : "Résultat"}
                          </th>
                          <th className="py-3 px-4 text-start font-semibold">
                            {lang === "ar" ? "الوحدة" : "Unité"}
                          </th>
                          <th className="py-3 px-4 text-start font-semibold">
                            {lang === "ar" ? "القيم المرجعية" : "Valeurs usuelles"}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-taupe/15">
                        {DEMO_PATIENT_ACCESS.labReport.rows.map((row, i) => (
                          <tr key={i} className="bg-white">
                            <td className="py-3 px-4 font-medium text-anthracite">
                              {t(row.parameter)}
                            </td>
                            <td
                              className="py-3 px-4 font-semibold text-mineral"
                              dir="ltr"
                            >
                              {row.value}
                            </td>
                            <td className="py-3 px-4 text-ink-muted" dir="ltr">
                              {row.unit}
                            </td>
                            <td className="py-3 px-4 text-ink-muted" dir="ltr">
                              {row.reference}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-4 rounded-xl bg-mineral-soft/85 border border-mineral/25 text-xs sm:text-sm text-mineral-dark">
                    <strong className="font-semibold">
                      {lang === "ar"
                        ? "الخلاصة المخبرية : "
                        : "Conclusion biologique : "}
                    </strong>
                    {t(DEMO_PATIENT_ACCESS.labReport.conclusion)}
                  </div>

                  <div className="pt-4 border-t border-taupe/20 flex flex-wrap justify-between gap-2 text-xs text-ink-muted">
                    <span>{t(DEMO_PATIENT_ACCESS.labReport.validatedBy)}</span>
                    <span>{t(DEMO_PATIENT_ACCESS.labReport.date)}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-medium text-mineral uppercase tracking-wider">
                      {lang === "ar"
                        ? "قسم الأشعة والتصوير الطبي — الطابق (-1)"
                        : "Service de Radiologie & Imagerie — Niveau -1"}
                    </p>
                    <h4 className="heading-sans text-xl font-semibold text-anthracite mt-1">
                      {t(DEMO_PATIENT_ACCESS.radiologyReport.title)}
                    </h4>
                  </div>

                  <div className="space-y-2">
                    <h5 className="text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                      {lang === "ar" ? "تقنية الفحص" : "Technique"}
                    </h5>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {t(DEMO_PATIENT_ACCESS.radiologyReport.technique)}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h5 className="text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                      {lang === "ar" ? "نتائج الفحص" : "Résultats"}
                    </h5>
                    <ul className="space-y-2">
                      {DEMO_PATIENT_ACCESS.radiologyReport.findings.map(
                        (item, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm text-anthracite"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-wood mt-2 shrink-0" />
                            <span>{t(item)}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-ivory border border-taupe/25 text-sm text-anthracite">
                    <strong className="font-semibold">
                      {lang === "ar" ? "الخلاصة : " : "Conclusion : "}
                    </strong>
                    {t(DEMO_PATIENT_ACCESS.radiologyReport.conclusion)}
                  </div>

                  <div className="pt-4 border-t border-taupe/20 flex flex-wrap justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      {t(DEMO_PATIENT_ACCESS.radiologyReport.validatedBy)}
                    </span>
                    <span>{t(DEMO_PATIENT_ACCESS.radiologyReport.date)}</span>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-taupe-dark text-center pt-2 border-t border-taupe/15">
                {lang === "ar"
                  ? "وثيقة تجريبية توضيحية لفضاء المريض الرقمي — المؤسسة الاستشفائية الخاصة LBF تيبازة."
                  : "Document de démonstration de l'Espace Patient LBF Private Hospital — Tipaza, Algérie."}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function PatientPortalInteractiveCard({
  idPrefix,
  autoDemoUnlock = false,
  initialCode = "",
}: {
  idPrefix: string;
  autoDemoUnlock?: boolean;
  initialCode?: string;
}) {
  const { lang, t } = useLanguage();
  const [patientCode, setPatientCode] = useState(initialCode);
  const [birthDate, setBirthDate] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<ReportType | null>(null);

  useEffect(() => {
    if (initialCode && !patientCode) {
      setPatientCode(initialCode.toUpperCase());
    }
  }, [initialCode, patientCode]);

  useEffect(() => {
    if (autoDemoUnlock) {
      setPatientCode(DEMO_PATIENT_ACCESS.code);
      setBirthDate(DEMO_PATIENT_ACCESS.birthDate);
      setErrorMsg(null);
      setUnlocked(true);
    }
  }, [autoDemoUnlock]);

  const handleFillDemo = () => {
    setPatientCode(DEMO_PATIENT_ACCESS.code);
    setBirthDate(DEMO_PATIENT_ACCESS.birthDate);
    setErrorMsg(null);
  };

  const [publishedLiveReport, setPublishedLiveReport] = useState<{
    id: string;
    accessCode: string;
    patientName: string;
    category: "lab" | "radiology";
    examTitleFr: string;
    examTitleAr: string;
    equipment: string;
    validatedBy: string;
    summaryFr: string;
    summaryAr: string;
    fileKey?: string;
    fileName?: string;
  } | null>(null);

  const [patientAppointments, setPatientAppointments] = useState<
    {
      reference: string;
      specialtyFr: string;
      specialtyAr: string;
      doctorName?: string;
      preferredDay: string;
      status: string;
    }[]
  >([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = patientCode.trim().toUpperCase();

    try {
      const res = await fetch("/api/portal/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleaned, birthDate: birthDate.trim() }),
      });

      if (res.status === 429) {
        setErrorMsg(
          lang === "ar"
            ? "تم تجاوز عدد المحاولات المسموح به. يرجى المحاولة مجدداً بعد 15 دقيقة لحماية سرية ملفك."
            : "Trop de tentatives. Par sécurité médicale, veuillez patienter 15 minutes avant de réessayer."
        );
        return;
      }

      if (res.ok) {
        const data = (await res.json()) as {
          found?: boolean;
          report?: {
            id: string;
            accessCode: string;
            patientName: string;
            category: "lab" | "radiology";
            examTitleFr: string;
            examTitleAr: string;
            equipment: string;
            validatedBy: string;
            summaryFr: string;
            summaryAr: string;
            fileKey?: string;
            fileName?: string;
          };
          appointments?: {
            reference: string;
            specialtyFr: string;
            specialtyAr: string;
            doctorName?: string;
            preferredDay: string;
            status: string;
          }[];
        };
        if (data.found && data.report) {
          setPublishedLiveReport(
            cleaned === DEMO_PATIENT_ACCESS.code && !data.report.fileKey
              ? null
              : data.report
          );
          setPatientAppointments(data.appointments || []);
          setErrorMsg(null);
          setUnlocked(true);
          return;
        }
      }
    } catch {
      // Fall through to demo check / error
    }

    if (cleaned === DEMO_PATIENT_ACCESS.code && birthDate.trim().length >= 8) {
      setPublishedLiveReport(null);
      setPatientAppointments([]);
      setErrorMsg(null);
      setUnlocked(true);
      return;
    }

    setErrorMsg(
      lang === "ar"
        ? `رمز الملف غير متطابق. استخدم الرمز التجريبي ${DEMO_PATIENT_ACCESS.code} أو رمز تقرير منشور من لوحة المستشفى.`
        : `Identifiants non reconnus. Utilisez le code démo ${DEMO_PATIENT_ACCESS.code} ou un code rapport publié depuis le plateau.`
    );
  };

  return (
    <>
      <div className="rounded-2xl bg-ivory text-anthracite border border-taupe/20 shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
        {!unlocked ? (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-taupe/20">
              <div>
                <h3 className="heading-sans text-lg font-semibold text-anthracite">
                  {lang === "ar"
                    ? "تسجيل الدخول إلى نتائجك"
                    : "Consulter mon dossier résultats"}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  {lang === "ar"
                    ? "أدخل رمز الملف المسجّل على وصل التحاليل أو الأشعة."
                    : "Saisissez le code dossier figurant sur votre reçu laboratoire ou radiologie."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleFillDemo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-wood/12 hover:bg-wood/20 border border-wood/30 text-wood-dark text-xs font-medium transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>
                  {lang === "ar"
                    ? `رمز تجريبي : ${DEMO_PATIENT_ACCESS.code}`
                    : `Code démo : ${DEMO_PATIENT_ACCESS.code}`}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor={`${idPrefix}-code`}
                  className="block text-xs font-medium text-anthracite"
                >
                  {lang === "ar" ? "رمز الملف الطبي" : "Code Dossier Patient"}
                </label>
                <input
                  id={`${idPrefix}-code`}
                  type="text"
                  dir="ltr"
                  value={patientCode}
                  onChange={(e) => setPatientCode(e.target.value)}
                  placeholder="LBF-2026-842"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white border border-taupe/28 text-sm text-anthracite placeholder:text-taupe/70 focus:border-mineral focus:ring-2 focus:ring-mineral/15 outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`${idPrefix}-birthdate`}
                  className="block text-xs font-medium text-anthracite"
                >
                  {lang === "ar" ? "تاريخ الميلاد" : "Date de naissance"}
                </label>
                <LbfBirthDatePicker
                  id={`${idPrefix}-birthdate`}
                  value={birthDate}
                  onChange={setBirthDate}
                  lang={lang}
                />
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-ink-muted">
                {lang === "ar"
                  ? "للتجربة الفورية، اضغط على «رمز تجريبي» أعلاه ثم «الولوج إلى النتائج»."
                  : "Cliquez sur « Code démo » ci-dessus pour tester l'espace patient."}
              </p>
              <button
                type="submit"
                className="btn-lbf-dark inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-medium cursor-pointer shrink-0"
              >
                <Lock className="w-4 h-4 text-wood" strokeWidth={1.5} />
                <span>
                  {lang === "ar"
                    ? "الولوج إلى النتائج"
                    : "Déverrouiller mes résultats"}
                </span>
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-taupe/20">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-mineral-soft border border-mineral/25 text-mineral text-[11px] font-medium">
                    <CheckCircle2 className="w-3 h-3" strokeWidth={1.5} />
                    {lang === "ar" ? "جلسة آمنة" : "Session sécurisée"}
                  </span>
                  <span className="text-xs font-medium text-taupe-dark" dir="ltr">
                    {publishedLiveReport
                      ? publishedLiveReport.accessCode
                      : DEMO_PATIENT_ACCESS.code}
                  </span>
                </div>
                <h3 className="heading-sans text-lg font-semibold text-anthracite mt-1">
                  {publishedLiveReport
                    ? publishedLiveReport.patientName
                    : t(DEMO_PATIENT_ACCESS.patientName)}
                </h3>
                <p className="text-xs text-ink-muted">
                  {publishedLiveReport ? (
                    <span>
                      {publishedLiveReport.validatedBy} •{" "}
                      {publishedLiveReport.equipment}
                    </span>
                  ) : (
                    <>
                      {lang === "ar" ? "الطبيب الموجّه :" : "Prescripteur :"}{" "}
                      {t(DEMO_PATIENT_ACCESS.prescribingDoctor)} •{" "}
                      {t(DEMO_PATIENT_ACCESS.dossierDate)}
                    </>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  void fetch("/api/portal/lookup", { method: "DELETE" });
                  setUnlocked(false);
                  setPublishedLiveReport(null);
                  setPatientAppointments([]);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-taupe/25 hover:bg-stone text-xs font-medium text-anthracite transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{lang === "ar" ? "خروج" : "Fermer"}</span>
              </button>
            </div>

            {publishedLiveReport && (
              <div className="bg-white rounded-xl p-5 border border-mineral/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-mineral-tint text-mineral text-[11px] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {lang === "ar"
                        ? "تقرير معتمد ومنشور من المخبر/الأشعة"
                        : "Compte-rendu validé & publié en direct"}
                    </span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {publishedLiveReport.fileKey && (
                      <a
                        href={`/api/reports/${publishedLiveReport.id}/download?redirect=1`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-medium"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {lang === "ar"
                            ? "تحميل ملف PDF الأصلي (رابط 2 د)"
                            : "Télécharger PDF Original (lien 2 min)"}
                        </span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-anthracite text-ivory text-xs font-medium cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{lang === "ar" ? "طباعة" : "Imprimer"}</span>
                    </button>
                  </div>
                </div>
                <h4 className="heading-sans text-base font-semibold text-anthracite">
                  {lang === "ar"
                    ? publishedLiveReport.examTitleAr
                    : publishedLiveReport.examTitleFr}
                </h4>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {lang === "ar"
                    ? publishedLiveReport.summaryAr
                    : publishedLiveReport.summaryFr}
                </p>
              </div>
            )}

            {patientAppointments.length > 0 && (
              <div className="bg-white rounded-xl p-4 border border-taupe/20 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                  {lang === "ar" ? "مواعيدك المسجّلة" : "Vos Rendez-vous Associés"}
                </p>
                <div className="divide-y divide-taupe/12">
                  {patientAppointments.map((apt) => (
                    <div
                      key={apt.reference}
                      className="py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-anthracite">
                          {lang === "ar" ? apt.specialtyAr : apt.specialtyFr}
                        </span>
                        <span className="text-ink-muted">
                          {" "}
                          • {apt.preferredDay}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-mineral">
                        {apt.reference}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              {/* Lab Result Card */}
              <div className="bg-white rounded-xl p-5 border border-taupe/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-mineral-soft border border-mineral/20 flex items-center justify-center text-mineral shrink-0">
                    <FlaskConical className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-mineral-soft text-mineral border border-mineral/25 text-[11px] font-medium">
                        {t(DEMO_PATIENT_ACCESS.labReport.status)}
                      </span>
                      <span className="text-xs text-taupe-dark" dir="ltr">
                        {DEMO_PATIENT_ACCESS.labReport.id}
                      </span>
                    </div>
                    <h4 className="heading-sans text-[15px] font-semibold text-anthracite">
                      {t(DEMO_PATIENT_ACCESS.labReport.title)}
                    </h4>
                    <p className="text-xs text-ink-muted">
                      {t(DEMO_PATIENT_ACCESS.labReport.validatedBy)} •{" "}
                      {t(DEMO_PATIENT_ACCESS.labReport.date)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewReport("lab")}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs font-medium transition-colors shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                  <span>
                    {lang === "ar"
                      ? "معاينة وتحميل PDF"
                      : "Télécharger PDF (Aperçu)"}
                  </span>
                </button>
              </div>

              {/* Radiology Result Card */}
              <div className="bg-white rounded-xl p-5 border border-taupe/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-ivory border border-taupe/20 flex items-center justify-center text-wood-dark shrink-0">
                    <ScanLine className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-wood/12 text-wood-dark border border-wood/30 text-[11px] font-medium">
                        {t(DEMO_PATIENT_ACCESS.radiologyReport.status)}
                      </span>
                      <span className="text-xs text-taupe-dark" dir="ltr">
                        {DEMO_PATIENT_ACCESS.radiologyReport.id}
                      </span>
                    </div>
                    <h4 className="heading-sans text-[15px] font-semibold text-anthracite">
                      {t(DEMO_PATIENT_ACCESS.radiologyReport.title)}
                    </h4>
                    <p className="text-xs text-ink-muted">
                      {t(DEMO_PATIENT_ACCESS.radiologyReport.validatedBy)} •{" "}
                      {t(DEMO_PATIENT_ACCESS.radiologyReport.date)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewReport("radiology")}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-anthracite hover:bg-anthracite-soft text-ivory text-xs font-medium transition-colors shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                  <span>
                    {lang === "ar"
                      ? "معاينة وتحميل PDF"
                      : "Télécharger PDF (Aperçu)"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ReportPreviewModal
        previewReport={previewReport}
        onClose={() => setPreviewReport(null)}
      />
    </>
  );
}

export function PatientPortalSection() {
  const { lang } = useLanguage();

  return (
    <section
      id="espace-patient"
      className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-anthracite text-ivory relative overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-28"
        style={{
          backgroundImage:
            "radial-gradient(circle at 84% 20%, rgba(45, 76, 80, 0.42), transparent 48%), radial-gradient(circle at 16% 84%, rgba(156, 126, 99, 0.24), transparent 46%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <Reveal className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-champagne">
              <ShieldCheck className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
              <span>
                {lang === "ar"
                  ? "فضاء المريض الرقمي الآمن"
                  : "Espace Patient Sécurisé"}
              </span>
            </div>

            <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] text-ivory">
              {lang === "ar"
                ? "اطّلع على نتائج التحاليل والأشعة أينما كنت"
                : "Accéder à vos Résultats (Laboratoire & Radiologie)"}
            </h2>

            <p className="text-sm sm:text-base text-ivory/75 leading-relaxed">
              {lang === "ar"
                ? "تضع المؤسسة الاستشفائية الخاصة LBF بين أيديكم بوابة رقمية آمنة لتحميل تقارير مخبر التحاليل الطبية ونتائج السكانير والأشعة فور اعتمادها من طرف الأطباء المختصين."
                : "Consultez et téléchargez en toute confidentialité vos bilans biologiques et comptes-rendus d'imagerie Siemens (Scanner, Échographie, Radiologie) dès leur validation médicale."}
            </p>

            <ArchitecturalRule tone="dark" className="my-2" />
            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3 text-xs sm:text-sm text-ivory/80">
                <Lock className="w-4 h-4 text-wood shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  {lang === "ar"
                    ? "تشفير كامل وولوج شخصي عبر رمز الملف وتاريخ الميلاد."
                    : "Accès chiffré par code dossier unique remis à l'accueil (Niveau -1)."}
                </span>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-ivory/80">
                <FileCheck2 className="w-4 h-4 text-wood shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  {lang === "ar"
                    ? "ملفات PDF جاهزة للطباعة والمشاركة مع طبيبك المعالج."
                    : "Aperçu clinique structuré et export PDF prêt pour votre médecin traitant."}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href="/resultats"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-medium text-champagne transition-colors"
              >
                <span>
                  {lang === "ar"
                    ? "صفحة النتائج المستقلة (QR)"
                    : "Portail Résultats dédié (QR)"}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
              </Link>
              <Link
                href="/suivi"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/6 hover:bg-white/12 border border-white/12 text-xs font-medium text-ivory/85 transition-colors"
              >
                <span>
                  {lang === "ar"
                    ? "تتبّع حالة موعدك"
                    : "Suivre mon rendez-vous"}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <PatientPortalInteractiveCard idPrefix="portal-section" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function PatientPortalModal({
  open,
  onClose,
  autoDemoUnlock = false,
}: {
  open: boolean;
  onClose: () => void;
  autoDemoUnlock?: boolean;
}) {
  const { lang } = useLanguage();

  useEffect(() => {
    if (!open) return;
    acquireScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 h-[100dvh] z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden overscroll-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-anthracite/75 backdrop-blur-xs touch-none overscroll-none"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-2xl rounded-2xl shadow-2xl border border-white/15 bg-anthracite max-h-[90dvh] flex flex-col overflow-hidden overscroll-none"
          >
            <div className="px-6 py-4 rounded-t-2xl bg-anthracite text-ivory flex items-center justify-between gap-4 border-b border-white/10 shrink-0 touch-none">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-wood" strokeWidth={1.5} />
                <h2
                  id="portal-modal-title"
                  className="heading-sans text-sm sm:text-base font-semibold"
                >
                  {lang === "ar"
                    ? "فضاء المريض — نتائج التحاليل والأشعة"
                    : "Espace Patient — Résultats Laboratoire & Radiologie"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-ivory flex items-center justify-center cursor-pointer"
                aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-3 sm:p-4 rounded-b-2xl bg-anthracite">
              <PatientPortalInteractiveCard
                idPrefix="portal-modal"
                autoDemoUnlock={autoDemoUnlock}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
