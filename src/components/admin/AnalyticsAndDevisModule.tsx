"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  MessageCircle,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { HOSPITAL_INFO } from "@/data/hospitalData";
import type {
  HospitalOperationalSnapshot,
  HospitalQuoteDevis,
  QuoteLineItem,
  RoleDefinition,
} from "@/lib/adminTypes";

interface AnalyticsAndDevisModuleProps {
  snapshot: HospitalOperationalSnapshot;
  perms: RoleDefinition;
  lang: "fr" | "ar";
  busy: boolean;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
}

const DEVIS_PRESETS: {
  id: string;
  poleFr: string;
  poleAr: string;
  labelFr: string;
  labelAr: string;
  items: QuoteLineItem[];
}[] = [
  {
    id: "maternite_vip",
    poleFr: "Maternité & Suites VIP",
    poleAr: "الولادة والأجنحة VIP",
    labelFr: "Maternité VIP + Péridurale",
    labelAr: "ولادة VIP + إبرة الظهر",
    items: [
      {
        labelFr: "Forfait Accouchement (Salle ALVO Preludium)",
        labelAr: "باقة الولادة (قاعة ALVO Preludium)",
        amountDzd: 95000,
      },
      {
        labelFr: "Analgésie Péridurale 24/7",
        labelAr: "الولادة بدون ألم — إبرة الظهر 24/7",
        amountDzd: 35000,
      },
      {
        labelFr: "Séjour Suite Privée VIP (2 nuits)",
        labelAr: "إقامة جناح خاص VIP (ليلتان)",
        amountDzd: 55000,
      },
    ],
  },
  {
    id: "pma_icsi",
    poleFr: "Centre PMA & Fertilité",
    poleAr: "مركز المساعدة على الإنجاب PMA",
    labelFr: "Protocole PMA FIV / ICSI",
    labelAr: "بروتوكول أطفال الأنابيب ICSI",
    items: [
      {
        labelFr: "Protocole Complet FIV / ICSI — Laboratoire Étage 2",
        labelAr: "بروتوكول كامل FIV / ICSI — مخبر الطابق 2",
        amountDzd: 265000,
      },
      {
        labelFr: "Anesthésie Ponction + Chambre Repos",
        labelAr: "تخدير السحب وغرفة الراحة",
        amountDzd: 40000,
      },
      {
        labelFr: "Vitrification & Cryoconservation (1ère année)",
        labelAr: "التزجيج والتجميد (السنة الأولى)",
        amountDzd: 35000,
      },
    ],
  },
  {
    id: "endoscopie_fujifilm",
    poleFr: "Gastro-Entérologie & Endoscopie",
    poleAr: "أمراض الجهاز الهضمي والتنظير",
    labelFr: "Coloscopie AG (Fujifilm)",
    labelAr: "تنظير القولون تحت التخدير",
    items: [
      {
        labelFr: "Coloscopie diagnostique — Colonne Fujifilm HD",
        labelAr: "تنظير القولون التشخيصي — عمود Fujifilm HD",
        amountDzd: 32000,
      },
      {
        labelFr: "Anesthésie Générale & Surveillance SSPI",
        labelAr: "التخدير العام والمراقبة الطبية",
        amountDzd: 16000,
      },
    ],
  },
  {
    id: "chirurgie_alvo",
    poleFr: "Chirurgie & Blocs ALVO",
    poleAr: "الجراحة العامة وقاعات ALVO",
    labelFr: "Chirurgie Cœlioscopique ALVO",
    labelAr: "جراحة بالمنظار ALVO + إقامة",
    items: [
      {
        labelFr: "Intervention Cœlioscopique — Bloc ALVO Serenada",
        labelAr: "تدخل جراحي بالمنظار — قاعة ALVO Serenada",
        amountDzd: 115000,
      },
      {
        labelFr: "Anesthésie, Réanimation & Consommables Stériles",
        labelAr: "التخدير والإنعاش والمستلزمات المعقمة",
        amountDzd: 28000,
      },
      {
        labelFr: "Hospitalisation Chambre Hillrom (2 nuits)",
        labelAr: "إقامة غرفة Hillrom (ليلتان)",
        amountDzd: 22000,
      },
    ],
  },
  {
    id: "diagnostic_siemens",
    poleFr: "Diagnostic Siemens & Labo (-1)",
    poleAr: "الأشعة Siemens والمخبر (-1)",
    labelFr: "Scanner Siemens + Bilan Labo",
    labelAr: "سكانير Siemens + تحليل شامل",
    items: [
      {
        labelFr: "Scanner Abdomino-Pelvien (Siemens SOMATOM go.)",
        labelAr: "سكانير البطن والحوض (Siemens SOMATOM go.)",
        amountDzd: 18500,
      },
      {
        labelFr: "Bilan Biologique Complet (Laboratoire Niveau -1)",
        labelAr: "تحليل بيولوجي شامل (مخبر الطابق -1)",
        amountDzd: 6000,
      },
    ],
  },
];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openOfficialDevisPrint(devis: HospitalQuoteDevis, lang: "fr" | "ar") {
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const dateStr = new Date(devis.createdAt || Date.now()).toLocaleDateString(
    isAr ? "ar-DZ" : "fr-FR",
    { day: "2-digit", month: "long", year: "numeric" }
  );

  const rowsHtml = devis.items
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:11px 12px;border-bottom:1px solid #EFECE7;color:#6E6A63;">${idx + 1}</td>
        <td style="padding:11px 12px;border-bottom:1px solid #EFECE7;font-weight:500;">${escapeHtml(
          isAr ? item.labelAr : item.labelFr
        )}</td>
        <td style="padding:11px 12px;border-bottom:1px solid #EFECE7;text-align:${
          isAr ? "left" : "right"
        };font-weight:600;white-space:nowrap;">${item.amountDzd.toLocaleString("fr-FR")} DZD</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>Devis LBF — ${escapeHtml(devis.reference)}</title>
  <style>
    @page { size: A4; margin: 18mm; }
    body { font-family: "Segoe UI", system-ui, sans-serif; color: #1B1F26; background: #FFFFFF; margin: 0; padding: 24px; line-height: 1.5; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1B1F26; padding-bottom: 16px; margin-bottom: 22px; }
    .brand { font-size: 20px; font-weight: 700; letter-spacing: 0.04em; margin: 0; }
    .sub { font-size: 11px; color: #8F8676; letter-spacing: 0.14em; text-transform: uppercase; margin-top: 4px; }
    .badge { display: inline-block; background: #1B1F26; color: #DDD0C3; padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #F8F7F4; border: 1px solid #DDD0C3; border-radius: 12px; padding: 14px 18px; margin-bottom: 20px; font-size: 12px; }
    .lbl { font-size: 10px; color: #8F8676; text-transform: uppercase; letter-spacing: 0.1em; display: block; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 18px; }
    th { background: #1B1F26; color: #FFFFFF; text-align: ${isAr ? "right" : "left"}; padding: 10px 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }
    .total-box { margin-inline-start: auto; width: 290px; background: #1B1F26; color: #FFFFFF; border-radius: 12px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; }
    .note { margin-top: 26px; font-size: 11px; color: #6E6A63; border-top: 1px solid #DDD0C3; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <p class="brand">LBF PRIVATE HOSPITAL — LE BEAU FRAISIER</p>
      <p class="sub">${isAr ? "المؤسسة الاستشفائية الخاصة • تيبازة، الجزائر" : "Clinique Médico-Chirurgicale Privée • Tipaza, Algérie"}</p>
    </div>
    <div style="text-align:${isAr ? "left" : "right"};">
      <span class="badge">${isAr ? "عرض سعر رسمي" : "DEVIS ESTIMATIF OFFICIEL"}</span>
      <div style="font-size:12px;margin-top:8px;font-weight:700;">${escapeHtml(devis.reference)}</div>
      <div style="font-size:11px;color:#6E6A63;">${escapeHtml(dateStr)}</div>
    </div>
  </div>

  <div class="info-grid">
    <div><span class="lbl">${isAr ? "المريض / المستفيد" : "Patient / Bénéficiaire"}</span><strong>${escapeHtml(devis.patientName)}</strong></div>
    <div><span class="lbl">${isAr ? "الهاتف" : "Téléphone"}</span>${escapeHtml(devis.patientPhone || "—")}</div>
    <div><span class="lbl">${isAr ? "القطب الطبي" : "Pôle Médical"}</span>${escapeHtml(isAr ? devis.poleAr : devis.poleFr)}</div>
    <div><span class="lbl">${isAr ? "أُعِدّ بواسطة" : "Établi par"}</span>${escapeHtml(devis.createdBy)}</div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:42px;">#</th>
        <th>${isAr ? "الخدمة الطبية / الباقة" : "Prestation & Prise en Charge"}</th>
        <th style="text-align:${isAr ? "left" : "right"};">${isAr ? "المبلغ (دج)" : "Montant (DZD)"}</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="total-box">
    <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:#DDD0C3;">${isAr ? "المجموع الإجمالي" : "Total Estimatif TTC"}</span>
    <strong style="font-size:18px;">${devis.totalDzd.toLocaleString("fr-FR")} DZD</strong>
  </div>

  <div class="note">
    <strong>LBF Private Hospital Tipaza</strong> — ${escapeHtml(HOSPITAL_INFO.phoneMobileDisplay)} • ${escapeHtml(HOSPITAL_INFO.phoneLandlineDisplay)}<br />
    ${
      isAr
        ? "هذا العرض تقديري وصالح لمدة 30 يوماً، وقد يُعدَّل حسب التطورات السريرية أو الفحوصات التكميلية."
        : "Ce devis estimatif est valable 30 jours et demeure indicatif sous réserve d'actes complémentaires nécessaires sur le plan médical."
    }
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

export function AnalyticsAndDevisModule({
  snapshot,
  perms,
  lang,
  busy,
  onAction,
}: AnalyticsAndDevisModuleProps) {
  const isAr = lang === "ar";
  const [selectedPresetId, setSelectedPresetId] = useState(DEVIS_PRESETS[0].id);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [items, setItems] = useState<QuoteLineItem[]>(DEVIS_PRESETS[0].items);
  const [newLabel, setNewLabel] = useState("");
  const [newAmount, setNewAmount] = useState("");

  const activePreset =
    DEVIS_PRESETS.find((p) => p.id === selectedPresetId) || DEVIS_PRESETS[0];

  const handleSelectPreset = (presetId: string) => {
    const found = DEVIS_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setItems(found.items.map((i) => ({ ...i })));
  };

  const handleAddLine = () => {
    const amt = Number(newAmount.replace(/\D/g, ""));
    if (!newLabel.trim() || !amt || amt <= 0) return;
    setItems((prev) => [
      ...prev,
      { labelFr: newLabel.trim(), labelAr: newLabel.trim(), amountDzd: amt },
    ]);
    setNewLabel("");
    setNewAmount("");
  };

  const draftTotalDzd = items.reduce((sum, i) => sum + i.amountDzd, 0);

  const handleSaveDevis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || items.length === 0) return;
    await onAction("create_devis", {
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      poleFr: activePreset.poleFr,
      poleAr: activePreset.poleAr,
      items,
    });
    setPatientName("");
    setPatientPhone("");
  };

  const poleStats = useMemo(() => {
    const base = [
      { id: "pma", fr: "Centre PMA", ar: "مركز PMA", avgDzd: 280000, count: 4 },
      { id: "gynecologie", fr: "Maternité & VIP", ar: "الولادة وVIP", avgDzd: 145000, count: 5 },
      { id: "chirurgie", fr: "Chirurgie ALVO", ar: "الجراحة ALVO", avgDzd: 155000, count: 3 },
      { id: "gastrologie", fr: "Gastro-Endoscopie", ar: "التنظير الهضمي", avgDzd: 48000, count: 4 },
      { id: "radiologie", fr: "Imagerie Siemens", ar: "السكانير Siemens", avgDzd: 21000, count: 7 },
      { id: "biologie", fr: "Labo & Hématologie", ar: "المخبر وأمراض الدم", avgDzd: 9500, count: 9 },
    ];
    return base.map((p) => {
      const liveBoost = snapshot.appointments.filter(
        (a) => a.specialtyId === p.id
      ).length;
      const totalValue = (p.count + liveBoost) * p.avgDzd;
      return { ...p, totalCases: p.count + liveBoost, totalValue };
    });
  }, [snapshot.appointments]);

  const maxPoleValue = Math.max(...poleStats.map((p) => p.totalValue), 1);

  const totalQuotesApprovedDzd = (snapshot.quotesDevis || [])
    .filter((q) => q.status === "approved")
    .reduce((sum, q) => sum + q.totalDzd, 0);

  const totalQuotesPipelineDzd = (snapshot.quotesDevis || []).reduce(
    (sum, q) => sum + q.totalDzd,
    0
  );

  const aiOriginBookings = snapshot.appointments.filter(
    (a) => a.source === "lbf_care_chat" || a.source === "lbf_care_voice"
  ).length;
  const confirmedOrChecked = snapshot.appointments.filter(
    (a) =>
      a.status === "confirmed" ||
      a.status === "checked_in" ||
      a.status === "completed"
  ).length;

  const vipOccupied = snapshot.rooms.filter(
    (r) => r.tier === "vip_suite" && r.status === "occupied"
  ).length;
  const vipTotal = Math.max(
    1,
    snapshot.rooms.filter((r) => r.tier === "vip_suite").length
  );

  return (
    <div className="space-y-5 min-w-0">
      {/* Executive Analytics Section (Co-Founders & Super Admin only) */}
      {perms.canViewFinancials && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="min-w-0 overflow-hidden rounded-2xl border border-[#1B1F26]/10 bg-[#1B1F26] p-4 sm:p-5 text-white">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#DDD0C3]">
                {isAr ? "عروض الأسعار المعتمدة" : "Devis Validés (DZD)"}
              </p>
              <p className="mt-2 font-serif text-2xl sm:text-3xl text-white">
                {totalQuotesApprovedDzd.toLocaleString("fr-FR")}{" "}
                <span className="text-xs font-sans text-[#DDD0C3]">DZD</span>
              </p>
              <p className="mt-1 text-[11px] text-white/65">
                {isAr
                  ? `إجمالي قيد المتابعة: ${totalQuotesPipelineDzd.toLocaleString("fr-FR")} دج`
                  : `Pipeline total : ${totalQuotesPipelineDzd.toLocaleString("fr-FR")} DZD`}
              </p>
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl border border-[#1B1F26]/10 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8F8676]">
                  {isAr ? "تحويل LBF Care الذكي" : "Conversion LBF Care IA"}
                </p>
                <Sparkles className="h-4 w-4 text-[#9C7E63]" />
              </div>
              <p className="mt-2 font-serif text-2xl sm:text-3xl text-[#1B1F26]">
                {Math.round(
                  (confirmedOrChecked /
                    Math.max(1, snapshot.appointments.length)) *
                    100
                )}
                %
              </p>
              <p className="mt-1 text-[11px] text-[#6E6A63]">
                {isAr
                  ? `${aiOriginBookings} مواعيد عبر الشات والصوت الذكي`
                  : `${aiOriginBookings} RDV générés via Chat & Vocal LBF Care`}
              </p>
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl border border-[#1B1F26]/10 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8F8676]">
                  {isAr ? "إشغال أجنحة VIP (الطابق 4)" : "Taux Suites VIP (Ét. 4)"}
                </p>
                <TrendingUp className="h-4 w-4 text-[#2D4C50]" />
              </div>
              <p className="mt-2 font-serif text-2xl sm:text-3xl text-[#1B1F26]">
                {Math.round((vipOccupied / vipTotal) * 100)}%
              </p>
              <p className="mt-1 text-[11px] text-[#6E6A63]">
                {vipOccupied}/{vipTotal}{" "}
                {isAr ? "أجنحة VIP مشغولة حالياً" : "Suites VIP occupées"}
              </p>
            </div>
          </div>

          {/* Revenue by Pole Swiss Chart + AI Funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 min-w-0 overflow-hidden rounded-2xl border border-[#1B1F26]/10 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 min-w-0">
                  <BarChart3 className="h-4 w-4 shrink-0 text-[#9C7E63]" />
                  <h3 className="font-serif text-lg sm:text-xl text-[#1B1F26] leading-snug">
                    {isAr
                      ? "النشاط التقديري حسب القطب الطبي (أسبوعي)"
                      : "Activité & Valeur Estimée par Pôle (Hebdo)"}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full bg-[#EFECE7] px-2.5 py-1 text-[10px] font-semibold text-[#6E6A63]">
                  DZD
                </span>
              </div>

              <div className="space-y-3">
                {poleStats.map((pole) => {
                  const pct = Math.max(
                    12,
                    Math.round((pole.totalValue / maxPoleValue) * 100)
                  );
                  return (
                    <div key={pole.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#1B1F26] truncate">
                          {isAr ? pole.ar : pole.fr}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-[#525963]">
                          {(pole.totalValue / 1000).toFixed(0)}k DZD •{" "}
                          {pole.totalCases} {isAr ? "ملفات" : "actes"}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F8F7F4] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#2D4C50] to-[#9C7E63]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0 overflow-hidden rounded-2xl border border-[#1B1F26]/10 bg-white p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-lg sm:text-xl text-[#1B1F26]">
                  {isAr
                    ? "مسار تحويل LBF Care الذكي"
                    : "Tunnel de Conversion LBF Care"}
                </h3>
                <p className="mt-1 text-xs text-[#6E6A63]">
                  {isAr
                    ? "تتبّع مباشر لتحوّل محادثات المرضى إلى مواعيد مؤكّدة واستشفاء."
                    : "Suivi direct des échanges patients jusqu'à l'admission."}
                </p>

                <div className="mt-4 space-y-2.5">
                  {[
                    {
                      label: isAr ? "محادثات LBF Care (24h)" : "Sessions LBF Care (24h)",
                      count: Math.max(24, snapshot.appointments.length * 4),
                      pct: 100,
                      tone: "bg-[#1B1F26]",
                    },
                    {
                      label: isAr ? "مواعيد مسجّلة" : "RDV Enregistrés",
                      count: snapshot.appointments.length,
                      pct: 74,
                      tone: "bg-[#2D4C50]",
                    },
                    {
                      label: isAr ? "مؤكّدة ومجدولة" : "Confirmés & Planifiés",
                      count: confirmedOrChecked,
                      pct: 58,
                      tone: "bg-[#9C7E63]",
                    },
                    {
                      label: isAr ? "عروض أسعار Devis" : "Devis Officiels Émis",
                      count: (snapshot.quotesDevis || []).length,
                      pct: 38,
                      tone: "bg-[#8F8676]",
                    },
                  ].map((step) => (
                    <div
                      key={step.label}
                      className="rounded-xl border border-[#1B1F26]/8 bg-[#F8F7F4] p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#1B1F26]">
                          {step.label}
                        </span>
                        <span className="font-serif text-base font-semibold text-[#1B1F26]">
                          {step.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-white overflow-hidden">
                        <div
                          className={`h-full rounded-full ${step.tone}`}
                          style={{ width: `${step.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Official LBF Devis PDF Generator (Co-Founders, Super Admin, Reception 24/7) */}
      {(perms.canCreateDevis || perms.canViewFinancials) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Builder Form */}
          <form
            onSubmit={handleSaveDevis}
            className="lg:col-span-7 min-w-0 overflow-hidden rounded-2xl border border-[#1B1F26]/10 bg-white p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#9C7E63]" />
                <h3 className="font-serif text-lg sm:text-xl text-[#1B1F26]">
                  {isAr
                    ? "مُولّد عروض الأسعار الرسمية (Devis PDF)"
                    : "Générateur de Devis Officiel LBF (DZD)"}
                </h3>
              </div>
              <span className="rounded-full bg-[#EBF1F1] px-2.5 py-0.5 text-[10px] font-semibold text-[#2D4C50]">
                PDF • WhatsApp
              </span>
            </div>

            {/* 1-Tap Preset Packages */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8676] mb-2">
                {isAr ? "باقات المستشفى الجاهزة" : "Forfaits Cliniques LBF"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEVIS_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                      selectedPresetId === preset.id
                        ? "bg-[#1B1F26] text-white"
                        : "bg-[#F8F7F4] text-[#525963] border border-[#1B1F26]/10 hover:bg-[#EFECE7]"
                    }`}
                  >
                    {isAr ? preset.labelAr : preset.labelFr}
                  </button>
                ))}
              </div>
            </div>

            {/* Patient Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                required
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder={isAr ? "اسم المريض الكامل" : "Nom complet du patient"}
                className="min-w-0 rounded-xl border border-[#1B1F26]/12 bg-[#F8F7F4] px-3 py-2 text-xs text-[#1B1F26] outline-none focus:border-[#9C7E63]"
              />
              <input
                type="tel"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder={isAr ? "رقم الهاتف (واتساب)" : "Téléphone (WhatsApp)"}
                className="min-w-0 rounded-xl border border-[#1B1F26]/12 bg-[#F8F7F4] px-3 py-2 text-xs text-[#1B1F26] outline-none focus:border-[#9C7E63]"
              />
            </div>

            {/* Line Items */}
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={`${item.labelFr}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#1B1F26]/8 bg-[#F8F7F4] px-3 py-2 text-xs"
                >
                  <span className="min-w-0 flex-1 text-[#1B1F26] break-words">
                    {isAr ? item.labelAr : item.labelFr}
                  </span>
                  <span className="shrink-0 font-mono font-semibold text-[#2D4C50]">
                    {item.amountDzd.toLocaleString("fr-FR")} DZD
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="shrink-0 text-[#8F8676] hover:text-[#B42323]"
                    aria-label="Remove line"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {/* Add custom line */}
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder={
                    isAr ? "إضافة خدمة إضافية..." : "Ajouter une prestation personnalisée..."
                  }
                  className="flex-1 min-w-0 rounded-xl border border-[#1B1F26]/10 bg-white px-3 py-2 text-xs outline-none focus:border-[#9C7E63]"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="DZD"
                    className="w-28 rounded-xl border border-[#1B1F26]/10 bg-white px-3 py-2 text-xs outline-none focus:border-[#9C7E63]"
                  />
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#EFECE7] px-3 py-2 text-xs font-medium text-[#1B1F26] hover:bg-[#E2DDD4]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {isAr ? "إضافة" : "Ajouter"}
                  </button>
                </div>
              </div>
            </div>

            {/* Total & Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B1F26] px-4 py-3 text-white">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-[#DDD0C3]">
                  {isAr ? "المجموع التقديري" : "Total Estimatif"}
                </p>
                <p className="font-serif text-xl sm:text-2xl font-semibold">
                  {draftTotalDzd.toLocaleString("fr-FR")} DZD
                </p>
              </div>
              <button
                type="submit"
                disabled={busy || !patientName.trim() || items.length === 0}
                className="rounded-xl bg-[#9C7E63] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8A6D53] disabled:opacity-50"
              >
                {isAr ? "إصدار وحفظ عرض السعر" : "Émettre le Devis Officiel"}
              </button>
            </div>
          </form>

          {/* Recent Issued Devis Registry */}
          <div className="lg:col-span-5 min-w-0 overflow-hidden rounded-2xl border border-[#1B1F26]/10 bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg sm:text-xl text-[#1B1F26]">
                {isAr ? "سجل عروض الأسعار الصادرة" : "Devis Récents LBF"}
              </h3>
              <span className="rounded-full bg-[#EFECE7] px-2.5 py-0.5 text-[10px] font-semibold text-[#6E6A63]">
                {(snapshot.quotesDevis || []).length}
              </span>
            </div>

            <div className="space-y-2.5">
              {(snapshot.quotesDevis || []).map((dev) => {
                const waDigits = (dev.patientPhone || "").replace(/\D/g, "");
                const waIntl = waDigits.startsWith("0")
                  ? `213${waDigits.slice(1)}`
                  : waDigits;
                return (
                  <div
                    key={dev.id}
                    className="min-w-0 rounded-xl border border-[#1B1F26]/10 bg-[#F8F7F4] p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#1B1F26]">
                        {dev.reference}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          dev.status === "approved"
                            ? "bg-[#EBF1F1] text-[#2D4C50]"
                            : "bg-[#EFECE7] text-[#9C7E63]"
                        }`}
                      >
                        {dev.status === "approved"
                          ? isAr
                            ? "موافق عليه ✓"
                            : "Approuvé ✓"
                          : isAr
                          ? "مُرسل"
                          : "Envoyé"}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1B1F26] break-words">
                        {dev.patientName}
                      </p>
                      <p className="text-[11px] text-[#6E6A63]">
                        {isAr ? dev.poleAr : dev.poleFr}
                      </p>
                    </div>
                    <p className="font-serif text-lg font-semibold text-[#1B1F26]">
                      {dev.totalDzd.toLocaleString("fr-FR")} DZD
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => openOfficialDevisPrint(dev, lang)}
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-[#1B1F26]/12 px-2.5 py-1 text-[10px] font-medium text-[#1B1F26] hover:bg-[#EFECE7]"
                      >
                        <Printer className="h-3 w-3" />
                        PDF
                      </button>
                      {waIntl && (
                        <a
                          href={`https://wa.me/${waIntl}?text=${encodeURIComponent(
                            isAr
                              ? `السلام عليكم ${dev.patientName}، إليكم ملخص عرض السعر الرسمي (${dev.reference}) من المستشفى الخاص LBF تيبازة — ${dev.poleAr} — المجموع التقديري: ${dev.totalDzd.toLocaleString("fr-FR")} دج.`
                              : `Bonjour ${dev.patientName}, voici votre Devis Estimatif LBF Private Hospital Tipaza (${dev.reference}) — ${dev.poleFr} — Total estimatif : ${dev.totalDzd.toLocaleString("fr-FR")} DZD.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#2D4C50] px-2.5 py-1 text-[10px] font-medium text-white hover:bg-[#243E41]"
                        >
                          <MessageCircle className="h-3 w-3" />
                          WhatsApp
                        </a>
                      )}
                      {dev.status !== "approved" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            onAction("update_devis_status", {
                              id: dev.id,
                              status: "approved",
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#1B1F26] px-2.5 py-1 text-[10px] font-medium text-white hover:bg-[#2A2F38]"
                        >
                          <CheckCircle2 className="h-3 w-3 text-[#DDD0C3]" />
                          {isAr ? "اعتماد" : "Valider"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
