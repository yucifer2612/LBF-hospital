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
    labelFr: "Chirurgie ALVO",
    labelAr: "جراحة بالمنظار ALVO",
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
    labelFr: "Scanner Siemens + Labo",
    labelAr: "سكانير Siemens + مخبر",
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
  const [subTab, setSubTab] = useState<"devis" | "stats">(
    perms.canViewFinancials ? "stats" : "devis"
  );
  const [selectedPresetId, setSelectedPresetId] = useState(DEVIS_PRESETS[0].id);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [items, setItems] = useState<QuoteLineItem[]>(DEVIS_PRESETS[0].items);
  const [showAddLine, setShowAddLine] = useState(false);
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
    setShowAddLine(false);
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

  const showTabs = perms.canViewFinancials && perms.canCreateDevis;

  return (
    <div className="space-y-6 min-w-0">
      {/* Clean Apple-Style Segmented Switch */}
      {showTabs && (
        <div className="inline-flex p-1 rounded-full bg-white border border-taupe/20 shadow-[0_2px_10px_rgba(27,31,38,0.03)]">
          <button
            type="button"
            onClick={() => setSubTab("stats")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
              subTab === "stats"
                ? "bg-anthracite text-ivory shadow-xs"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{isAr ? "الأداء والتحليلات" : "Performance"}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("devis")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
              subTab === "devis"
                ? "bg-anthracite text-ivory shadow-xs"
                : "text-ink-muted hover:text-anthracite"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{isAr ? "عروض الأسعار PDF" : "Devis Officiels"}</span>
          </button>
        </div>
      )}

      {/* TAB 1: EXECUTIVE PERFORMANCE */}
      {subTab === "stats" && perms.canViewFinancials && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6">
              <p className="text-[11px] font-medium text-ink-muted">
                {isAr ? "عروض الأسعار المعتمدة" : "Devis validés"}
              </p>
              <p className="mt-2 editorial-serif text-3xl sm:text-4xl text-anthracite">
                {totalQuotesApprovedDzd.toLocaleString("fr-FR")}
                <span className="text-xs font-sans text-wood-dark ms-1.5">
                  DZD
                </span>
              </p>
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium text-ink-muted">
                  {isAr ? "معدل تأكيد المواعيد" : "Taux de confirmation"}
                </p>
                <Sparkles className="w-4 h-4 text-wood" />
              </div>
              <p className="mt-2 editorial-serif text-3xl sm:text-4xl text-anthracite">
                {Math.round(
                  (confirmedOrChecked /
                    Math.max(1, snapshot.appointments.length)) *
                    100
                )}
                %
              </p>
            </div>

            <div className="min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium text-ink-muted">
                  {isAr ? "إشغال أجنحة VIP" : "Occupation Suites VIP"}
                </p>
                <TrendingUp className="w-4 h-4 text-mineral" />
              </div>
              <p className="mt-2 editorial-serif text-3xl sm:text-4xl text-anthracite">
                {vipOccupied}/{vipTotal}
              </p>
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="editorial-serif text-xl sm:text-2xl text-anthracite">
                {isAr
                  ? "النشاط التقديري حسب القطب الطبي"
                  : "Activité estimée par pôle"}
              </h3>
              <span className="text-xs text-ink-muted">
                {isAr ? "أسبوعي • DZD" : "Hebdo • DZD"}
              </span>
            </div>

            <div className="space-y-4">
              {poleStats.map((pole) => {
                const pct = Math.max(
                  14,
                  Math.round((pole.totalValue / maxPoleValue) * 100)
                );
                return (
                  <div key={pole.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-anthracite">
                        {isAr ? pole.ar : pole.fr}
                      </span>
                      <span className="text-ink-muted font-mono text-[11.5px]">
                        {(pole.totalValue / 1000).toFixed(0)}k DZD
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-ivory overflow-hidden">
                      <div
                        className="h-full rounded-full bg-mineral/85"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: OFFICIAL DEVIS STUDIO */}
      {(subTab === "devis" || !perms.canViewFinancials) &&
        (perms.canCreateDevis || perms.canViewFinancials) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Clean Quote Composer */}
            <form
              onSubmit={handleSaveDevis}
              className="lg:col-span-7 min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-5"
            >
              <div>
                <h3 className="editorial-serif text-xl sm:text-2xl text-anthracite">
                  {isAr ? "إنشاء عرض سعر رسمي" : "Nouveau Devis Officiel"}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  {isAr
                    ? "اختر باقة جاهزة ثم أدخل اسم المريض للطباعة أو الإرسال عبر واتساب."
                    : "Sélectionnez un forfait clinique et complétez le nom du patient."}
                </p>
              </div>

              {/* 1-Tap Packages */}
              <div className="flex flex-wrap gap-2">
                {DEVIS_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selectedPresetId === preset.id
                        ? "bg-anthracite text-ivory"
                        : "bg-ivory text-anthracite hover:bg-ivory-warm border border-taupe/18"
                    }`}
                  >
                    {isAr ? preset.labelAr : preset.labelFr}
                  </button>
                ))}
              </div>

              {/* Patient Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder={isAr ? "اسم المريض الكامل" : "Nom du patient"}
                  className="min-w-0 rounded-xl border border-taupe/22 bg-ivory px-3.5 py-2.5 text-xs text-anthracite outline-none focus:border-wood"
                />
                <input
                  type="tel"
                  dir="ltr"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="0550 00 00 00"
                  className="min-w-0 rounded-xl border border-taupe/22 bg-ivory px-3.5 py-2.5 text-xs text-anthracite outline-none focus:border-wood"
                />
              </div>

              {/* Clean Itemized Lines */}
              <div className="divide-y divide-taupe/12 rounded-xl border border-taupe/18 bg-ivory/60 px-3.5">
                {items.map((item, idx) => (
                  <div
                    key={`${item.labelFr}-${idx}`}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="min-w-0 flex-1 text-anthracite">
                      {isAr ? item.labelAr : item.labelFr}
                    </span>
                    <span className="shrink-0 font-medium text-mineral font-mono">
                      {item.amountDzd.toLocaleString("fr-FR")} DZD
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="shrink-0 text-taupe hover:text-emergency cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {showAddLine ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder={isAr ? "اسم الخدمة..." : "Intitulé..."}
                    className="flex-1 min-w-0 rounded-xl border border-taupe/22 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="DZD"
                    className="w-28 rounded-xl border border-taupe/22 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="rounded-xl bg-anthracite px-3.5 py-2 text-xs font-medium text-ivory cursor-pointer"
                  >
                    {isAr ? "إضافة" : "Ajouter"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAddLine(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-mineral hover:text-wood-dark cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {isAr ? "إضافة بند مخصّص" : "Ajouter une ligne personnalisée"}
                  </span>
                </button>
              )}

              {/* Total Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-taupe/15">
                <div>
                  <p className="text-[11px] text-ink-muted">
                    {isAr ? "المجموع التقديري" : "Total estimatif"}
                  </p>
                  <p className="editorial-serif text-2xl sm:text-3xl text-anthracite">
                    {draftTotalDzd.toLocaleString("fr-FR")}{" "}
                    <span className="text-xs font-sans text-wood-dark">DZD</span>
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={busy || !patientName.trim() || items.length === 0}
                  className="rounded-full bg-anthracite hover:bg-mineral px-6 py-2.5 text-xs font-semibold text-ivory transition-colors cursor-pointer disabled:opacity-45"
                >
                  {isAr ? "إصدار عرض السعر" : "Créer le Devis"}
                </button>
              </div>
            </form>

            {/* Recent Quotes Clean List */}
            <div className="lg:col-span-5 min-w-0 overflow-hidden rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="editorial-serif text-xl text-anthracite">
                  {isAr ? "العروض الصادرة" : "Devis récents"}
                </h3>
                <span className="text-xs text-ink-muted">
                  {(snapshot.quotesDevis || []).length}
                </span>
              </div>

              <div className="space-y-3">
                {(snapshot.quotesDevis || []).map((dev) => {
                  const waDigits = (dev.patientPhone || "").replace(/\D/g, "");
                  const waIntl = waDigits.startsWith("0")
                    ? `213${waDigits.slice(1)}`
                    : waDigits;
                  return (
                    <div
                      key={dev.id}
                      className="rounded-2xl border border-taupe/16 bg-ivory/75 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-anthracite truncate">
                            {dev.patientName}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {dev.reference} • {isAr ? dev.poleAr : dev.poleFr}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            dev.status === "approved"
                              ? "bg-mineral-tint text-mineral"
                              : "bg-wood/15 text-wood-dark"
                          }`}
                        >
                          {dev.status === "approved"
                            ? isAr
                              ? "معتمد"
                              : "Approuvé"
                            : isAr
                            ? "مُرسل"
                            : "Envoyé"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="editorial-serif text-xl text-anthracite">
                          {dev.totalDzd.toLocaleString("fr-FR")} DZD
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openOfficialDevisPrint(dev, lang)}
                            className="inline-flex items-center gap-1 rounded-full bg-white border border-taupe/22 px-3 py-1.5 text-[11px] font-medium text-anthracite hover:border-wood cursor-pointer"
                          >
                            <Printer className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                          {waIntl && (
                            <a
                              href={`https://wa.me/${waIntl}?text=${encodeURIComponent(
                                isAr
                                  ? `السلام عليكم ${dev.patientName}، عرض السعر الرسمي (${dev.reference}) من LBF تيبازة: ${dev.totalDzd.toLocaleString("fr-FR")} دج.`
                                  : `Bonjour ${dev.patientName}, votre Devis LBF Tipaza (${dev.reference}) : ${dev.totalDzd.toLocaleString("fr-FR")} DZD.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-mineral text-white hover:bg-mineral-dark"
                              aria-label="WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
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
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-anthracite text-champagne hover:bg-mineral cursor-pointer"
                              aria-label={isAr ? "اعتماد" : "Approuver"}
                              title={isAr ? "اعتماد" : "Approuver"}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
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
