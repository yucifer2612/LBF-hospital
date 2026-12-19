"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { acquireScrollLock, releaseScrollLock } from "@/components/MotionPrimitives";
import {
  Activity,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Snowflake,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import type { PmaConfidentialCase, PmaStage } from "@/lib/adminTypes";

interface PmaVaultDrawerProps {
  pmaCase: PmaConfidentialCase | null;
  lang: "fr" | "ar";
  busy: boolean;
  onClose: () => void;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
}

const PMA_STAGES: { id: PmaStage; fr: string; ar: string }[] = [
  { id: "bilan_initial", fr: "1. Bilan Initial", ar: "1. التقييم الأولي" },
  { id: "protocole", fr: "2. Stimulation", ar: "2. التحفيز الهرموني" },
  { id: "embryologie", fr: "3. Embryologie", ar: "3. مخبر الأجنة" },
  { id: "suivi_grossesse", fr: "4. Suivi Grossesse", ar: "4. متابعة الحمل" },
];

export function PmaVaultDrawer({
  pmaCase,
  lang,
  busy,
  onClose,
  onAction,
}: PmaVaultDrawerProps) {
  const isAr = lang === "ar";
  const [secondaryWitness, setSecondaryWitness] = useState("");

  useEffect(() => {
    if (!pmaCase) return;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [pmaCase]);

  const stageIndex = pmaCase
    ? PMA_STAGES.findIndex((s) => s.id === pmaCase.stage)
    : 0;

  return (
    <AnimatePresence>
      {pmaCase && (
        <div
          className="fixed inset-0 h-[100dvh] z-[72] flex justify-end bg-[#1B1F26]/60 backdrop-blur-xs overflow-hidden overscroll-none"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: isAr ? -400 : 400, opacity: 0.85 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: isAr ? -400 : 400, opacity: 0.85 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col bg-[#F8F7F4] shadow-2xl border-s border-[#1B1F26]/15 overflow-hidden overscroll-none"
          >
            {/* Vault Header */}
            <div className="shrink-0 bg-[#1B1F26] px-5 py-4 text-white touch-none">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#9C7E63]/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#DDD0C3]">
                      <Lock className="h-3 w-3" />
                      {isAr ? "خزينة PMA السرية • الطابق 2" : "COFFRE PMA • ÉTAGE 2"}
                    </span>
                    <span className="font-mono text-xs text-white/80">
                      {pmaCase.code}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-serif text-xl sm:text-2xl text-white">
                    {isAr ? "ملف الزوجين " : "Couple "}
                    {pmaCase.coupleInitials}
                  </h2>
                  <p className="mt-0.5 text-xs text-white/70">
                    {isAr ? pmaCase.protocolAr : pmaCase.protocolFr}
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

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-white/75">
                <span className="rounded-full bg-white/10 px-2.5 py-1">
                  {isAr ? "الطبيب: " : "Référent : "}
                  {pmaCase.leadDoctor}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1">
                  {isAr ? "علم الأجنة: " : "Embryologie : "}
                  {pmaCase.embryologist}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 sm:px-5 py-4 space-y-4">
              {/* 4-Stage Interactive Pipeline */}
              <div className="rounded-2xl border border-[#1B1F26]/10 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6A63]">
                    {isAr ? "تقدّم البروتوكول الطبي" : "Progression du Protocole"}
                  </span>
                  <span className="text-[11px] font-semibold text-[#2D4C50]">
                    {Math.round(((stageIndex + 1) / PMA_STAGES.length) * 100)}%
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[#EFECE7] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#9C7E63] transition-all duration-300"
                    style={{
                      width: `${((stageIndex + 1) / PMA_STAGES.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {PMA_STAGES.map((st) => {
                    const active = pmaCase.stage === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          onAction("update_pma_stage", {
                            id: pmaCase.id,
                            stage: st.id,
                          })
                        }
                        className={`rounded-xl px-3 py-2 text-start text-[11px] font-medium transition-colors ${
                          active
                            ? "bg-[#1B1F26] text-white"
                            : "bg-[#F8F7F4] text-[#525963] hover:bg-[#EFECE7]"
                        }`}
                      >
                        {isAr ? st.ar : st.fr}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-[#EFECE7]/70 px-3 py-2.5 text-xs text-[#1B1F26]">
                  <span className="font-semibold text-[#9C7E63]">
                    {isAr ? "المحطة القادمة: " : "Prochaine étape : "}
                  </span>
                  {isAr ? pmaCase.nextMilestoneAr : pmaCase.nextMilestoneFr}
                </div>
              </div>

              {/* Hormonal Stimulation & Follicle Tracker */}
              <div className="rounded-2xl border border-[#1B1F26]/10 bg-white p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#2D4C50]" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1B1F26]">
                    {isAr
                      ? "مراقبة التحفيز الهرموني والجريبات"
                      : "Monitorage Hormonal & Folliculaire"}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      label: isAr ? "يوم الدورة" : "Jour du Cycle",
                      value: `J${pmaCase.cycleDay}`,
                      accent: "text-[#1B1F26]",
                    },
                    {
                      label: "AMH",
                      value: pmaCase.amh,
                      accent: "text-[#2D4C50]",
                    },
                    {
                      label: isAr ? "إستراديول (E2)" : "Estradiol (E2)",
                      value: pmaCase.estradiol,
                      accent: "text-[#9C7E63]",
                    },
                    {
                      label: isAr ? "عدد الجريبات" : "Follicules suivis",
                      value:
                        pmaCase.folliclesCount > 0
                          ? `${pmaCase.folliclesCount}`
                          : "—",
                      accent: "text-[#1B1F26]",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="min-w-0 rounded-xl border border-[#1B1F26]/8 bg-[#F8F7F4] p-3"
                    >
                      <p className="text-[10px] uppercase tracking-wider text-[#6E6A63]">
                        {item.label}
                      </p>
                      <p
                        className={`mt-1 font-serif text-xl font-semibold ${item.accent} break-words`}
                      >
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Electronic Double-Witness Identity Lock */}
              <div
                className={`rounded-2xl border p-4 space-y-3 ${
                  pmaCase.witnessVerified
                    ? "border-[#2D4C50]/25 bg-[#EBF1F1]/65"
                    : "border-[#9C7E63]/35 bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className={`h-4 w-4 shrink-0 ${
                        pmaCase.witnessVerified
                          ? "text-[#2D4C50]"
                          : "text-[#9C7E63]"
                      }`}
                    />
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1B1F26]">
                        {isAr
                          ? "التحقق المزدوج الإلكتروني (Double-Witness)"
                          : "Double-Witness Électronique (Identitovigilance)"}
                      </h3>
                      <p className="text-[11px] text-[#525963]">
                        {isAr
                          ? "معيار أمان سويسري يضمن تطابق هوية العينات بين أخصائيَّيْن."
                          : "Double contrôle obligatoire entre 2 embryologistes avant tout acte laboratoire."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-white/90 border border-[#1B1F26]/8 p-2.5">
                    <span className="text-[10px] uppercase text-[#6E6A63] block">
                      {isAr ? "الشاهد الأول (رئيس المخبر)" : "Témoin 1 (Opérateur)"}
                    </span>
                    <span className="font-semibold text-[#1B1F26]">
                      {pmaCase.witnessPrimary}
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/90 border border-[#1B1F26]/8 p-2.5">
                    <span className="text-[10px] uppercase text-[#6E6A63] block">
                      {isAr ? "الشاهد الثاني (المتحقق)" : "Témoin 2 (Vérificateur)"}
                    </span>
                    <span className="font-semibold text-[#1B1F26]">
                      {pmaCase.witnessSecondary}
                    </span>
                  </div>
                </div>

                {pmaCase.witnessVerified ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-[#2D4C50] px-3.5 py-2.5 text-xs text-white">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-[#DDD0C3]" />
                      {isAr
                        ? "مؤكَّد ومختوم في سجل التدقيق"
                        : "Double-Witness Validé & Scellé"}
                    </span>
                    {pmaCase.witnessVerifiedAt && (
                      <span className="font-mono text-[10px] text-white/75">
                        {new Date(pmaCase.witnessVerifiedAt).toLocaleTimeString(
                          isAr ? "ar-DZ" : "fr-FR",
                          { hour: "2-digit", minute: "2-digit" }
                        )}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={secondaryWitness}
                      onChange={(e) => setSecondaryWitness(e.target.value)}
                      placeholder={`${
                        isAr ? "اسم الشاهد الثاني (" : "Nom du 2e témoin ("
                      }${pmaCase.witnessSecondary})`}
                      className="w-full rounded-xl border border-[#1B1F26]/12 bg-[#F8F7F4] px-3 py-2 text-xs text-[#1B1F26] outline-none focus:border-[#9C7E63]"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        onAction("verify_pma_witness", {
                          id: pmaCase.id,
                          witnessSecondary:
                            secondaryWitness.trim() || pmaCase.witnessSecondary,
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B1F26] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2F38]"
                    >
                      <UserCheck className="h-4 w-4 text-[#DDD0C3]" />
                      {isAr
                        ? "اعتماد وتوثيق التحقق المزدوج الآن"
                        : "Signer & Sceller le Double-Witness"}
                    </button>
                  </div>
                )}
              </div>

              {/* Cryo-Bank Tank Inventory Map */}
              <div className="rounded-2xl bg-[#1B1F26] p-4 text-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Snowflake className="h-4 w-4 text-[#DDD0C3]" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                      {isAr
                        ? "بنك التجميد الحيوي (Cryo-Bank LN2)"
                        : "Inventaire Cryo-Bank (Azote Liquide -196°C)"}
                    </h3>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      pmaCase.cryoStored
                        ? "bg-[#2D4C50] text-white"
                        : "bg-white/10 text-white/65"
                    }`}
                  >
                    {pmaCase.cryoStored
                      ? isAr
                        ? "محفوظ ✓"
                        : "Cryo Actif ✓"
                      : isAr
                      ? "لا يوجد حفظ"
                      : "Non stocké"}
                  </span>
                </div>

                {pmaCase.cryoStored && pmaCase.cryoLocation ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-white/8 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-white/55 block">
                        {isAr ? "الخزان" : "Cuve"}
                      </span>
                      <span className="mt-0.5 text-sm font-semibold text-[#DDD0C3]">
                        {pmaCase.cryoLocation.tank}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/8 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-white/55 block">
                        {isAr ? "الحامل (Canne)" : "Canne"}
                      </span>
                      <span className="mt-0.5 text-sm font-semibold text-white">
                        {pmaCase.cryoLocation.cane}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/8 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-white/55 block">
                        {isAr ? "عدد القشّات" : "Paillettes"}
                      </span>
                      <span className="mt-0.5 text-sm font-semibold text-white">
                        {pmaCase.cryoLocation.straws}{" "}
                        {isAr ? "قشّات أجنة" : "paillettes"}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/8 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-white/55 block">
                        {isAr ? "صلاحية الموافقة" : "Consentement"}
                      </span>
                      <span className="mt-0.5 text-sm font-semibold text-[#DDD0C3]">
                        {pmaCase.cryoLocation.consentValidUntil}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-xl bg-white/6 px-3.5 py-3 text-xs text-white/70">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#DDD0C3]" />
                    {isAr
                      ? "لا توجد عينات مجمدة حالياً لهذا الملف. سيتم تسجيل موقع الخزان تلقائياً فور التزجيج."
                      : "Aucune paillette vitrifiée enregistrée pour ce cycle. L'emplacement Cuve/Canne sera assigné après embryologie."}
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
