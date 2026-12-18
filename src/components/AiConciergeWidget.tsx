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
  Calendar,
  CalendarPlus,
  Phone,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
  MapPin,
  FileCheck2,
  ArrowUpRight,
  Copy,
  Check,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  HOSPITAL_INFO,
  type DayKey,
  type SpecialtyId,
} from "@/data/hospitalData";
import {
  GeminiLiveAudioSession,
  type LiveConnectionState,
  type LiveToolCall,
} from "@/lib/geminiLiveClient";
import {
  buildConfirmedBooking,
  downloadBookingIcs,
  normalizeDayKey,
  normalizeSectionId,
  normalizeSpecialtyId,
  resolveDoctorMatch,
  type ConciergeClientAction,
  type ConciergeSectionId,
  type ConfirmedAiBooking,
} from "@/lib/conciergeActions";
import { LbfMonogramSvg } from "./LbfLogo";
import { acquireScrollLock, releaseScrollLock } from "./MotionPrimitives";

const SAVED_BOOKINGS_KEY = "lbf-care-bookings-v1";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: ConciergeClientAction[];
  suggestedSpecialtyId?: SpecialtyId;
  suggestedDoctorId?: string;
}

function saveBookingLocally(booking: ConfirmedAiBooking) {
  try {
    const raw = window.localStorage.getItem(SAVED_BOOKINGS_KEY);
    const existing: ConfirmedAiBooking[] = raw ? JSON.parse(raw) : [];
    const next = [
      booking,
      ...existing.filter((b) => b.reference !== booking.reference),
    ].slice(0, 10);
    window.localStorage.setItem(SAVED_BOOKINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Clean, zero-dependency inline formatter for LBF Care messages:
 * renders clean typography, mineral bullet rows, and clickable phone numbers
 * so raw markdown asterisks never appear in the chat UI.
 */
function renderInlineTokens(text: string, isUser: boolean): React.ReactNode[] {
  const cleaned = text.replace(/`([^`]+)`/g, "$1");
  const segments = cleaned.split(
    /(\*\*[^*]+\*\*|0550\s?87\s?42\s?42|020\s?87\s?42\s?42)/g
  );
  return segments.map((seg, idx) => {
    if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
      return (
        <strong
          key={idx}
          className={`font-semibold ${
            isUser ? "text-ivory" : "text-anthracite"
          }`}
        >
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (/^0550\s?87\s?42\s?42$/.test(seg)) {
      return (
        <a
          key={idx}
          href={HOSPITAL_INFO.phoneMobileHref}
          dir="ltr"
          className={`inline-block font-semibold underline decoration-wood/60 underline-offset-2 ${
            isUser ? "text-champagne" : "text-mineral hover:text-wood-dark"
          }`}
        >
          {HOSPITAL_INFO.phoneMobileDisplay}
        </a>
      );
    }
    if (/^020\s?87\s?42\s?42$/.test(seg)) {
      return (
        <a
          key={idx}
          href={HOSPITAL_INFO.phoneLandlineHref}
          dir="ltr"
          className={`inline-block font-semibold underline decoration-wood/60 underline-offset-2 ${
            isUser ? "text-champagne" : "text-mineral hover:text-wood-dark"
          }`}
        >
          {HOSPITAL_INFO.phoneLandlineDisplay}
        </a>
      );
    }
    return <React.Fragment key={idx}>{seg}</React.Fragment>;
  });
}

function FormattedChatContent({
  content,
  isUser,
}: {
  content: string;
  isUser: boolean;
}) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
        if (headingMatch) {
          return (
            <p key={idx} className="font-semibold text-anthracite pt-0.5">
              {renderInlineTokens(headingMatch[1], isUser)}
            </p>
          );
        }

        const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
        if (bulletMatch) {
          const bodyText = bulletMatch[1];
          const colonIdx = bodyText.indexOf(":");
          const hasShortLabel = colonIdx > 0 && colonIdx <= 42;
          return (
            <div key={idx} className="flex items-start gap-2.5 ps-0.5 py-0.5">
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full mt-[7px] shrink-0 ${
                  isUser ? "bg-champagne" : "bg-mineral"
                }`}
              />
              <span className="flex-1 leading-relaxed">
                {hasShortLabel ? (
                  <>
                    <strong
                      className={`font-semibold ${
                        isUser ? "text-ivory" : "text-anthracite"
                      }`}
                    >
                      {bodyText.slice(0, colonIdx).replace(/\*/g, "").trim()} :
                    </strong>{" "}
                    {renderInlineTokens(
                      bodyText.slice(colonIdx + 1).trim(),
                      isUser
                    )}
                  </>
                ) : (
                  renderInlineTokens(bodyText, isUser)
                )}
              </span>
            </div>
          );
        }

        return (
          <p key={idx} className="leading-relaxed">
            {renderInlineTokens(line, isUser)}
          </p>
        );
      })}
    </div>
  );
}

function BookingConfirmationCard({
  booking,
  lang,
  dark = false,
}: {
  booking: ConfirmedAiBooking;
  lang: "fr" | "ar";
  dark?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyRef = () => {
    navigator.clipboard?.writeText(booking.reference).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`mt-2.5 w-full rounded-2xl p-4 border space-y-3 ${
        dark
          ? "bg-white/8 border-champagne/30 text-ivory"
          : "bg-white border-mineral/25 text-anthracite shadow-[0_6px_22px_rgba(27,31,38,0.06)]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            dark
              ? "bg-mineral/40 text-champagne border border-mineral/50"
              : "bg-mineral-tint text-mineral border border-mineral/20"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.7} />
          <span>
            {lang === "ar" ? "تم تسجيل الطلب" : "Demande enregistrée"}
          </span>
        </span>

        <button
          type="button"
          onClick={handleCopyRef}
          className={`inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
            dark
              ? "bg-white/8 border-white/15 text-champagne hover:bg-white/15"
              : "bg-ivory border-taupe/25 text-anthracite hover:border-wood"
          }`}
          dir="ltr"
        >
          <span>{booking.reference}</span>
          {copied ? (
            <Check className="w-3 h-3 text-mineral" />
          ) : (
            <Copy className="w-3 h-3 opacity-65" />
          )}
        </button>
      </div>

      <div className="space-y-1 text-xs">
        <p className="font-semibold text-sm">
          {lang === "ar" ? booking.specialtyAr : booking.specialtyFr}
        </p>
        {booking.doctorName && (
          <p className={dark ? "text-champagne/90" : "text-wood-dark font-medium"}>
            {booking.doctorName}
          </p>
        )}
        <div
          className={`grid grid-cols-2 gap-x-3 gap-y-1 pt-1.5 text-[11px] ${
            dark ? "text-ivory/80" : "text-ink-muted"
          }`}
        >
          <span>
            {lang === "ar" ? "المريض:" : "Patient :"} {booking.patientName}
          </span>
          <span dir="ltr" className="text-end font-medium">
            {booking.patientPhone}
          </span>
          <span>
            {lang === "ar" ? "اليوم:" : "Jour :"} {booking.preferredDay}
          </span>
          <span className="text-end">
            {booking.timeSlot === "morning"
              ? lang === "ar"
                ? "صباحاً (08:00–12:30)"
                : "Matin (08h00–12h30)"
              : lang === "ar"
              ? "مساءً (13:30–17:00)"
              : "Après-midi (13h30–17h00)"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 pt-1">
        <a
          href={booking.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-[11px] font-medium transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>
            {lang === "ar" ? "تأكيد عبر واتساب" : "Confirmer WhatsApp"}
          </span>
        </a>

        <button
          type="button"
          onClick={() => downloadBookingIcs(booking)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
            dark
              ? "bg-white/10 hover:bg-white/18 border-white/20 text-ivory"
              : "bg-ivory hover:bg-ivory-warm border-taupe/25 text-anthracite"
          }`}
        >
          <CalendarPlus className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>{lang === "ar" ? "إضافة للتقويم" : "Calendrier (.ics)"}</span>
        </button>

        <a
          href={HOSPITAL_INFO.phoneMobileHref}
          dir="ltr"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition-colors ${
            dark
              ? "bg-white/6 hover:bg-white/14 border-white/15 text-champagne"
              : "bg-white hover:bg-ivory border-taupe/25 text-anthracite"
          }`}
        >
          <Phone className="w-3 h-3" strokeWidth={1.6} />
          <span>{HOSPITAL_INFO.phoneMobileDisplay}</span>
        </a>
      </div>
    </div>
  );
}

interface AiConciergeWidgetProps {
  open: boolean;
  initialTab?: "chat" | "voice";
  onClose: () => void;
  onBookWithDoctor: (
    specialtyId?: SpecialtyId,
    day?: DayKey,
    doctorId?: string,
    note?: string
  ) => void;
  onOpenPortal: () => void;
  onNavigateSection: (sectionId: ConciergeSectionId) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((ev: {
        results: { [k: number]: { [k: number]: { transcript: string } } };
      }) => void)
    | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function AiConciergeWidget({
  open,
  initialTab = "chat",
  onClose,
  onBookWithDoctor,
  onOpenPortal,
  onNavigateSection,
}: AiConciergeWidgetProps) {
  const { lang, isRtl, setLang } = useLanguage();
  const [tab, setTab] = useState<"chat" | "voice">(initialTab);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // LBF Care Voice Concierge state (Gemini 4 Live real-time full-duplex WebSocket)
  const liveSessionRef = useRef<GeminiLiveAudioSession | null>(null);
  const speechRecRef = useRef<SpeechRecognitionInstance | null>(null);
  const activeVoiceTurnClosedRef = useRef<boolean>(true);
  const [voiceState, setVoiceState] = useState<LiveConnectionState>("idle");
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceVolume, setVoiceVolume] = useState(0);
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);
  const [voiceBooking, setVoiceBooking] = useState<ConfirmedAiBooking | null>(
    null
  );
  const [voiceTranscripts, setVoiceTranscripts] = useState<
    { id: string; role: "user" | "assistant"; text: string }[]
  >([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
  }, []);

  const pickNaturalVoice = useCallback(
    (targetLang: "fr" | "ar"): SpeechSynthesisVoice | null => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return null;
      }
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return null;

      const preferred =
        targetLang === "ar"
          ? ["google العربية", "salma", "laila", "maged", "hoda", "naayf", "ar-"]
          : [
              "google français",
              "denise",
              "henri",
              "audrey",
              "amelie",
              "thomas",
              "hortense",
              "fr-fr",
              "fr-",
            ];

      for (const hint of preferred) {
        const found = voices.find(
          (v) =>
            v.name.toLowerCase().includes(hint) ||
            v.lang.toLowerCase().startsWith(hint)
        );
        if (found) return found;
      }
      return null;
    },
    []
  );

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    const greeting =
      lang === "ar"
        ? "مرحباً بك في مساعد LBF الذكي. يمكنني حجز موعدك مباشرة من هنا، فتح تقويم الاستشارات أو نتائج التحاليل، توجيهك نحو الطبيب المناسب، أو الإجابة على أي استفسار حول مستشفى LBF تيبازة."
        : "Bonjour et bienvenue sur LBF Care. Je peux réserver votre rendez-vous directement ici, ouvrir vos résultats d'analyses, consulter le planning ou vous orienter vers le bon spécialiste.";

    setMessages((prev) => {
      if (prev.length === 0) {
        return open
          ? [{ id: "welcome", role: "assistant", content: greeting }]
          : prev;
      }
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{ id: "welcome", role: "assistant", content: greeting }];
      }
      return prev;
    });
  }, [open, lang]);

  useEffect(() => {
    if (!open) return;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const stopVoiceSession = useCallback(() => {
    if (liveSessionRef.current) {
      liveSessionRef.current.disconnect();
      liveSessionRef.current = null;
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore
      }
      speechRecRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState("idle");
    setVoiceVolume(0);
    setVoiceMuted(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopVoiceSession();
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, stopVoiceSession]);

  const executeClientAction = useCallback(
    (action: ConciergeClientAction, fromAuto = false) => {
      switch (action.type) {
        case "booking_confirmed":
          saveBookingLocally(action.booking);
          break;
        case "switch_language":
          setLang(action.targetLang);
          break;
        case "open_booking_modal":
          if (!fromAuto || action.autoExecute) {
            onClose();
            window.setTimeout(() => {
              onBookWithDoctor(
                action.specialtyId,
                action.day,
                action.doctorId,
                action.note
              );
            }, 120);
          }
          break;
        case "open_patient_portal":
          if (!fromAuto || action.autoExecute) {
            onClose();
            window.setTimeout(() => onOpenPortal(), 120);
          }
          break;
        case "navigate_to_section":
          if (!fromAuto || action.autoExecute) {
            onNavigateSection(action.sectionId);
          }
          break;
        default:
          break;
      }
    },
    [onBookWithDoctor, onClose, onNavigateSection, onOpenPortal, setLang]
  );

  // Execute tool calls triggered natively by voice during a live session
  const handleVoiceToolCall = useCallback(
    (call: LiveToolCall): Record<string, unknown> => {
      const args = call.args || {};

      if (call.name === "create_appointment") {
        const specId = normalizeSpecialtyId(String(args.specialtyId || ""));
        const patientName = String(args.patientName || "").trim();
        const patientPhone = String(args.patientPhone || "").trim();

        if (!specId || !patientName || !patientPhone) {
          return {
            ok: false,
            error: "Please ask the patient for specialty, full name, and phone number.",
          };
        }

        const booking = buildConfirmedBooking({
          specialtyId: specId,
          doctorName:
            typeof args.doctorName === "string" ? args.doctorName : undefined,
          preferredDay:
            typeof args.preferredDay === "string"
              ? args.preferredDay
              : undefined,
          timeSlot:
            typeof args.timeSlot === "string" ? args.timeSlot : undefined,
          patientName,
          patientPhone,
          notes: typeof args.notes === "string" ? args.notes : undefined,
        });
        saveBookingLocally(booking);
        setVoiceBooking(booking);

        return {
          ok: true,
          reference: booking.reference,
          specialty: booking.specialtyFr,
          preferredDay: booking.preferredDay,
          message: `Confirmed with reference ${booking.reference}. The confirmation card is now shown on screen.`,
        };
      }

      if (call.name === "open_booking_modal") {
        const specId = normalizeSpecialtyId(
          typeof args.specialtyId === "string" ? args.specialtyId : undefined
        );
        const day = normalizeDayKey(
          typeof args.preferredDay === "string" ? args.preferredDay : undefined
        );
        const doc = resolveDoctorMatch(
          typeof args.doctorName === "string" ? args.doctorName : undefined,
          specId
        );
        stopVoiceSession();
        onClose();
        window.setTimeout(() => onBookWithDoctor(specId, day, doc?.id), 150);
        return { ok: true, opened: "booking_modal", specialty: specId || "all" };
      }

      if (call.name === "open_patient_portal") {
        stopVoiceSession();
        onClose();
        window.setTimeout(() => onOpenPortal(), 150);
        return { ok: true, opened: "patient_portal", demoCode: "LBF-2026-842" };
      }

      if (call.name === "navigate_to_section") {
        const sec = normalizeSectionId(
          typeof args.sectionId === "string" ? args.sectionId : undefined
        );
        if (sec) {
          stopVoiceSession();
          onNavigateSection(sec);
          return { ok: true, navigatedTo: sec };
        }
        return { ok: false, error: "section_not_found" };
      }

      if (call.name === "switch_language") {
        const targetLang: "fr" | "ar" = args.targetLang === "ar" ? "ar" : "fr";
        setLang(targetLang);
        return { ok: true, language: targetLang };
      }

      return { ok: true };
    },
    [
      onBookWithDoctor,
      onClose,
      onNavigateSection,
      onOpenPortal,
      setLang,
      stopVoiceSession,
    ]
  );

  const quickPrompts =
    lang === "ar"
      ? [
          "أريد حجز موعد الآن",
          "متى تُجرى استشارة أمراض الدم؟",
          "افتح فضاء نتائج التحاليل",
          "أريد معلومات عن مركز PMA",
        ]
      : [
          "Je souhaite réserver un rendez-vous",
          "Quand a lieu l'hématologie ?",
          "Ouvrir mes résultats d'analyses",
          "Parcours Centre PMA & Équipe",
        ];

  const sendChatMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        actions?: ConciergeClientAction[];
        suggestedSpecialtyId?: SpecialtyId;
        suggestedDoctorId?: string;
      };

      const actions = Array.isArray(data.actions) ? data.actions : [];

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            (lang === "ar"
              ? "للتواصل المباشر مع الاستقبال: 0550 87 42 42."
              : "Notre accueil vous répond directement au 0550 87 42 42."),
          actions,
          suggestedSpecialtyId: data.suggestedSpecialtyId,
          suggestedDoctorId: data.suggestedDoctorId,
        },
      ]);

      // Persist confirmed bookings & execute explicit immediate site actions
      for (const act of actions) {
        if (act.type === "booking_confirmed") {
          executeClientAction(act, true);
        } else if (act.type === "switch_language") {
          executeClientAction(act, true);
        } else if ("autoExecute" in act && act.autoExecute) {
          executeClientAction(act, true);
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            lang === "ar"
              ? "تعذّر الاتصال مؤقتاً. يمكنك الاتصال مباشرة بالاستقبال 24/24 على 0550 87 42 42."
              : "Connexion temporairement indisponible. Appelez directement l'accueil 24/24h au 0550 87 42 42.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fallback turn-based voice helper only if WebSocket session fails unexpectedly
  const startVoiceConversationTurn = useCallback(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceState("error");
      setVoiceStatusNote(
        lang === "ar"
          ? "المتصفح الحالي لا يدعم الميكروفون الصوتي — يمكنك استخدام المحادثة الكتابية الفورية أو الاتصال بـ 0550 87 42 42."
          : "Votre navigateur ne prend pas en charge la dictée vocale — utilisez la messagerie instantanée ou appelez le 0550 87 42 42."
      );
      return;
    }

    setVoiceStatusNote(null);

    const rec = new SpeechRec();
    rec.lang = lang === "ar" ? "ar-DZ" : "fr-FR";
    rec.continuous = false;
    rec.interimResults = false;
    speechRecRef.current = rec;
    setVoiceState("listening");
    setVoiceVolume(0.38);

    rec.onresult = async (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
      if (!spoken) return;
      setVoiceTranscripts((prev) => [
        ...prev.slice(-10),
        { id: `vu-${Date.now()}`, role: "user", text: spoken },
      ]);
      setVoiceState("connecting");
      try {
        const res = await fetch("/api/voice-turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lang,
            transcript: spoken,
          }),
        });
        const data = (await res.json()) as { reply?: string };
        const replyText = data.reply || "";
        if (replyText) {
          setVoiceTranscripts((prev) => [
            ...prev.slice(-10),
            { id: `va-${Date.now()}`, role: "assistant", text: replyText },
          ]);
          if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(replyText);
            const bestVoice = pickNaturalVoice(lang);
            if (bestVoice) {
              utter.voice = bestVoice;
              utter.lang = bestVoice.lang;
            } else {
              utter.lang = lang === "ar" ? "ar-SA" : "fr-FR";
            }
            utter.rate = lang === "ar" ? 1.06 : 1.08;
            utter.pitch = 1.02;
            utter.onstart = () => {
              setVoiceState("speaking");
              setVoiceVolume(0.72);
            };
            utter.onend = () => {
              setVoiceState("idle");
              setVoiceVolume(0);
            };
            utter.onerror = () => {
              setVoiceState("idle");
              setVoiceVolume(0);
            };
            window.speechSynthesis.speak(utter);
          } else {
            setVoiceState("idle");
          }
        } else {
          setVoiceState("idle");
        }
      } catch {
        setVoiceState("idle");
      }
    };

    rec.onerror = () => {
      setVoiceState("idle");
      setVoiceVolume(0);
    };

    rec.onend = () => {
      setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
      setVoiceVolume(0);
    };

    rec.start();
  }, [lang, pickNaturalVoice]);

  const startVoiceCall = async () => {
    setVoiceStatusNote(null);
    setVoiceBooking(null);
    setVoiceState("connecting");
    activeVoiceTurnClosedRef.current = true;

    // Synchronously unlock AudioContext inside user tap gesture (critical for iOS Safari & Android Chrome)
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

    const releasePreResources = (stream?: MediaStream | null) => {
      stream?.getTracks().forEach((t) => t.stop());
      preInputCtx?.close().catch(() => {});
      preOutputCtx?.close().catch(() => {});
    };

    try {
      const [tokenResult, micResult] = await Promise.allSettled([
        fetch("/api/gemini-live/token", {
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
        releasePreResources(null);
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
              if (
                last &&
                last.role === role &&
                !activeVoiceTurnClosedRef.current
              ) {
                return [
                  ...prev.slice(0, -1),
                  { ...last, text: `${last.text}${chunk}` },
                ];
              }
              activeVoiceTurnClosedRef.current = false;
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
            activeVoiceTurnClosedRef.current = true;
          },
          onToolCall: handleVoiceToolCall,
          onError: (err) => {
            if (err === "microphone_denied") {
              setVoiceStatusNote(
                lang === "ar"
                  ? "يرجى السماح للمتصفح باستخدام الميكروفون للتحدث مباشرة."
                  : "Veuillez autoriser l'accès au microphone dans votre navigateur."
              );
            } else {
              startVoiceConversationTurn();
            }
          },
        });
        liveSessionRef.current = session;
        await session.connect({
          wsUrl: tokenData.wsUrl,
          token: tokenData.token,
          setup: tokenData.setup,
          greetingPrompt:
            lang === "ar"
              ? "رحّب بالمريض بجملة واحدة دافئة ومختصرة جداً باسم مستشفى LBF تيبازة واسأله كيف يمكنك مساعدته."
              : "Salue brièvement le patient en une courte phrase chaleureuse au nom de LBF Private Hospital Tipaza et demande-lui comment tu peux l'aider.",
          mediaStream,
          inputCtx: preInputCtx,
          outputCtx: preOutputCtx,
        });
      } else {
        releasePreResources(mediaStream);
        startVoiceConversationTurn();
      }
    } catch {
      releasePreResources(null);
      startVoiceConversationTurn();
    }
  };

  const toggleVoiceMute = () => {
    const next = !voiceMuted;
    setVoiceMuted(next);
    liveSessionRef.current?.setMuted(next);
  };

  const isVoiceActive =
    voiceState === "connecting" ||
    voiceState === "listening" ||
    voiceState === "speaking";

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === "ar"
              ? "المساعد الذكي والصوتي — LBF"
              : "Concierge IA & Vocal — LBF"
          }
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-anthracite/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-md bg-ivory text-anthracite h-full shadow-2xl border-s border-taupe/25 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-anthracite text-ivory border-b border-white/10 space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center">
                    <LbfMonogramSvg className="w-5 h-5" color="#DDD0C3" />
                  </span>
                  <div>
                    <h2 className="heading-sans text-sm font-semibold text-ivory flex items-center gap-1.5">
                      <span>
                        {lang === "ar" ? "مساعد LBF الذكي" : "LBF Care"}
                      </span>
                      <Sparkles
                        className="w-3.5 h-3.5 text-wood"
                        strokeWidth={1.5}
                      />
                    </h2>
                    <p className="text-[11px] text-champagne/88">
                      {tab === "chat"
                        ? lang === "ar"
                          ? "حجز، توجيه ونتائج • متاح 24/24"
                          : "Réservation, Orientation & Accueil • 24h/24"
                        : lang === "ar"
                        ? "مساعدة صوتية مباشرة • سرية"
                        : "Assistance Vocale • Direct & Confidentiel"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-ivory flex items-center justify-center cursor-pointer transition-colors"
                  aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Mode Switcher: Message | Direct Voice */}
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
                  <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>
                    {lang === "ar" ? "المحادثة الفورية" : "Message"}
                  </span>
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
                  <AudioLines className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>
                    {lang === "ar" ? "المساعد الصوتي" : "Vocal Direct"}
                  </span>
                </button>
              </div>
            </div>

            {/* TAB 1: LBF Care Chat */}
            {tab === "chat" ? (
              <>
                <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
                  <div className="px-3.5 py-2.5 rounded-xl bg-white border border-taupe/20 text-[11px] text-ink-muted flex items-start gap-2">
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-mineral shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <span>
                      {lang === "ar"
                        ? "مساعد حجز وتوجيه طبي — في الحالات الاستعجالية القصوى اتصل فوراً بـ 0550 87 42 42."
                        : "Conciergerie, orientation & rendez-vous — En cas d'urgence vitale, appelez le 0550 87 42 42."}
                    </span>
                  </div>

                  {messages.map((msg) => {
                    const msgActions = msg.actions || [];
                    const hasExplicitBookingAction = msgActions.some(
                      (a) =>
                        a.type === "booking_confirmed" ||
                        a.type === "open_booking_modal"
                    );

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed ${
                            msg.role === "user"
                              ? "bg-anthracite text-ivory rounded-be-sm"
                              : "bg-white text-anthracite border border-taupe/20 rounded-bs-sm shadow-[0_2px_10px_rgba(27,31,38,0.03)]"
                          }`}
                        >
                          <FormattedChatContent
                            content={msg.content}
                            isUser={msg.role === "user"}
                          />
                        </div>

                        {/* Confirmed Booking Card(s) created directly by LBF Care */}
                        {msg.role === "assistant" &&
                          msgActions
                            .filter((a) => a.type === "booking_confirmed")
                            .map((act) =>
                              act.type === "booking_confirmed" ? (
                                <BookingConfirmationCard
                                  key={act.booking.reference}
                                  booking={act.booking}
                                  lang={lang}
                                />
                              ) : null
                            )}

                        {/* Interactive Action Pills */}
                        {msg.role === "assistant" &&
                          (msgActions.some(
                            (a) =>
                              a.type !== "booking_confirmed" &&
                              a.type !== "switch_language"
                          ) ||
                            (!hasExplicitBookingAction &&
                              msg.suggestedSpecialtyId)) && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {msgActions.map((act, idx) => {
                                if (act.type === "open_booking_modal") {
                                  return (
                                    <button
                                      key={`act-${idx}`}
                                      type="button"
                                      onClick={() => executeClientAction(act)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-wood text-white hover:bg-wood-dark text-[11px] font-medium transition-colors cursor-pointer"
                                    >
                                      <Calendar
                                        className="w-3.5 h-3.5"
                                        strokeWidth={1.6}
                                      />
                                      <span>
                                        {lang === "ar"
                                          ? act.labelAr
                                          : act.labelFr}
                                      </span>
                                    </button>
                                  );
                                }
                                if (act.type === "open_patient_portal") {
                                  return (
                                    <button
                                      key={`act-${idx}`}
                                      type="button"
                                      onClick={() => executeClientAction(act)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mineral text-white hover:bg-mineral-dark text-[11px] font-medium transition-colors cursor-pointer"
                                    >
                                      <FileCheck2
                                        className="w-3.5 h-3.5"
                                        strokeWidth={1.6}
                                      />
                                      <span>
                                        {lang === "ar"
                                          ? act.labelAr
                                          : act.labelFr}
                                      </span>
                                    </button>
                                  );
                                }
                                if (act.type === "navigate_to_section") {
                                  return (
                                    <button
                                      key={`act-${idx}`}
                                      type="button"
                                      onClick={() => executeClientAction(act)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-anthracite hover:text-ivory text-anthracite border border-taupe/25 text-[11px] font-medium transition-colors cursor-pointer"
                                    >
                                      <ArrowUpRight
                                        className="w-3.5 h-3.5"
                                        strokeWidth={1.6}
                                      />
                                      <span>
                                        {lang === "ar"
                                          ? act.labelAr
                                          : act.labelFr}
                                      </span>
                                    </button>
                                  );
                                }
                                if (act.type === "quick_contact") {
                                  const isExternal =
                                    act.channel === "maps" ||
                                    act.channel === "whatsapp";
                                  return (
                                    <a
                                      key={`act-${idx}`}
                                      href={act.href}
                                      target={isExternal ? "_blank" : undefined}
                                      rel={
                                        isExternal
                                          ? "noopener noreferrer"
                                          : undefined
                                      }
                                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${
                                        act.channel === "whatsapp"
                                          ? "bg-mineral text-white hover:bg-mineral-dark"
                                          : act.channel === "call_mobile"
                                          ? "bg-anthracite text-ivory hover:bg-anthracite-soft"
                                          : "bg-white text-anthracite border border-taupe/25 hover:border-wood"
                                      }`}
                                    >
                                      {act.channel === "maps" ? (
                                        <MapPin
                                          className="w-3.5 h-3.5"
                                          strokeWidth={1.6}
                                        />
                                      ) : act.channel === "whatsapp" ? (
                                        <MessageCircle
                                          className="w-3.5 h-3.5"
                                          strokeWidth={1.6}
                                        />
                                      ) : (
                                        <Phone
                                          className="w-3 h-3"
                                          strokeWidth={1.6}
                                        />
                                      )}
                                      <span>
                                        {lang === "ar"
                                          ? act.labelAr
                                          : act.labelFr}
                                      </span>
                                    </a>
                                  );
                                }
                                return null;
                              })}

                              {!hasExplicitBookingAction &&
                                msg.suggestedSpecialtyId && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onClose();
                                      onBookWithDoctor(
                                        msg.suggestedSpecialtyId!,
                                        undefined,
                                        msg.suggestedDoctorId
                                      );
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-wood/15 hover:bg-wood text-wood-dark hover:text-white border border-wood/30 text-[11px] font-medium transition-colors cursor-pointer"
                                  >
                                    <Calendar
                                      className="w-3 h-3"
                                      strokeWidth={1.5}
                                    />
                                    <span>
                                      {lang === "ar"
                                        ? "حجز موعد في هذا القسم"
                                        : "Réserver dans ce service"}
                                    </span>
                                  </button>
                                )}

                              {msg.suggestedSpecialtyId === "urgences" && (
                                <a
                                  href={HOSPITAL_INFO.phoneMobileHref}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emergency text-white text-[11px] font-medium"
                                  dir="ltr"
                                >
                                  <Phone className="w-3 h-3" strokeWidth={1.5} />
                                  <span>{HOSPITAL_INFO.phoneMobileDisplay}</span>
                                </a>
                              )}
                            </div>
                          )}
                      </div>
                    );
                  })}

                  {loading && (
                    <div className="flex items-center gap-2 text-xs text-taupe-dark px-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-wood-dark" />
                      <span>
                        {lang === "ar"
                          ? "جاري التنفيذ والإجابة..."
                          : "Traitement en cours..."}
                      </span>
                    </div>
                  )}

                  {messages.length <= 2 && !loading && (
                    <div className="pt-2 space-y-2">
                      <p className="text-[11px] font-medium text-taupe-dark">
                        {lang === "ar"
                          ? "طلبات سريعة :"
                          : "Actions rapides :"}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {quickPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendChatMessage(prompt)}
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-anthracite hover:text-ivory border border-taupe/25 text-xs text-anthracite transition-colors cursor-pointer text-start"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                {/* Chat Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChatMessage(input);
                  }}
                  className="p-4 bg-white border-t border-taupe/20 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      lang === "ar"
                        ? "اطلب حجزاً أو اسأل بأي لغة..."
                        : "Demandez un rendez-vous ou posez une question..."
                    }
                    className="flex-1 px-4 py-2.5 rounded-full bg-ivory border border-taupe/25 text-xs sm:text-sm text-anthracite placeholder:text-taupe focus:border-wood outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="w-10 h-10 rounded-full bg-anthracite hover:bg-anthracite-soft disabled:opacity-40 text-ivory flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    aria-label={lang === "ar" ? "إرسال" : "Envoyer"}
                  >
                    <Send
                      className="w-4 h-4 rtl:-scale-x-100"
                      strokeWidth={1.5}
                    />
                  </button>
                </form>
              </>
            ) : (
              /* TAB 2: LBF Care Voice Concierge */
              <div className="flex-1 bg-anthracite text-ivory flex flex-col justify-between p-6 overflow-y-auto">
                <div className="text-center space-y-2 pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/14 text-[11px] font-medium text-champagne">
                    <AudioLines
                      className="w-3.5 h-3.5 text-wood"
                      strokeWidth={1.5}
                    />
                    <span>
                      {lang === "ar"
                        ? "مساعد LBF الصوتي • مباشر"
                        : "LBF Care • Assistance Vocale"}
                    </span>
                  </span>
                  <h3 className="editorial-serif text-2xl sm:text-3xl text-ivory">
                    {lang === "ar"
                      ? "تحدّث مباشرة مع استقبال LBF"
                      : "Parlez en direct avec LBF"}
                  </h3>
                  <p className="text-xs text-ivory/70 max-w-xs mx-auto leading-relaxed">
                    {lang === "ar"
                      ? "اطلب حجز موعد، فتح نتائج التحاليل، أو اسأل بصوتك عن الأطباء والخدمات بالعربية أو الفرنسية."
                      : "Réservez à la voix, ouvrez vos résultats ou posez vos questions sur nos médecins et le Centre PMA."}
                  </p>
                </div>

                {/* Living Dual-Aura Acoustic Orb */}
                <div className="my-5 flex flex-col items-center justify-center gap-4">
                  <div className="relative flex items-center justify-center w-44 h-44">
                    <motion.div
                      animate={{
                        scale: isVoiceActive ? 1 + voiceVolume * 0.42 : 1,
                        opacity: isVoiceActive ? 0.52 : 0.2,
                      }}
                      transition={{ duration: 0.14 }}
                      className={`absolute inset-0 rounded-full blur-xl transition-colors duration-500 ${
                        voiceState === "listening"
                          ? "bg-gradient-to-tr from-mineral/80 via-[#4B7E84]/45 to-taupe/30"
                          : voiceState === "speaking"
                          ? "bg-gradient-to-tr from-wood/65 via-champagne/45 to-taupe/35"
                          : "bg-gradient-to-tr from-mineral/45 via-wood/35 to-champagne/25"
                      }`}
                    />
                    <motion.div
                      animate={{
                        scale: isVoiceActive ? 1 + voiceVolume * 0.2 : 1,
                      }}
                      transition={{ duration: 0.14 }}
                      className={`relative w-32 h-32 rounded-full border flex flex-col items-center justify-center gap-1.5 transition-all duration-300 ${
                        voiceState === "speaking"
                          ? "bg-gradient-to-br from-[#AA8C70] to-wood-dark border-champagne/60 shadow-[0_0_45px_rgba(156,126,99,0.36)]"
                          : voiceState === "listening"
                          ? "bg-gradient-to-br from-mineral to-mineral-dark border-[#7AB3B8]/60 shadow-[0_0_45px_rgba(45,76,80,0.48)]"
                          : "bg-anthracite-soft border-white/15 shadow-[0_0_32px_rgba(27,31,38,0.38)]"
                      }`}
                    >
                      {voiceState === "connecting" ? (
                        <Loader2 className="w-8 h-8 text-wood animate-spin" />
                      ) : (
                        <Mic
                          className={`w-8 h-8 ${
                            voiceMuted
                              ? "text-red-300"
                              : isVoiceActive
                              ? "text-ivory"
                              : "text-champagne"
                          }`}
                          strokeWidth={1.5}
                        />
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
                            ? "أستمع إليك..."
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
                    <p className="text-[11px] text-center text-champagne/88 bg-white/6 border border-white/10 rounded-xl px-3.5 py-2 max-w-xs leading-relaxed">
                      {voiceStatusNote}
                    </p>
                  )}

                  {voiceBooking && (
                    <BookingConfirmationCard
                      booking={voiceBooking}
                      lang={lang}
                      dark
                    />
                  )}

                  {/* Live Transcripts Box */}
                  {voiceTranscripts.length > 0 && (
                    <div className="w-full max-h-36 overflow-y-auto space-y-2 px-1">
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

                {/* Voice Action Controls */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-center gap-3">
                    {!isVoiceActive ? (
                      <button
                        type="button"
                        onClick={startVoiceCall}
                        className="btn-lbf-gold inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-medium cursor-pointer"
                      >
                        <Mic className="w-4 h-4" strokeWidth={1.5} />
                        <span>
                          {lang === "ar"
                            ? "بدء المحادثة الصوتية"
                            : "Démarrer la session vocale"}
                        </span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={toggleVoiceMute}
                          className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                            voiceMuted
                              ? "bg-red-500/20 border-red-400/50 text-red-200"
                              : "bg-white/10 border-white/20 text-ivory hover:bg-white/18"
                          }`}
                          aria-label={voiceMuted ? "Unmute" : "Mute"}
                        >
                          {voiceMuted ? (
                            <MicOff className="w-5 h-5" strokeWidth={1.5} />
                          ) : (
                            <Mic className="w-5 h-5" strokeWidth={1.5} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={stopVoiceSession}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emergency hover:bg-red-700 text-white text-sm font-medium transition-colors cursor-pointer"
                        >
                          <PhoneOff className="w-4 h-4" strokeWidth={1.5} />
                          <span>{lang === "ar" ? "إنهاء" : "Terminer"}</span>
                        </button>
                      </>
                    )}
                  </div>

                  <p className="text-[11px] text-center text-ivory/50">
                    {lang === "ar"
                      ? "تشفير مباشر عبر الرموز المؤقتة — لا يتم حفظ التسجيلات الصوتية."
                      : "Connexion sécurisée par jeton éphémère — aucun enregistrement conservé."}
                  </p>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
