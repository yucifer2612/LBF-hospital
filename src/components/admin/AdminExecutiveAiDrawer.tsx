"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Send,
  Mic,
  MicOff,
  PhoneOff,
  Sparkles,
  MessageSquare,
  AudioLines,
  Loader2,
  ShieldCheck,
  Minimize2,
  Maximize2,
  CheckCircle2,
  FileText,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  ROLE_DEFINITIONS,
  type AdminModuleId,
  type HospitalOperationalSnapshot,
  type StaffAccount,
} from "@/lib/adminTypes";
import type { AdminAiClientAction } from "@/lib/adminAiTools";
import {
  GeminiLiveAudioSession,
  type LiveConnectionState,
  type LiveToolCall,
} from "@/lib/geminiLiveClient";
import { LbfMonogramSvg } from "@/components/LbfLogo";
import {
  APPLE_EASE,
  acquireScrollLock,
  releaseScrollLock,
} from "@/components/MotionPrimitives";

interface ExecutiveMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: AdminAiClientAction[];
}

interface AdminExecutiveAiDrawerProps {
  open: boolean;
  initialTab: "chat" | "voice";
  staff: StaffAccount;
  onClose: () => void;
  onExpand: (tab: "chat" | "voice") => void;
  onNavigateModule: (mod: AdminModuleId) => void;
  onSnapshotUpdated: (snap: HospitalOperationalSnapshot) => void;
  onRefreshState: () => Promise<void>;
  onToast: (message: string) => void;
}

const ROLE_QUICK_PROMPTS: Record<
  StaffAccount["role"],
  { fr: string[]; ar: string[] }
> = {
  superadmin: {
    fr: [
      "Briefing exécutif complet des 7 étages",
      "Quelles Suites VIP sont libres au 4e étage ?",
      "Confirme le RDV RDV-LBF-4834 en hématologie",
      "Publie le rapport Scanner LBF-2026-901",
    ],
    ar: [
      "أعطني ملخصاً تنفيذياً للطوابق الـ 7",
      "ما هي الأجنحة VIP الشاغرة في الطابق 4؟",
      "أكّد موعد أمراض الدم RDV-LBF-4834",
      "انشر تقرير السكانير LBF-2026-901",
    ],
  },
  cofounder: {
    fr: [
      "Briefing matinal exécutif de la clinique",
      "État d'occupation des Suites VIP & Blocs ALVO",
      "Synthèse confidentielle du Centre PMA",
      "Quels rendez-vous urgents attendent confirmation ?",
    ],
    ar: [
      "ملخص الصباح التنفيذي للمستشفى",
      "حالة إشغال الأجنحة VIP وقاعات العمليات ALVO",
      "ملخص سري لملفات مركز PMA اليوم",
      "ما هي الحالات المستعجلة قيد الانتظار؟",
    ],
  },
  doctor: {
    fr: [
      "Prépare mes consultations du jour",
      "Enregistre une note clinique pour RDV-LBF-4829 : coloscopie programmée jeudi",
      "Quels résultats Scanner/Labo sont prêts ?",
    ],
    ar: [
      "حضّر لي قائمة مرضاي اليوم",
      "أضف ملاحظة طبية للموعد RDV-LBF-4829 : تحضير للتنظير يوم الخميس",
      "ما هي نتائج السكانير والمخبر الجاهزة؟",
    ],
  },
  pma_lab: {
    fr: [
      "Synthèse des dossiers PMA en monitoring aujourd'hui",
      "Passe le dossier PMA-26-019 à l'étape embryologie",
      "Quels couples ont une cryo-conservation active ?",
    ],
    ar: [
      "ملخص ملفات PMA تحت المتابعة اليوم",
      "انقل الملف PMA-26-019 إلى مرحلة مخبر الأجنة",
      "ما هي الملفات التي لديها تجميد أجنة نشط؟",
    ],
  },
  reception: {
    fr: [
      "Quels rendez-vous LBF Care sont en attente ?",
      "Confirme le RDV RDV-LBF-4834 (Salima Khelifi)",
      "Marque la chambre 302 comme disponible",
      "Crée un RDV urgent en chirurgie pour Ali Mansour 0555112233",
    ],
    ar: [
      "ما هي المواعيد المعلّقة حالياً؟",
      "أكّد الموعد RDV-LBF-4834",
      "اجعل الغرفة 302 شاغرة وجاهزة",
      "سجّل موعداً مستعجلاً في الجراحة لـ علي منصور 0555112233",
    ],
  },
  diagnostic: {
    fr: [
      "Quels bilans attendent publication vers Espace Patient ?",
      "Publie le rapport Scanner LBF-2026-901 maintenant",
      "Quelles sont les alertes stock pharmacie critiques ?",
    ],
    ar: [
      "ما هي التقارير بانتظار النشر على فضاء المريض؟",
      "انشر تقرير السكانير LBF-2026-901 الآن",
      "ما هي تنبيهات نقص المخزون الحرجة في الصيدلية؟",
    ],
  },
};

export function AdminExecutiveAiDrawer({
  open,
  initialTab,
  staff,
  onClose,
  onExpand,
  onNavigateModule,
  onSnapshotUpdated,
  onRefreshState,
  onToast,
}: AdminExecutiveAiDrawerProps) {
  const { lang, isRtl, setLang } = useLanguage();
  const [tab, setTab] = useState<"chat" | "voice">(initialTab);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ExecutiveMsg[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Persistent Gemini 4 Live Voice Session for Executive Co-Pilot
  const liveSessionRef = useRef<GeminiLiveAudioSession | null>(null);
  const activeTurnClosedRef = useRef(true);
  const [voiceState, setVoiceState] = useState<LiveConnectionState>("idle");
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceVolume, setVoiceVolume] = useState(0);
  const [voiceActionLabel, setVoiceActionLabel] = useState<string | null>(null);
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);
  const [voiceTranscripts, setVoiceTranscripts] = useState<
    { id: string; role: "user" | "assistant"; text: string }[]
  >([]);

  const isVoiceActive =
    voiceState === "connecting" ||
    voiceState === "listening" ||
    voiceState === "speaking";

  const roleDef = ROLE_DEFINITIONS[staff.role];

  useEffect(() => {
    if (!open) return;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [open]);

  const prevOpenRef = useRef(false);
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setTab(isVoiceActive ? "voice" : initialTab);
    }
    prevOpenRef.current = open;
  }, [initialTab, open, isVoiceActive]);

  // Reset welcome message whenever active staff role or language changes
  useEffect(() => {
    const welcome =
      lang === "ar"
        ? `مرحباً ${staff.nameAr}. أنا مساعد LBF التنفيذي بصلاحيات دور «${roleDef.labelAr}». يمكنك سؤالي عن حالة الطوابق، تأكيد المواعيد، إدارة الغرف، أو التحدث معي مباشرة بالصوت.`
        : `Bonjour ${staff.nameFr}. Je suis LBF Executive AI, configuré sur votre périmètre « ${roleDef.labelFr} ». Demandez un briefing, confirmez un rendez-vous ou pilotez votre service à la voix.`;
    setMessages([{ id: `welcome-${staff.id}`, role: "assistant", content: welcome }]);
  }, [staff.id, staff.nameAr, staff.nameFr, roleDef.labelAr, roleDef.labelFr, lang]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const stopVoiceSession = useCallback(() => {
    if (liveSessionRef.current) {
      liveSessionRef.current.disconnect();
      liveSessionRef.current = null;
    }
    setVoiceState("idle");
    setVoiceVolume(0);
    setVoiceMuted(false);
    setVoiceActionLabel(null);
  }, []);

  useEffect(() => {
    return () => stopVoiceSession();
  }, [stopVoiceSession]);

  // Execute tool calls triggered natively by Gemini 4 Live Voice inside /admin
  const handleVoiceToolCall = useCallback(
    (call: LiveToolCall): Record<string, unknown> => {
      const args = call.args || {};

      if (call.name === "navigate_admin_module") {
        const mod = String(args.moduleId || "") as AdminModuleId;
        if (roleDef.modules.includes(mod)) {
          onClose();
          onNavigateModule(mod);
          setVoiceActionLabel(
            lang === "ar" ? `الانتقال إلى ${mod}` : `Module : ${mod}`
          );
          return { ok: true, navigatedTo: mod, voiceCallStillLive: true };
        }
        return { ok: false, error: "unauthorized_module_for_role" };
      }

      if (call.name === "switch_language") {
        const targetLang: "fr" | "ar" = args.targetLang === "ar" ? "ar" : "fr";
        setLang(targetLang);
        setVoiceActionLabel(
          targetLang === "ar" ? "العربية" : "Français"
        );
        return { ok: true, language: targetLang, voiceCallStillLive: true };
      }

      if (call.name === "update_appointment_status") {
        const refOrName = String(args.referenceOrName || "");
        void fetch("/api/admin/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update_appointment",
            payload: {
              reference: refOrName,
              patientQuery: refOrName,
              status: args.status,
              clinicalNote: args.clinicalNote,
            },
          }),
        }).then(async (r) => {
          if (r.ok) {
            await onRefreshState();
            onToast(
              lang === "ar"
                ? `تم تحديث الموعد (${refOrName})`
                : `Rendez-vous mis à jour (${refOrName})`
            );
          }
        });
        onClose();
        onNavigateModule("appointments");
        setVoiceActionLabel(
          lang === "ar" ? `تحديث ${refOrName}` : `RDV ${refOrName} mis à jour`
        );
        return { ok: true, updated: refOrName, voiceCallStillLive: true };
      }

      if (call.name === "create_staff_appointment") {
        void fetch("/api/admin/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "create_appointment",
            payload: args,
          }),
        }).then(async (r) => {
          if (r.ok) {
            await onRefreshState();
            onToast(
              lang === "ar"
                ? "تم تسجيل الموعد الجديد في القائمة"
                : "Nouveau rendez-vous enregistré dans la file"
            );
          }
        });
        onClose();
        onNavigateModule("appointments");
        setVoiceActionLabel(
          lang === "ar" ? "تم تسجيل موعد جديد" : "Nouveau RDV enregistré"
        );
        return { ok: true, created: true, voiceCallStillLive: true };
      }

      if (call.name === "update_room_status") {
        const roomNumber = String(args.roomNumber || "");
        const status = String(args.status || "available");
        void fetch("/api/admin/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update_room",
            payload: {
              roomNumber,
              status,
              patientInitials: args.patientInitials,
            },
          }),
        }).then(async (r) => {
          if (r.ok) {
            await onRefreshState();
            onToast(
              lang === "ar"
                ? `تم تحديث الغرفة ${roomNumber}`
                : `Chambre ${roomNumber} → ${status}`
            );
          }
        });
        onClose();
        onNavigateModule("beds");
        setVoiceActionLabel(`Chambre ${roomNumber} → ${status}`);
        return { ok: true, roomNumber, status, voiceCallStillLive: true };
      }

      if (call.name === "publish_diagnostic_report") {
        const accessCode = String(args.accessCode || "");
        void fetch("/api/admin/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "publish_report",
            payload: { accessCode, status: "published" },
          }),
        }).then(async (r) => {
          if (r.ok) {
            await onRefreshState();
            onToast(
              lang === "ar"
                ? `تم نشر التقرير ${accessCode} على فضاء المريض`
                : `Rapport ${accessCode} publié sur Espace Patient`
            );
          }
        });
        onClose();
        onNavigateModule("diagnostic");
        setVoiceActionLabel(`${accessCode} • Publié`);
        return { ok: true, published: accessCode, voiceCallStillLive: true };
      }

      return { ok: true, voiceCallStillLive: true };
    },
    [
      lang,
      onClose,
      onNavigateModule,
      onRefreshState,
      onToast,
      roleDef.modules,
      setLang,
    ]
  );

  const startVoiceCall = async () => {
    setVoiceStatusNote(null);
    setVoiceActionLabel(null);
    setVoiceState("connecting");
    activeTurnClosedRef.current = true;

    const AudioCtx =
      typeof window !== "undefined"
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        : undefined;
    const preInputCtx = AudioCtx ? new AudioCtx() : undefined;
    const preOutputCtx = AudioCtx ? new AudioCtx() : undefined;
    preInputCtx?.resume().catch(() => {});
    preOutputCtx?.resume().catch(() => {});

    const releasePre = (stream?: MediaStream | null) => {
      stream?.getTracks().forEach((t) => t.stop());
      preInputCtx?.close().catch(() => {});
      preOutputCtx?.close().catch(() => {});
    };

    try {
      const [tokenResult, micResult] = await Promise.allSettled([
        fetch("/api/admin/gemini-live/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lang }),
        }).then(
          (r) =>
            r.json() as Promise<{
              configured?: boolean;
              token?: string;
              wsUrl?: string;
              setup?: Record<string, unknown>;
            }>
        ),
        navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        }),
      ]);

      if (micResult.status === "rejected") {
        releasePre(null);
        setVoiceState("error");
        setVoiceStatusNote(
          lang === "ar"
            ? "يرجى السماح للمتصفح باستخدام الميكروفون للتحدث مباشرة."
            : "Veuillez autoriser l'accès au microphone dans votre navigateur."
        );
        return;
      }

      const mediaStream = micResult.value;
      const tokenData =
        tokenResult.status === "fulfilled" ? tokenResult.value : {};

      if (
        tokenData.configured &&
        tokenData.token &&
        tokenData.wsUrl &&
        tokenData.setup
      ) {
        const session = new GeminiLiveAudioSession({
          onStateChange: (s) => setVoiceState(s),
          onVolume: (v) => setVoiceVolume(v),
          onTranscriptChunk: (role, chunk) => {
            if (!chunk) return;
            setVoiceTranscripts((prev) => {
              const last = prev[prev.length - 1];
              if (last && last.role === role && !activeTurnClosedRef.current) {
                return [
                  ...prev.slice(0, -1),
                  { ...last, text: `${last.text}${chunk}` },
                ];
              }
              activeTurnClosedRef.current = false;
              return [
                ...prev.slice(-10),
                {
                  id: `${role}-${Date.now()}-${Math.random()}`,
                  role,
                  text: chunk.trimStart(),
                },
              ];
            });
          },
          onTurnComplete: () => {
            activeTurnClosedRef.current = true;
          },
          onToolCall: handleVoiceToolCall,
          onError: () => {
            setVoiceStatusNote(
              lang === "ar"
                ? "تعذّر بدء الاتصال الصوتي المباشر، يرجى إعادة المحاولة."
                : "Connexion vocale interrompue. Réessayez dans un instant."
            );
          },
        });
        liveSessionRef.current = session;
        await session.connect({
          wsUrl: tokenData.wsUrl,
          token: tokenData.token,
          setup: tokenData.setup,
          greetingPrompt:
            lang === "ar"
              ? `رحّب بـ ${staff.nameAr} بجملة واحدة مهنية مختصرة واسأله بأي مهمة تنفيذية نبدأ الآن.`
              : `Salue brièvement ${staff.nameFr} avec élégance et demande-lui quelle action ou briefing il souhaite lancer.`,
          mediaStream,
          inputCtx: preInputCtx,
          outputCtx: preOutputCtx,
        });
      } else {
        releasePre(mediaStream);
        setVoiceState("error");
        setVoiceStatusNote(
          lang === "ar"
            ? "الخدمة الصوتية غير مهيأة حالياً."
            : "Session vocale momentanément indisponible."
        );
      }
    } catch {
      releasePre(null);
      setVoiceState("error");
    }
  };

  const sendChatMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ExecutiveMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          messages: nextHistory
            .filter((m) => !m.id.startsWith("welcome-"))
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        actions?: AdminAiClientAction[];
        snapshot?: HospitalOperationalSnapshot;
      };

      const actions = Array.isArray(data.actions) ? data.actions : [];
      if (data.snapshot) {
        onSnapshotUpdated(data.snapshot);
      }

      for (const act of actions) {
        if (act.type === "navigate_module" && act.moduleId) {
          onNavigateModule(act.moduleId);
        } else if (act.type === "switch_language" && act.targetLang) {
          setLang(act.targetLang);
        } else if (act.type === "state_mutated") {
          onToast(
            lang === "ar"
              ? act.summaryAr || "تم التحديث بنجاح"
              : act.summaryFr || "Mise à jour enregistrée"
          );
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            (lang === "ar" ? "تم تنفيذ الطلب." : "Demande traitée."),
          actions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            lang === "ar"
              ? "تعذّر الاتصال مؤقتاً، يرجى المحاولة من جديد."
              : "Connexion momentanément indisponible.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = ROLE_QUICK_PROMPTS[staff.role][lang];

  return (
    <>
      {/* Persistent Dynamic Voice Pill above the Admin Panel */}
      <AnimatePresence>
        {!open && isVoiceActive && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.94 }}
            transition={{ duration: 0.25, ease: APPLE_EASE }}
            className="fixed top-3 inset-x-0 z-[80] flex justify-center px-3 pointer-events-none"
          >
            <div className="pointer-events-auto flex items-center gap-2.5 ps-2.5 pe-2 py-2 rounded-full bg-anthracite/95 backdrop-blur-xl text-ivory border border-champagne/30 shadow-[0_14px_40px_rgba(14,17,22,0.45)] max-w-[min(94vw,460px)]">
              <button
                type="button"
                onClick={() => onExpand("voice")}
                className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer"
              >
                <span className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                  <motion.span
                    animate={{
                      scale: 1 + voiceVolume * 0.45,
                      opacity: voiceMuted ? 0.15 : 0.65,
                    }}
                    transition={{ duration: 0.14 }}
                    className={`absolute inset-0 rounded-full blur-sm ${
                      voiceState === "speaking" ? "bg-wood" : "bg-mineral"
                    }`}
                  />
                  <span
                    className={`relative w-8 h-8 rounded-full flex items-center justify-center border ${
                      voiceState === "speaking"
                        ? "bg-wood border-champagne/60"
                        : "bg-mineral border-[#7AB3B8]/60"
                    }`}
                  >
                    <AudioLines className="w-4 h-4 text-ivory" strokeWidth={1.6} />
                  </span>
                </span>
                <div className="min-w-0 pe-1">
                  <p className="text-[11px] font-semibold text-champagne">
                    {lang === "ar"
                      ? `مساعد LBF التنفيذي • ${roleDef.shortAr}`
                      : `LBF Executive AI • ${roleDef.shortFr}`}
                  </p>
                  <p className="text-[11px] text-ivory/80 truncate max-w-[180px] sm:max-w-[230px]">
                    {voiceActionLabel ||
                      (voiceState === "speaking"
                        ? lang === "ar"
                          ? "يتحدث الآن..."
                          : "En train de parler..."
                        : lang === "ar"
                        ? "أستمع لأوامرك..."
                        : "À l'écoute de vos instructions...")}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceMuted;
                    setVoiceMuted(next);
                    liveSessionRef.current?.setMuted(next);
                  }}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer ${
                    voiceMuted
                      ? "bg-red-500/25 border-red-400/50 text-red-200"
                      : "bg-white/10 border-white/15 text-ivory hover:bg-white/18"
                  }`}
                >
                  {voiceMuted ? (
                    <MicOff className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onExpand("voice")}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-ivory flex items-center justify-center cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={stopVoiceSession}
                  className="w-8 h-8 rounded-full bg-emergency hover:bg-red-700 text-white flex items-center justify-center cursor-pointer"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Executive AI Side Drawer */}
      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 h-[100dvh] z-50 flex justify-end overflow-hidden overscroll-none"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-anthracite/55 backdrop-blur-xs touch-none overscroll-none"
            />

            <motion.aside
              initial={{ x: isRtl ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "-100%" : "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 w-full max-w-md bg-ivory text-anthracite h-full shadow-2xl border-s border-taupe/25 flex flex-col overflow-hidden overscroll-none"
            >
              {/* Drawer Header */}
              <div className="px-5 py-4 bg-anthracite text-ivory border-b border-white/10 space-y-3.5 shrink-0 touch-none">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center shrink-0">
                      <LbfMonogramSvg className="w-5 h-5" color="#DDD0C3" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="heading-sans text-sm font-semibold text-ivory flex items-center gap-1.5">
                        <span className="truncate">
                          {lang === "ar"
                            ? "مساعد LBF التنفيذي"
                            : "LBF Executive AI"}
                        </span>
                        <Sparkles className="w-3.5 h-3.5 text-wood shrink-0" />
                      </h2>
                      <p className="text-[11px] text-champagne/88 truncate">
                        {lang === "ar"
                          ? `نطاق الصلاحية: ${roleDef.labelAr}`
                          : `Périmètre RBAC : ${roleDef.labelFr}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {tab === "chat" && messages.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMessages((prev) => prev.slice(0, 1))
                        }
                        className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/18 text-ivory/80 flex items-center justify-center cursor-pointer"
                        aria-label="Reset"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {isVoiceActive && (
                      <button
                        type="button"
                        onClick={onClose}
                        className="h-8 px-2.5 rounded-full bg-mineral/50 hover:bg-mineral text-ivory text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Minimize2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-ivory flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Tab Switcher */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-white/8 border border-white/12 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      stopVoiceSession();
                      setTab("chat");
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-full transition-colors cursor-pointer ${
                      tab === "chat"
                        ? "bg-wood text-white"
                        : "text-ivory/75 hover:text-ivory"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{lang === "ar" ? "محادثة تنفيذية" : "Assistant Chat"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("voice")}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-full transition-colors cursor-pointer ${
                      tab === "voice"
                        ? "bg-wood text-white"
                        : "text-ivory/75 hover:text-ivory"
                    }`}
                  >
                    <AudioLines className="w-3.5 h-3.5" />
                    <span>{lang === "ar" ? "مرافق صوتي مباشر" : "Co-Pilote Vocal"}</span>
                  </button>
                </div>
              </div>

              {tab === "chat" ? (
                <>
                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 py-4 space-y-3.5">
                    <div className="px-3.5 py-2.5 rounded-xl bg-white border border-taupe/20 text-[11px] text-ink-muted flex items-start gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-mineral shrink-0 mt-0.5" />
                      <span>
                        {lang === "ar"
                          ? "كل إجراء ينفّذه المساعد يُسجَّل تلقائياً في سجل التدقيق الأمني وفق صلاحية حسابك."
                          : "Chaque action exécutée respecte strictement votre rôle RBAC et est tracée dans le journal d'audit."}
                      </span>
                    </div>

                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[92%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                            msg.role === "user"
                              ? "bg-anthracite text-ivory rounded-be-sm"
                              : "bg-white text-anthracite border border-taupe/20 rounded-bs-sm"
                          }`}
                        >
                          {msg.content}
                        </div>

                        {msg.actions && msg.actions.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {msg.actions.map((act, idx) => {
                              if (act.type === "state_mutated") {
                                return (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-mineral-tint border border-mineral/25 text-mineral text-[11px] font-medium"
                                  >
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>
                                      {lang === "ar"
                                        ? act.summaryAr
                                        : act.summaryFr}
                                    </span>
                                  </span>
                                );
                              }
                              if (act.type === "clinical_note_draft") {
                                return (
                                  <div
                                    key={idx}
                                    className="w-full p-3 rounded-xl bg-ivory-warm border border-wood/30 text-xs space-y-1"
                                  >
                                    <p className="font-semibold text-anthracite flex items-center gap-1.5">
                                      <FileText className="w-3.5 h-3.5 text-wood-dark" />
                                      <span>{act.draftTitle}</span>
                                    </p>
                                    <p className="text-ink-muted">{act.draftBody}</p>
                                  </div>
                                );
                              }
                              return null;
                            })}
                          </div>
                        )}
                      </div>
                    ))}

                    {loading && (
                      <div className="flex items-center gap-2 text-xs text-taupe-dark px-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-wood-dark" />
                        <span>
                          {lang === "ar"
                            ? "جاري تحليل البيانات والتنفيذ..."
                            : "Exécution et analyse en cours..."}
                        </span>
                      </div>
                    )}

                    {messages.length <= 2 && !loading && (
                      <div className="pt-2 space-y-2">
                        <p className="text-[11px] font-medium text-taupe-dark">
                          {lang === "ar"
                            ? "أوامر سريعة لدورك:"
                            : "Actions rapides pour votre rôle :"}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {quickPrompts.map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => sendChatMessage(p)}
                              className="px-3 py-1.5 rounded-full bg-white hover:bg-anthracite hover:text-ivory border border-taupe/25 text-xs text-anthracite transition-colors cursor-pointer text-start"
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div ref={scrollEndRef} />
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendChatMessage(input);
                    }}
                    className="p-3.5 bg-white border-t border-taupe/20 flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTab("voice");
                        void startVoiceCall();
                      }}
                      className="w-9 h-9 rounded-full bg-ivory hover:bg-mineral hover:text-white border border-taupe/25 text-mineral flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      aria-label="Voice"
                    >
                      <AudioLines className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={
                        lang === "ar"
                          ? "اطلب تقريراً أو نفّذ إجراءً مباشراً..."
                          : "Demandez un briefing ou lancez une action..."
                      }
                      className="flex-1 px-4 py-2.5 rounded-full bg-ivory border border-taupe/25 text-xs sm:text-sm text-anthracite placeholder:text-taupe focus:border-wood outline-none"
                    />
                    <button
                      type="submit"
                      disabled={loading || !input.trim()}
                      className="w-10 h-10 rounded-full bg-anthracite hover:bg-mineral disabled:opacity-40 text-ivory flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <Send className="w-4 h-4 rtl:-scale-x-100" />
                    </button>
                  </form>
                </>
              ) : (
                /* Persistent Executive Voice Tab */
                <div className="flex-1 min-h-0 bg-anthracite text-ivory flex flex-col justify-between p-6 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch]">
                  <div className="text-center space-y-2 pt-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/14 text-[11px] font-medium text-champagne">
                      <AudioLines className="w-3.5 h-3.5 text-wood" />
                      <span>
                        {lang === "ar"
                          ? `مرافق صوتي • ${roleDef.shortAr}`
                          : `Co-Pilote Vocal • ${roleDef.shortFr}`}
                      </span>
                    </span>
                    <h3 className="editorial-serif text-2xl sm:text-3xl text-ivory">
                      {lang === "ar"
                        ? "قيادة صوتية فورية دون انقطاع"
                        : "Pilotage vocal mains libres"}
                    </h3>
                    <p className="text-xs text-ivory/70 max-w-xs mx-auto leading-relaxed">
                      {lang === "ar"
                        ? "تحدّث لأخذ ملخص الصباح، تأكيد حجز، تغيير حالة جناح VIP أو إملاء ملاحظة — يبقى الصوت شغالاً في الأعلى أثناء التنقّل."
                        : "Demandez votre briefing, confirmez un RDV, libérez une suite VIP ou dictez une note — l'appel reste actif en haut pendant la navigation."}
                    </p>
                  </div>

                  <div className="my-5 flex flex-col items-center justify-center gap-4">
                    <div className="relative flex items-center justify-center w-44 h-44">
                      <motion.div
                        animate={{
                          scale: isVoiceActive ? 1 + voiceVolume * 0.42 : 1,
                          opacity: isVoiceActive ? 0.55 : 0.2,
                        }}
                        transition={{ duration: 0.14 }}
                        className={`absolute inset-0 rounded-full blur-xl ${
                          voiceState === "speaking"
                            ? "bg-gradient-to-tr from-wood/70 via-champagne/40 to-taupe/30"
                            : "bg-gradient-to-tr from-mineral/80 via-[#4B7E84]/45 to-taupe/30"
                        }`}
                      />
                      <motion.div
                        animate={{
                          scale: isVoiceActive ? 1 + voiceVolume * 0.18 : 1,
                        }}
                        className={`relative w-32 h-32 rounded-full border flex flex-col items-center justify-center gap-1.5 ${
                          voiceState === "speaking"
                            ? "bg-gradient-to-br from-[#AA8C70] to-wood-dark border-champagne/60"
                            : voiceState === "listening"
                            ? "bg-gradient-to-br from-mineral to-mineral-dark border-[#7AB3B8]/60"
                            : "bg-anthracite-soft border-white/15"
                        }`}
                      >
                        {voiceState === "connecting" ? (
                          <Loader2 className="w-8 h-8 text-wood animate-spin" />
                        ) : (
                          <Mic className="w-8 h-8 text-ivory" strokeWidth={1.5} />
                        )}
                        <span className="text-[11px] font-medium text-ivory/90">
                          {voiceState === "idle"
                            ? lang === "ar"
                              ? "جاهز"
                              : "Prêt"
                            : voiceState === "connecting"
                            ? lang === "ar"
                              ? "اتصال..."
                              : "Connexion..."
                            : voiceState === "listening"
                            ? lang === "ar"
                              ? "أستمع لأوامرك..."
                              : "À l'écoute..."
                            : voiceState === "speaking"
                            ? lang === "ar"
                              ? "يتحدث..."
                              : "En train de parler..."
                            : lang === "ar"
                            ? "تنبيه"
                            : "Attention"}
                        </span>
                      </motion.div>
                    </div>

                    {voiceStatusNote && (
                      <p className="text-[11px] text-center text-champagne bg-white/8 border border-white/12 rounded-xl px-3.5 py-2 max-w-xs">
                        {voiceStatusNote}
                      </p>
                    )}

                    {voiceTranscripts.length > 0 && (
                      <div className="w-full max-h-36 overflow-y-auto overscroll-contain touch-pan-y space-y-2 px-1">
                        {voiceTranscripts.map((tr) => (
                          <div
                            key={tr.id}
                            className={`text-xs px-3 py-2 rounded-xl ${
                              tr.role === "user"
                                ? "bg-white/10 text-ivory ms-6"
                                : "bg-wood/20 border border-wood/30 text-ivory me-6"
                            }`}
                          >
                            {tr.text}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-2">
                    {!isVoiceActive ? (
                      <button
                        type="button"
                        onClick={startVoiceCall}
                        className="btn-lbf-gold inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium cursor-pointer"
                      >
                        <Mic className="w-4 h-4" />
                        <span>
                          {lang === "ar"
                            ? "بدء المرافق الصوتي"
                            : "Démarrer le Co-Pilote Vocal"}
                        </span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !voiceMuted;
                            setVoiceMuted(next);
                            liveSessionRef.current?.setMuted(next);
                          }}
                          className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-ivory flex items-center justify-center cursor-pointer"
                        >
                          {voiceMuted ? (
                            <MicOff className="w-5 h-5 text-red-300" />
                          ) : (
                            <Mic className="w-5 h-5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-ivory text-xs font-medium cursor-pointer"
                        >
                          <Minimize2 className="w-4 h-4" />
                          <span>
                            {lang === "ar" ? "تصفح اللوحة" : "Piloter l'écran"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={stopVoiceSession}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emergency hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
                        >
                          <PhoneOff className="w-4 h-4" />
                          <span>{lang === "ar" ? "إنهاء" : "Terminer"}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
