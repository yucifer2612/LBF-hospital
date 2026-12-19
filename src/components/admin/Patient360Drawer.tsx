"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Phone,
  Printer,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import type {
  DiagnosticReportRecord,
  HospitalAppointment,
  RoleDefinition,
  SoapClinicalNote,
} from "@/lib/adminTypes";
import { HOSPITAL_INFO } from "@/data/hospitalData";
import { acquireScrollLock, releaseScrollLock } from "@/components/MotionPrimitives";

interface Patient360DrawerProps {
  appointment: HospitalAppointment | null;
  diagnosticReports: DiagnosticReportRecord[];
  perms: RoleDefinition;
  lang: "fr" | "ar";
  busy: boolean;
  onClose: () => void;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ 0?: { transcript?: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openOfficialSoapPrint(
  appointment: HospitalAppointment,
  note: {
    motif: string;
    observations: string;
    plan: string;
    followUp: string;
    authorName?: string;
    createdAt?: string;
  },
  lang: "fr" | "ar"
) {
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const dateLabel = new Date(note.createdAt || Date.now()).toLocaleDateString(
    isAr ? "ar-DZ" : "fr-FR",
    { day: "2-digit", month: "long", year: "numeric" }
  );

  const html = `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>Compte-rendu LBF — ${escapeHtml(appointment.reference)}</title>
  <style>
    @page { size: A4; margin: 18mm; }
    body { font-family: "Segoe UI", system-ui, sans-serif; color: #1B1F26; background: #FFFFFF; margin: 0; padding: 24px; line-height: 1.55; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1B1F26; padding-bottom: 16px; margin-bottom: 20px; }
    .brand-title { font-size: 20px; font-weight: 700; letter-spacing: 0.04em; color: #1B1F26; margin: 0; }
    .brand-sub { font-size: 11px; color: #8F8676; text-transform: uppercase; letter-spacing: 0.14em; margin-top: 4px; }
    .meta { text-align: ${isAr ? "left" : "right"}; font-size: 11px; color: #525963; }
    .patient-box { background: #F8F7F4; border: 1px solid #DDD0C3; border-radius: 12px; padding: 14px 18px; margin-bottom: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px; }
    .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.12em; color: #8F8676; display: block; margin-bottom: 2px; }
    .soap-block { border: 1px solid #E5E0D8; border-radius: 10px; padding: 14px 16px; margin-bottom: 12px; }
    .soap-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #2D4C50; margin: 0 0 6px 0; }
    .soap-text { font-size: 13px; color: #1B1F26; margin: 0; white-space: pre-wrap; }
    .footer { margin-top: 32px; padding-top: 14px; border-top: 1px solid #DDD0C3; display: flex; justify-content: space-between; font-size: 11px; color: #6E6A63; }
    .sig { text-align: ${isAr ? "left" : "right"}; }
    .sig-line { margin-top: 34px; border-top: 1px solid #8F8676; width: 200px; padding-top: 6px; font-weight: 600; color: #1B1F26; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <p class="brand-title">LBF PRIVATE HOSPITAL — LE BEAU FRAISIER</p>
      <p class="brand-sub">${isAr ? "المؤسسة الاستشفائية الخاصة • تيبازة، الجزائر" : "Clinique Médico-Chirurgicale Privée • Tipaza, Algérie"}</p>
    </div>
    <div class="meta">
      <div><strong>${isAr ? "المرجع:" : "Réf :"}</strong> ${escapeHtml(appointment.reference)}</div>
      <div>${escapeHtml(dateLabel)}</div>
      <div>${escapeHtml(HOSPITAL_INFO.phoneMobileDisplay)} • ${escapeHtml(HOSPITAL_INFO.phoneLandlineDisplay)}</div>
    </div>
  </div>

  <div class="patient-box">
    <div><span class="label">${isAr ? "المريض" : "Patient"}</span><strong>${escapeHtml(appointment.patientName)}</strong></div>
    <div><span class="label">${isAr ? "الهاتف" : "Téléphone"}</span>${escapeHtml(appointment.patientPhone || "—")}</div>
    <div><span class="label">${isAr ? "التخصص" : "Spécialité"}</span>${escapeHtml(isAr ? appointment.specialtyAr : appointment.specialtyFr)}</div>
    <div><span class="label">${isAr ? "الطبيب المعالج" : "Médecin référent"}</span>${escapeHtml(note.authorName || appointment.doctorName || "Corps Médical LBF")}</div>
    <div><span class="label">${isAr ? "الحساسية" : "Allergies connues"}</span>${escapeHtml(appointment.allergies || (isAr ? "لا توجد حساسية مسجّلة" : "Aucune allergie déclarée"))}</div>
    <div><span class="label">${isAr ? "موافقة التخدير" : "Accord Pré-Anesthésie"}</span>${appointment.preAnesthesiaCleared ? (isAr ? "معتمدة ✓" : "Validé ✓") : (isAr ? "قيد المراجعة" : "En attente / Non requis")}</div>
  </div>

  <div class="soap-block">
    <p class="soap-title">${isAr ? "1. سبب الاستشارة (S — Motif)" : "1. Motif de Consultation (S)"}</p>
    <p class="soap-text">${escapeHtml(note.motif)}</p>
  </div>
  <div class="soap-block">
    <p class="soap-title">${isAr ? "2. الفحص والملاحظات السريرية (O — Observations)" : "2. Observations & Examen Clinique (O)"}</p>
    <p class="soap-text">${escapeHtml(note.observations)}</p>
  </div>
  <div class="soap-block">
    <p class="soap-title">${isAr ? "3. الخطة العلاجية والفحوصات (A / P — Plan)" : "3. Conduite à Tenir & Plan Thérapeutique (A / P)"}</p>
    <p class="soap-text">${escapeHtml(note.plan)}</p>
  </div>
  <div class="soap-block">
    <p class="soap-title">${isAr ? "4. المتابعة الموصى بها (Suivi)" : "4. Suivi & Recommandations"}</p>
    <p class="soap-text">${escapeHtml(note.followUp)}</p>
  </div>

  <div class="footer">
    <div>
      LBF Private Hospital — Tipaza, Algérie<br />
      ${isAr ? "وثيقة طبية سرية • للاستعمال العيادي فقط" : "Document médical confidentiel • Usage clinique strict"}
    </div>
    <div class="sig">
      <div class="sig-line">${escapeHtml(note.authorName || appointment.doctorName || "Cachet & Signature Médecin")}</div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); }</script>
</body>
</html>`;

  const w = window.open("", "_blank", "width=860,height=960");
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
}

export function Patient360Drawer({
  appointment,
  diagnosticReports,
  perms,
  lang,
  busy,
  onClose,
  onAction,
}: Patient360DrawerProps) {
  const isAr = lang === "ar";
  const [drawerTab, setDrawerTab] = useState<"summary" | "scribe">(
    perms.canUseClinicalScribe ? "scribe" : "summary"
  );
  const [allergiesInput, setAllergiesInput] = useState("");
  const [rawDictation, setRawDictation] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [scribing, setScribing] = useState(false);
  const [scribeError, setScribeError] = useState("");
  const [draftSoap, setDraftSoap] = useState<{
    motif: string;
    observations: string;
    plan: string;
    followUp: string;
  } | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (!appointment) return;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [appointment]);

  useEffect(() => {
    if (appointment) {
      setAllergiesInput(appointment.allergies || "");
      setRawDictation("");
      setDraftSoap(null);
      setScribeError("");
      setSavedToast(false);
    }
    return () => {
      recognitionRef.current?.stop();
      setIsListening(false);
    };
  }, [appointment]);

  const linkedReports = useMemo(() => {
    if (!appointment) return [];
    const tokens = appointment.patientName
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    return diagnosticReports.filter((rep) => {
      const target = rep.patientName.toLowerCase();
      return tokens.some((tk) => target.includes(tk));
    });
  }, [appointment, diagnosticReports]);

  const toggleVoiceDictation = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setScribeError(
        isAr
          ? "الإملاء الصوتي المباشر يتطلب متصفح Chrome أو Safari. يمكنك كتابة الملاحظات مباشرة أدناه."
          : "La dictée navigateur nécessite Chrome/Safari. Vous pouvez saisir vos notes directement ci-dessous."
      );
      return;
    }
    setScribeError("");
    const rec = new SpeechRec();
    rec.lang = isAr ? "ar-DZ" : "fr-FR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (ev) => {
      let chunk = "";
      for (let i = 0; i < ev.results.length; i += 1) {
        const t = ev.results[i]?.[0]?.transcript;
        if (t) chunk += `${t} `;
      }
      if (chunk.trim()) {
        setRawDictation((prev) => `${prev ? `${prev.trim()} ` : ""}${chunk.trim()}`);
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const handleGenerateSoap = async () => {
    if (!appointment || !rawDictation.trim()) return;
    setScribing(true);
    setScribeError("");
    try {
      const res = await fetch("/api/admin/ai-scribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: rawDictation,
          patientName: appointment.patientName,
          specialty: isAr ? appointment.specialtyAr : appointment.specialtyFr,
          lang,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        soap?: {
          motif: string;
          observations: string;
          plan: string;
          followUp: string;
        };
        error?: string;
      };
      if (!res.ok || !data.soap) {
        setScribeError(
          isAr
            ? "تعذّر تنظيم الملاحظة حالياً، يرجى المحاولة مجدداً."
            : "Impossible de structurer la dictée pour le moment."
        );
      } else {
        setDraftSoap(data.soap);
      }
    } catch {
      setScribeError(
        isAr ? "خطأ في الاتصال بالخادم." : "Erreur de connexion au service clinique."
      );
    } finally {
      setScribing(false);
    }
  };

  const handleSaveSoap = async () => {
    if (!appointment || !draftSoap) return;
    await onAction("save_soap_note", {
      id: appointment.id,
      motif: draftSoap.motif,
      observations: draftSoap.observations,
      plan: draftSoap.plan,
      followUp: draftSoap.followUp,
    });
    setSavedToast(true);
    setRawDictation("");
    setTimeout(() => setSavedToast(false), 3500);
  };

  const waClean = (appointment?.patientPhone || "").replace(/\D/g, "");
  const waIntl = waClean.startsWith("0") ? `213${waClean.slice(1)}` : waClean;

  return (
    <AnimatePresence>
      {appointment && (
        <div
          className="fixed inset-0 h-[100dvh] z-[72] flex justify-end bg-[#1B1F26]/55 backdrop-blur-xs overflow-hidden overscroll-none"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: isAr ? -420 : 420, opacity: 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: isAr ? -420 : 420, opacity: 0.8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col bg-[#F8F7F4] shadow-2xl border-s border-[#1B1F26]/12 overflow-hidden overscroll-none"
          >
            {/* Header */}
            <div className="shrink-0 bg-[#1B1F26] px-5 py-4 text-white touch-none">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#9C7E63]/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#DDD0C3]">
                      {isAr ? "ملف المريض 360°" : "DOSSIER PATIENT 360°"}
                    </span>
                    <span className="font-mono text-[11px] text-white/65">
                      {appointment.reference}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-serif text-xl sm:text-2xl text-white break-words">
                    {appointment.patientName}
                  </h2>
                  <p className="mt-0.5 text-xs text-white/70">
                    {isAr ? appointment.specialtyAr : appointment.specialtyFr}
                    {appointment.doctorName ? ` • ${appointment.doctorName}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Actions */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {appointment.patientPhone && (
                  <>
                    <a
                      href={`tel:${appointment.patientPhone.replace(/\s+/g, "")}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-white/20"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#DDD0C3]" />
                      <span dir="ltr">{appointment.patientPhone}</span>
                    </a>
                    <a
                      href={`https://wa.me/${waIntl}?text=${encodeURIComponent(
                        isAr
                          ? `السلام عليكم ${appointment.patientName}، نتواصل معكم من المستشفى الخاص LBF تيبازة بخصوص موعدكم (${appointment.reference}).`
                          : `Bonjour ${appointment.patientName}, LBF Private Hospital Tipaza vous contacte au sujet de votre rendez-vous (${appointment.reference}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#2D4C50] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#243E41]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </>
                )}
                <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1.5 text-[11px] text-white/80">
                  {appointment.preferredDay} •{" "}
                  {appointment.specificTime ||
                    (appointment.timeSlot === "morning"
                      ? isAr
                        ? "صباحاً"
                        : "Matin"
                      : isAr
                      ? "مساءً"
                      : "Après-midi")}
                </span>
              </div>
            </div>

            {/* Clean 2-Tab Drawer Switch */}
            <div className="shrink-0 px-5 pt-3 pb-1 bg-[#F8F7F4] border-b border-[#1B1F26]/8 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerTab("summary")}
                className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  drawerTab === "summary"
                    ? "bg-[#1B1F26] text-white"
                    : "text-[#525963] hover:text-[#1B1F26]"
                }`}
              >
                {isAr ? "نظرة عامة والتحاليل" : "Aperçu & Bilans"}
              </button>
              {perms.canUseClinicalScribe && (
                <button
                  type="button"
                  onClick={() => setDrawerTab("scribe")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    drawerTab === "scribe"
                      ? "bg-[#1B1F26] text-white"
                      : "text-[#525963] hover:text-[#1B1F26]"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#DDD0C3]" />
                  <span>{isAr ? "تقرير SOAP الذكي" : "SOAP AI & PDF"}</span>
                </button>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 sm:px-5 py-4 space-y-4">
              {drawerTab === "summary" && (
                <>
              {/* Pre-Anesthesia & Allergies Clinical Safety Card */}
              <div className="rounded-2xl border border-[#1B1F26]/10 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-[#9C7E63]" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1B1F26]">
                      {isAr
                        ? "السلامة السريرية وموافقة التخدير"
                        : "Sécurité Clinique & Pré-Anesthésie"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      onAction("toggle_pre_anesthesia", {
                        id: appointment.id,
                        preAnesthesiaCleared: !appointment.preAnesthesiaCleared,
                        allergies: allergiesInput,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                      appointment.preAnesthesiaCleared
                        ? "bg-[#EBF1F1] text-[#2D4C50] border border-[#2D4C50]/20"
                        : "bg-[#F8F7F4] text-[#525963] border border-[#1B1F26]/12 hover:bg-[#EFECE7]"
                    }`}
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    {appointment.preAnesthesiaCleared
                      ? isAr
                        ? "موافقة التخدير معتمدة ✓"
                        : "Accord Pré-Anesthésie Validé ✓"
                      : isAr
                      ? "اعتماد موافقة التخدير"
                      : "Valider Accord Pré-Anesthésie"}
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={allergiesInput}
                    onChange={(e) => setAllergiesInput(e.target.value)}
                    placeholder={
                      isAr
                        ? "الحساسية أو السوابق الطبية المهمة (مثلاً: بنسلين، سكري...)"
                        : "Allergies connues ou antécédents majeurs (ex: Pénicilline...)"
                    }
                    className="flex-1 min-w-0 rounded-xl border border-[#1B1F26]/12 bg-[#F8F7F4] px-3 py-2 text-xs text-[#1B1F26] outline-none focus:border-[#9C7E63]"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      onAction("toggle_pre_anesthesia", {
                        id: appointment.id,
                        preAnesthesiaCleared: Boolean(appointment.preAnesthesiaCleared),
                        allergies: allergiesInput,
                      })
                    }
                    className="shrink-0 rounded-xl bg-[#1B1F26] px-3.5 py-2 text-[11px] font-medium text-white hover:bg-[#2A2F38]"
                  >
                    {isAr ? "حفظ" : "Enregistrer"}
                  </button>
                </div>

                {appointment.notes && (
                  <p className="rounded-xl bg-[#F8F7F4] px-3 py-2 text-xs text-[#525963]">
                    <span className="font-semibold text-[#1B1F26]">
                      {isAr ? "ملاحظة المريض: " : "Motif initial : "}
                    </span>
                    {appointment.notes}
                  </p>
                )}
              </div>

              {/* Linked Diagnostic Reports (Niveau -1) */}
              <div className="rounded-2xl border border-[#1B1F26]/10 bg-white p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-[#2D4C50]" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1B1F26]">
                      {isAr
                        ? "التحاليل والأشعة المرتبطة (الطابق -1)"
                        : "Bilans & Imagerie Siemens Liés (-1)"}
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#EFECE7] px-2 py-0.5 text-[10px] font-semibold text-[#6E6A63]">
                    {linkedReports.length}
                  </span>
                </div>

                {linkedReports.length === 0 ? (
                  <p className="text-xs text-[#6E6A63]">
                    {isAr
                      ? "لا توجد نتائج مخبر أو سكانير مرتبطة باسم هذا المريض حالياً."
                      : "Aucun bilan biologique ou scanner Siemens lié à ce dossier pour le moment."}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {linkedReports.map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-xl border border-[#1B1F26]/8 bg-[#F8F7F4] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#1B1F26]">
                            {rep.accessCode}
                          </span>
                          <span className="rounded-full bg-[#EBF1F1] px-2 py-0.5 text-[10px] font-semibold text-[#2D4C50]">
                            {rep.status === "published"
                              ? isAr
                                ? "منشور"
                                : "Publié"
                              : rep.status === "validated"
                              ? isAr
                                ? "معتمد"
                                : "Validé"
                              : isAr
                              ? "مسودة"
                              : "Brouillon"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#1B1F26]">
                          {isAr ? rep.examTitleAr : rep.examTitleFr}
                        </p>
                        <p className="mt-1 text-[11px] text-[#525963] leading-relaxed">
                          {isAr ? rep.summaryAr : rep.summaryFr}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
                </>
              )}

              {/* Ambient AI Clinical Scribe (SOAP) */}
              {drawerTab === "scribe" && perms.canUseClinicalScribe && (
                <div className="rounded-2xl border border-[#9C7E63]/30 bg-white p-4 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1B1F26] text-[#DDD0C3]">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <h3 className="text-xs font-semibold text-[#1B1F26]">
                          {isAr
                            ? "المُحرّر الطبي الذكي (SOAP AI Scribe)"
                            : "LBF Clinical Scribe (Fiche SOAP)"}
                        </h3>
                        <p className="text-[10px] text-[#6E6A63]">
                          {isAr
                            ? "إملاء صوتي أو نصي سريع ← تقرير طبي منظم جاهز للطباعة PDF"
                            : "Dictée vocale ou notes rapides → Compte-rendu SOAP officiel PDF"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={toggleVoiceDictation}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                        isListening
                          ? "bg-[#B42323] text-white animate-pulse"
                          : "bg-[#2D4C50] text-white hover:bg-[#243E41]"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-3.5 w-3.5" />
                          {isAr ? "إيقاف الإملاء" : "Arrêter"}
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5" />
                          {isAr ? "إملاء صوتي" : "Dicter"}
                        </>
                      )}
                    </button>
                  </div>

                  {/* Quick Test Preset Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setRawDictation(
                          isAr
                            ? "مريض حضر لآلام بطنية متقطعة منذ أسبوعين، فحص البطن لين بدون حرارة، نطلب سكانير بطن Siemens مع تحليل دم كامل وموعد مراقبة بعد 7 أيام."
                            : "Patient vu pour douleurs abdominales intermittentes depuis 2 semaines, abdomen souple sans fièvre. Prescription Scanner abdomino-pelvien Siemens + NFS/CRP, contrôle dans 7 jours."
                        )
                      }
                      className="rounded-full border border-[#1B1F26]/10 bg-[#F8F7F4] px-2.5 py-1 text-[10px] text-[#525963] hover:bg-[#EFECE7]"
                    >
                      {isAr ? "+ مثال إملاء سريع" : "+ Exemple dictée rapide"}
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={rawDictation}
                    onChange={(e) => setRawDictation(e.target.value)}
                    placeholder={
                      isAr
                        ? "تكلّم بالفرنسية أو العربية أو الدارجة، أو اكتب ملاحظاتك الخام هنا..."
                        : "Dictez librement (FR / AR) ou saisissez vos notes brutes d'examen ici..."
                    }
                    className="w-full rounded-xl border border-[#1B1F26]/12 bg-[#F8F7F4] p-3 text-xs text-[#1B1F26] outline-none focus:border-[#9C7E63]"
                  />

                  {scribeError && (
                    <p className="text-[11px] text-[#B42323]">{scribeError}</p>
                  )}

                  <button
                    type="button"
                    disabled={scribing || !rawDictation.trim()}
                    onClick={handleGenerateSoap}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#9C7E63] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8A6D53] disabled:opacity-50"
                  >
                    {scribing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {isAr
                      ? "تنظيم تلقائي إلى بطاقة SOAP طبية"
                      : "Structurer automatiquement en Fiche SOAP"}
                  </button>

                  {/* Editable SOAP Draft Preview */}
                  {draftSoap && (
                    <div className="rounded-xl border border-[#2D4C50]/20 bg-[#F8F7F4] p-3.5 space-y-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2D4C50]">
                        {isAr
                          ? "معاينة التقرير الطبي (قابل للتعديل)"
                          : "Aperçu Fiche SOAP (Modifiable)"}
                      </p>
                      {(
                        [
                          {
                            key: "motif",
                            fr: "S — Motif de consultation",
                            ar: "S — سبب الاستشارة",
                          },
                          {
                            key: "observations",
                            fr: "O — Observations cliniques",
                            ar: "O — الملاحظات السريرية",
                          },
                          {
                            key: "plan",
                            fr: "A/P — Plan & Traitement",
                            ar: "A/P — الخطة العلاجية",
                          },
                          {
                            key: "followUp",
                            fr: "Suivi recommandé",
                            ar: "المتابعة الموصى بها",
                          },
                        ] as const
                      ).map((field) => (
                        <div key={field.key}>
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6A63]">
                            {isAr ? field.ar : field.fr}
                          </label>
                          <textarea
                            rows={2}
                            value={draftSoap[field.key]}
                            onChange={(e) =>
                              setDraftSoap({
                                ...draftSoap,
                                [field.key]: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-[#1B1F26]/10 bg-white p-2 text-xs text-[#1B1F26] outline-none focus:border-[#2D4C50]"
                          />
                        </div>
                      ))}

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleSaveSoap}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B1F26] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2A2F38]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#DDD0C3]" />
                          {isAr ? "اعتماد وحفظ في الملف" : "Valider & Enregistrer"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openOfficialSoapPrint(appointment, draftSoap, lang)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B1F26]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#1B1F26] hover:bg-[#EFECE7]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </div>
                    </div>
                  )}

                  {savedToast && (
                    <p className="rounded-xl bg-[#EBF1F1] px-3 py-2 text-xs font-medium text-[#2D4C50]">
                      {isAr
                        ? "تم حفظ التقرير الطبي SOAP في ملف المريض وتسجيله في سجل التدقيق."
                        : "Fiche SOAP enregistrée au dossier patient et tracée dans le journal d'audit."}
                    </p>
                  )}
                </div>
              )}

              {/* Saved SOAP Clinical History */}
              {(drawerTab === "scribe" || !perms.canUseClinicalScribe) && (
              <div className="rounded-2xl border border-[#1B1F26]/10 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-[#9C7E63]" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1B1F26]">
                      {isAr
                        ? "سجل التقارير الطبية المحفوظة (SOAP)"
                        : "Historique Comptes-Rendus SOAP"}
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#EFECE7] px-2 py-0.5 text-[10px] font-semibold text-[#6E6A63]">
                    {appointment.soapNotes?.length || 0}
                  </span>
                </div>

                {!appointment.soapNotes?.length ? (
                  <p className="text-xs text-[#6E6A63]">
                    {isAr
                      ? "لا توجد بطاقات SOAP مسجّلة بعد في هذا الملف."
                      : "Aucune fiche clinique SOAP enregistrée pour ce dossier."}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {appointment.soapNotes.map((soap: SoapClinicalNote) => (
                      <div
                        key={soap.id}
                        className="rounded-xl border border-[#1B1F26]/8 bg-[#F8F7F4] p-3.5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1B1F26]">
                            <FileText className="h-3.5 w-3.5 text-[#9C7E63]" />
                            {soap.authorName}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              openOfficialSoapPrint(appointment, soap, lang)
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-white border border-[#1B1F26]/12 px-2.5 py-1 text-[10px] font-medium text-[#1B1F26] hover:bg-[#EFECE7]"
                          >
                            <Printer className="h-3 w-3" />
                            {isAr ? "طباعة PDF" : "Imprimer PDF"}
                          </button>
                        </div>
                        <p className="text-xs font-medium text-[#1B1F26]">
                          {soap.motif}
                        </p>
                        <p className="text-[11px] text-[#525963] leading-relaxed">
                          <span className="font-semibold text-[#2D4C50]">O: </span>
                          {soap.observations}
                        </p>
                        <p className="text-[11px] text-[#525963] leading-relaxed">
                          <span className="font-semibold text-[#2D4C50]">P: </span>
                          {soap.plan}
                        </p>
                        {soap.followUp && (
                          <p className="text-[11px] text-[#6E6A63]">
                            <span className="font-semibold">
                              {isAr ? "المتابعة: " : "Suivi : "}
                            </span>
                            {soap.followUp}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
