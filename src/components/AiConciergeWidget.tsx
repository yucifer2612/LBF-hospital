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
  Phone,
  Loader2,
  ShieldCheck,
  MessageCircle,
  MapPin,
  FileCheck2,
  ArrowUpRight,
  Minimize2,
  Maximize2,
  RotateCcw,
  BookmarkCheck,
  ArrowLeft,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  HOSPITAL_INFO,
  SPECIALTIES,
  type DayKey,
  type SpecialtyId,
} from "@/data/hospitalData";
import {
  GeminiLiveAudioSession,
  type LiveConnectionState,
  type LiveToolCall,
} from "@/lib/geminiLiveClient";
import {
  SECTION_LABELS,
  buildConfirmedBooking,
  normalizeDayKey,
  normalizeSectionId,
  normalizeSpecialtyId,
  resolveDoctorMatch,
  type ChatDoctorCardItem,
  type ChatScheduleSlotItem,
  type ConciergeClientAction,
  type ConciergeSectionId,
  type ConfirmedAiBooking,
  type LiveBookingPatch,
} from "@/lib/conciergeActions";
import {
  BookingConfirmationCard,
  InlineDoctorCards,
  InlineQuickBookingCard,
  InlineScheduleCard,
} from "./ChatActionCards";
import { LbfMonogramSvg } from "./LbfLogo";
import {
  APPLE_EASE,
  acquireScrollLock,
  releaseScrollLock,
} from "./MotionPrimitives";

const SAVED_BOOKINGS_KEY = "lbf-care-bookings-v1";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: ConciergeClientAction[];
  suggestedReplies?: string[];
  suggestedSpecialtyId?: SpecialtyId;
  suggestedDoctorId?: string;
}

interface VoiceDraftState {
  specialtyId?: SpecialtyId;
  doctorId?: string;
  doctorName?: string;
  day?: DayKey;
  preferredDayText?: string;
  period?: "morning" | "afternoon";
  specificSlot?: string;
  patientName?: string;
  patientPhone?: string;
  notes?: string;
  urgent?: boolean;
}

function loadSavedBookings(): ConfirmedAiBooking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_BOOKINGS_KEY);
    return raw ? (JSON.parse(raw) as ConfirmedAiBooking[]) : [];
  } catch {
    return [];
  }
}

function persistSavedBookings(list: ConfirmedAiBooking[]) {
  try {
    window.localStorage.setItem(SAVED_BOOKINGS_KEY, JSON.stringify(list));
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

interface AiConciergeWidgetProps {
  open: boolean;
  initialTab?: "chat" | "voice";
  onClose: () => void;
  onExpand: (targetTab: "chat" | "voice") => void;
  onBookWithDoctor: (
    specialtyId?: SpecialtyId,
    day?: DayKey,
    doctorId?: string,
    note?: string
  ) => void;
  onLiveBookingPatch: (patch: Omit<LiveBookingPatch, "seq">) => void;
  onOpenPortal: (autoDemo?: boolean) => void;
  onCloseActiveModals: () => void;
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
  onExpand,
  onBookWithDoctor,
  onLiveBookingPatch,
  onOpenPortal,
  onCloseActiveModals,
  onNavigateSection,
}: AiConciergeWidgetProps) {
  const { lang, isRtl, setLang } = useLanguage();
  const [tab, setTab] = useState<"chat" | "voice">(initialTab);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [savedBookings, setSavedBookings] = useState<ConfirmedAiBooking[]>([]);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [chatDocked, setChatDocked] = useState(false);
  const [chatDockLabel, setChatDockLabel] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Persistent LBF Care Voice Co-Pilot state (stays LIVE even when drawer docks into top Dynamic Pill!)
  const liveSessionRef = useRef<GeminiLiveAudioSession | null>(null);
  const speechRecRef = useRef<SpeechRecognitionInstance | null>(null);
  const activeVoiceTurnClosedRef = useRef<boolean>(true);
  const voiceDraftRef = useRef<VoiceDraftState>({});
  const [voiceState, setVoiceState] = useState<LiveConnectionState>("idle");
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceVolume, setVoiceVolume] = useState(0);
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);
  const [voiceActionLabel, setVoiceActionLabel] = useState<string | null>(null);
  const [voiceBooking, setVoiceBooking] = useState<ConfirmedAiBooking | null>(
    null
  );
  const [voiceTranscripts, setVoiceTranscripts] = useState<
    { id: string; role: "user" | "assistant"; text: string }[]
  >([]);

  const isVoiceActive =
    voiceState === "connecting" ||
    voiceState === "listening" ||
    voiceState === "speaking";

  useEffect(() => {
    setSavedBookings(loadSavedBookings());
  }, []);

  const recordConfirmedBooking = useCallback(
    (
      booking: ConfirmedAiBooking,
      source: "lbf_care_chat" | "lbf_care_voice" = "lbf_care_chat"
    ) => {
      setSavedBookings((prev) => {
        const next = [
          booking,
          ...prev.filter((b) => b.reference !== booking.reference),
        ].slice(0, 10);
        persistSavedBookings(next);
        return next;
      });

      // Push live booking straight into /admin Reception & Doctor queues
      void fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: booking.reference,
          specialtyId: booking.specialtyId,
          doctorId: booking.doctorId,
          doctorName: booking.doctorName,
          preferredDay: booking.preferredDay,
          timeSlot: booking.timeSlot,
          patientName: booking.patientName,
          patientPhone: booking.patientPhone,
          notes: booking.notes,
          isUrgent: booking.isUrgent,
          source,
        }),
      }).catch(() => {});

      try {
        if (typeof BroadcastChannel !== "undefined") {
          const ch = new BroadcastChannel("lbf-hospital-sync");
          ch.postMessage({
            type: "new_public_booking",
            reference: booking.reference,
          });
          ch.close();
        }
      } catch {
        // Ignore
      }
    },
    []
  );

  const removeSavedBooking = useCallback((reference: string) => {
    setSavedBookings((prev) => {
      const next = prev.filter((b) => b.reference !== reference);
      persistSavedBookings(next);
      return next;
    });
  }, []);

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

  // Sync requested tab ONLY on drawer open transition (never overrides manual tab switches)
  const prevOpenRef = useRef(false);
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setTab(isVoiceActive ? "voice" : initialTab);
      setChatDocked(false);
    }
    prevOpenRef.current = open;
  }, [initialTab, open, isVoiceActive]);

  const buildWelcomeGreeting = useCallback(
    (targetLang: "fr" | "ar") =>
      targetLang === "ar"
        ? "مرحباً بك في مساعد LBF الذكي. يمكنني فتح بطاقة حجز سريعة داخل المحادثة، عرض أطبائنا وجدول الاستشارات بالصور والمواعيد، أو فتح نتائج تحاليلك بنقرة واحدة."
        : "Bonjour et bienvenue sur LBF Care. Je peux réserver votre rendez-vous directement dans cette discussion, vous présenter nos spécialistes et le planning interactif, ou ouvrir vos résultats en un clic.",
    []
  );

  useEffect(() => {
    const greeting = buildWelcomeGreeting(lang);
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
  }, [open, lang, buildWelcomeGreeting]);

  useEffect(() => {
    if (!open) return;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, showMyBookings]);

  const resetChatConversation = () => {
    setShowMyBookings(false);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: buildWelcomeGreeting(lang),
      },
    ]);
  };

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
    voiceDraftRef.current = {};
    setVoiceState("idle");
    setVoiceVolume(0);
    setVoiceMuted(false);
    setVoiceActionLabel(null);
  }, []);

  useEffect(() => {
    return () => {
      stopVoiceSession();
    };
  }, [stopVoiceSession]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  // Spawn an inline pre-filled Quick-Reserve widget directly in the chat thread
  const spawnInlineBookingWidget = useCallback(
    (opts: {
      specialtyId?: SpecialtyId;
      day?: DayKey;
      doctorId?: string;
      doctorName?: string;
      note?: string;
    }) => {
      const specName = opts.specialtyId
        ? lang === "ar"
          ? SPECIALTIES[opts.specialtyId].name.ar
          : SPECIALTIES[opts.specialtyId].name.fr
        : "";
      setShowMyBookings(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `inline-bk-${Date.now()}`,
          role: "assistant",
          content:
            lang === "ar"
              ? `جهّزت لك بطاقة الحجز السريع${specName ? ` لقسم ${specName}` : ""}${opts.doctorName ? ` (${opts.doctorName})` : ""}. أكمل اسمك ورقمك لتأكيد الموعد فوراً:`
              : `Voici votre carte de réservation rapide${specName ? ` pour ${specName}` : ""}${opts.doctorName ? ` (${opts.doctorName})` : ""}. Complétez simplement votre nom et numéro :`,
          actions: [
            {
              type: "inline_booking_widget",
              specialtyId: opts.specialtyId,
              day: opts.day,
              doctorId: opts.doctorId,
              doctorName: opts.doctorName,
              note: opts.note,
            },
          ],
        },
      ]);
    },
    [lang]
  );

  const executeClientAction = useCallback(
    (action: ConciergeClientAction, fromAuto = false) => {
      switch (action.type) {
        case "booking_confirmed":
          recordConfirmedBooking(action.booking);
          break;
        case "switch_language":
          setLang(action.targetLang);
          break;
        case "open_booking_modal":
          if (!fromAuto || action.autoExecute) {
            setChatDockLabel(
              lang === "ar" ? "العودة للمحادثة" : "Reprendre la discussion"
            );
            setChatDocked(true);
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
            setChatDockLabel(
              lang === "ar" ? "العودة للمحادثة" : "Reprendre la discussion"
            );
            setChatDocked(true);
            onClose();
            window.setTimeout(
              () => onOpenPortal(Boolean(action.autoDemoUnlock)),
              120
            );
          }
          break;
        case "navigate_to_section":
          if (!fromAuto || action.autoExecute) {
            setChatDockLabel(
              lang === "ar"
                ? SECTION_LABELS[action.sectionId].ar
                : SECTION_LABELS[action.sectionId].fr
            );
            setChatDocked(true);
            onNavigateSection(action.sectionId);
          }
          break;
        default:
          break;
      }
    },
    [
      lang,
      onBookWithDoctor,
      onClose,
      onNavigateSection,
      onOpenPortal,
      recordConfirmedBooking,
      setLang,
    ]
  );

  // Persistent Live Voice Co-Pilot Tool Handler
  const handleVoiceToolCall = useCallback(
    (call: LiveToolCall): Record<string, unknown> => {
      const args = call.args || {};

      if (
        call.name === "open_booking_modal" ||
        call.name === "update_booking_form" ||
        call.name === "create_appointment"
      ) {
        const prev = voiceDraftRef.current;
        const specId =
          normalizeSpecialtyId(
            typeof args.specialtyId === "string" ? args.specialtyId : undefined
          ) || prev.specialtyId;
        const day =
          normalizeDayKey(
            typeof args.preferredDay === "string"
              ? args.preferredDay
              : undefined
          ) || prev.day;
        const preferredDayText =
          typeof args.preferredDay === "string" && args.preferredDay.trim()
            ? args.preferredDay.trim()
            : prev.preferredDayText;
        const doc =
          typeof args.doctorName === "string" && args.doctorName.trim()
            ? resolveDoctorMatch(args.doctorName, specId)
            : undefined;
        const period: "morning" | "afternoon" | undefined =
          typeof args.timeSlot === "string" && args.timeSlot.trim()
            ? /(after|soir|après|apres|مساء)/i.test(args.timeSlot)
              ? "afternoon"
              : "morning"
            : prev.period;
        const specificSlot =
          typeof args.specificSlot === "string" && args.specificSlot.trim()
            ? args.specificSlot.trim()
            : prev.specificSlot;
        const patientName =
          typeof args.patientName === "string" && args.patientName.trim()
            ? args.patientName.trim()
            : prev.patientName;
        const patientPhone =
          typeof args.patientPhone === "string" && args.patientPhone.trim()
            ? args.patientPhone.trim()
            : prev.patientPhone;
        const notes =
          typeof args.notes === "string" && args.notes.trim()
            ? args.notes.trim()
            : prev.notes;
        const urgent =
          typeof args.isUrgent === "boolean" ? args.isUrgent : prev.urgent;

        const merged: VoiceDraftState = {
          specialtyId: specId,
          doctorId: doc?.id || prev.doctorId,
          doctorName: doc?.name || prev.doctorName,
          day,
          preferredDayText,
          period,
          specificSlot,
          patientName,
          patientPhone,
          notes,
          urgent,
        };
        voiceDraftRef.current = merged;

        const hasCoreDetails = Boolean(
          merged.specialtyId && merged.patientName && merged.patientPhone
        );
        const shouldConfirm =
          hasCoreDetails &&
          (call.name === "create_appointment" || Boolean(args.confirmNow));

        onClose();

        if (shouldConfirm) {
          const booking = buildConfirmedBooking({
            specialtyId: merged.specialtyId,
            doctorName: merged.doctorName,
            preferredDay: merged.preferredDayText || merged.day,
            timeSlot: merged.period || "morning",
            patientName: merged.patientName,
            patientPhone: merged.patientPhone,
            notes: merged.notes,
            isUrgent: merged.urgent,
          });
          recordConfirmedBooking(booking, "lbf_care_voice");
          setVoiceBooking(booking);
          setVoiceActionLabel(
            lang === "ar"
              ? `تم تأكيد الحجز • ${booking.reference}`
              : `RDV confirmé • ${booking.reference}`
          );

          window.setTimeout(() => {
            onLiveBookingPatch({
              specialtyId: merged.specialtyId,
              doctorId: merged.doctorId,
              day: merged.day,
              period: merged.period || "morning",
              specificSlot: merged.specificSlot,
              patientName: merged.patientName,
              patientPhone: merged.patientPhone,
              notes: merged.notes,
              urgent: merged.urgent,
              targetStep: 4,
              confirmNow: true,
              reference: booking.reference,
            });
          }, 90);

          return {
            ok: true,
            confirmed: true,
            reference: booking.reference,
            specialty: booking.specialtyFr,
            patientName: booking.patientName,
            voiceCallStillLive: true,
            instruction: `Booking confirmed on screen under reference ${booking.reference}. Announce the reference warmly and remind them they can tap WhatsApp or Calendar right on screen.`,
          };
        }

        const targetStep: 1 | 2 | 3 =
          merged.patientName ||
          merged.patientPhone ||
          (merged.specialtyId && (merged.day || merged.period))
            ? 3
            : merged.specialtyId
            ? 2
            : 1;

        const specLabel = merged.specialtyId
          ? lang === "ar"
            ? SPECIALTIES[merged.specialtyId].name.ar
            : SPECIALTIES[merged.specialtyId].name.fr
          : lang === "ar"
          ? "نموذج الحجز مفتوح"
          : "Formulaire ouvert";

        setVoiceActionLabel(specLabel);

        window.setTimeout(() => {
          onLiveBookingPatch({
            specialtyId: merged.specialtyId,
            doctorId: merged.doctorId,
            day: merged.day,
            period: merged.period,
            specificSlot: merged.specificSlot,
            patientName: merged.patientName,
            patientPhone: merged.patientPhone,
            notes: merged.notes,
            urgent: merged.urgent,
            targetStep,
          });
        }, 90);

        const missingFields = [
          !merged.specialtyId ? "specialtyId" : null,
          !merged.patientName ? "patientName" : null,
          !merged.patientPhone ? "patientPhone" : null,
        ].filter(Boolean);

        return {
          ok: true,
          modalOpen: true,
          currentStep: targetStep,
          filled: merged,
          missingFields,
          voiceCallStillLive: true,
          instruction:
            missingFields.length > 0
              ? `The booking form is open on screen and stays synced while you talk. Politely ask for: ${missingFields.join(", ")}.`
              : "All details are filled on screen. Ask if they want to confirm now, then call update_booking_form with confirmNow=true.",
        };
      }

      if (call.name === "open_patient_portal") {
        const autoDemo = Boolean(args.autoDemoUnlock);
        onClose();
        setVoiceActionLabel(
          lang === "ar" ? "فضاء المريض مفتوح" : "Espace Patient ouvert"
        );
        window.setTimeout(() => onOpenPortal(autoDemo), 100);
        return {
          ok: true,
          opened: "patient_portal",
          autoDemoUnlocked: autoDemo,
          demoCode: "LBF-2026-842",
          voiceCallStillLive: true,
        };
      }

      if (call.name === "navigate_to_section") {
        const sec = normalizeSectionId(
          typeof args.sectionId === "string" ? args.sectionId : undefined
        );
        if (sec) {
          setVoiceActionLabel(
            lang === "ar" ? SECTION_LABELS[sec].ar : SECTION_LABELS[sec].fr
          );
          onNavigateSection(sec);
          return {
            ok: true,
            navigatedTo: sec,
            voiceCallStillLive: true,
          };
        }
        return { ok: false, error: "section_not_found" };
      }

      if (call.name === "close_active_modal") {
        onCloseActiveModals();
        setVoiceActionLabel(
          lang === "ar" ? "تم إغلاق النافذة" : "Fenêtre fermée"
        );
        return { ok: true, closed: true, voiceCallStillLive: true };
      }

      if (call.name === "switch_language") {
        const targetLang: "fr" | "ar" = args.targetLang === "ar" ? "ar" : "fr";
        setLang(targetLang);
        setVoiceActionLabel(
          targetLang === "ar" ? "تم التبديل للعربية" : "Site en Français"
        );
        return { ok: true, language: targetLang, voiceCallStillLive: true };
      }

      return { ok: true, voiceCallStillLive: true };
    },
    [
      lang,
      onClose,
      onCloseActiveModals,
      onLiveBookingPatch,
      onNavigateSection,
      onOpenPortal,
      recordConfirmedBooking,
      setLang,
    ]
  );

  const quickPrompts =
    lang === "ar"
      ? [
          "أريد حجز موعد الآن",
          "جدول استشارات يوم الخميس",
          "من هو طبيب التنظير الهضمي؟",
          "افتح نموذج نتائج التحاليل التجريبي",
        ]
      : [
          "Je souhaite réserver un rendez-vous",
          "Voir le planning du jeudi",
          "Qui réalise la coloscopie ?",
          "Ouvrir l'aperçu démo des résultats",
        ];

  const sendChatMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setShowMyBookings(false);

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
        suggestedReplies?: string[];
        suggestedSpecialtyId?: SpecialtyId;
        suggestedDoctorId?: string;
      };

      const actions = Array.isArray(data.actions) ? data.actions : [];
      const suggestedReplies = Array.isArray(data.suggestedReplies)
        ? data.suggestedReplies
        : [];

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
          suggestedReplies,
          suggestedSpecialtyId: data.suggestedSpecialtyId,
          suggestedDoctorId: data.suggestedDoctorId,
        },
      ]);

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
    setVoiceActionLabel(null);
    setChatDocked(false);
    voiceDraftRef.current = {};
    setVoiceState("connecting");
    activeVoiceTurnClosedRef.current = true;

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

  const latestCaption =
    voiceActionLabel ||
    (voiceTranscripts.length > 0
      ? voiceTranscripts[voiceTranscripts.length - 1].text
      : null);

  return (
    <>
      {/* 1. FLOATING DYNAMIC VOICE PILL (Active Voice Co-Pilot stays LIVE above modals) */}
      <AnimatePresence>
        {!open && isVoiceActive && (
          <motion.div
            initial={{ opacity: 0, y: -28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.94 }}
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            className="fixed top-3 inset-x-0 z-[80] flex justify-center px-3 pointer-events-none"
          >
            <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3 ps-2.5 pe-2 py-2 rounded-full bg-anthracite/95 backdrop-blur-xl text-ivory border border-champagne/28 shadow-[0_14px_40px_rgba(14,17,22,0.48)] max-w-[min(94vw,440px)]">
              <button
                type="button"
                onClick={() => onExpand("voice")}
                className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer group"
                aria-label={
                  lang === "ar"
                    ? "توسيع المحادثة الصوتية"
                    : "Agrandir la session vocale"
                }
              >
                <span className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                  <motion.span
                    animate={{
                      scale: 1 + voiceVolume * 0.45,
                      opacity: voiceMuted ? 0.15 : 0.6,
                    }}
                    transition={{ duration: 0.14 }}
                    className={`absolute inset-0 rounded-full blur-sm ${
                      voiceState === "speaking" ? "bg-wood" : "bg-mineral"
                    }`}
                  />
                  <span
                    className={`relative w-8 h-8 rounded-full flex items-center justify-center border ${
                      voiceMuted
                        ? "bg-red-500/20 border-red-400/50 text-red-200"
                        : voiceState === "speaking"
                        ? "bg-gradient-to-br from-[#AA8C70] to-wood-dark border-champagne/60 text-ivory"
                        : "bg-gradient-to-br from-mineral to-mineral-dark border-[#7AB3B8]/60 text-ivory"
                    }`}
                  >
                    {voiceState === "connecting" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <AudioLines className="w-4 h-4" strokeWidth={1.6} />
                    )}
                  </span>
                </span>

                <div className="min-w-0 pe-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold tracking-wide text-champagne">
                      {lang === "ar" ? "مساعد LBF المباشر" : "LBF Care • Direct"}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        voiceMuted
                          ? "bg-red-400"
                          : voiceState === "speaking"
                          ? "bg-wood animate-pulse"
                          : "bg-[#7AB3B8] animate-pulse"
                      }`}
                    />
                  </div>
                  <p className="text-[11px] text-ivory/80 truncate max-w-[160px] sm:max-w-[220px]">
                    {voiceMuted
                      ? lang === "ar"
                        ? "الميكروفون مكتوم"
                        : "Micro coupé"
                      : latestCaption ||
                        (voiceState === "speaking"
                          ? lang === "ar"
                            ? "يتحدث معك الآن..."
                            : "En train de parler..."
                          : lang === "ar"
                          ? "أستمع إليك — تحدّث بحرية"
                          : "À l'écoute — parlez librement")}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={toggleVoiceMute}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    voiceMuted
                      ? "bg-red-500/25 border-red-400/50 text-red-200"
                      : "bg-white/10 border-white/15 text-ivory hover:bg-white/18"
                  }`}
                  aria-label={voiceMuted ? "Unmute" : "Mute"}
                >
                  {voiceMuted ? (
                    <MicOff className="w-3.5 h-3.5" strokeWidth={1.6} />
                  ) : (
                    <Mic className="w-3.5 h-3.5" strokeWidth={1.6} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onExpand("voice")}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-ivory flex items-center justify-center transition-colors cursor-pointer"
                  aria-label={lang === "ar" ? "توسيع" : "Agrandir"}
                >
                  <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>

                <button
                  type="button"
                  onClick={stopVoiceSession}
                  className="w-8 h-8 rounded-full bg-emergency hover:bg-red-700 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label={lang === "ar" ? "إنهاء الاتصال" : "Raccrocher"}
                >
                  <PhoneOff className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. DOCKED CHAT RETURN PILL (Appears when Chat navigates to a section/modal so user can return in 1 tap!) */}
      <AnimatePresence>
        {!open && !isVoiceActive && chatDocked && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.94 }}
            transition={{ duration: 0.24, ease: APPLE_EASE }}
            className="fixed top-3 inset-x-0 z-[75] flex justify-center px-3 pointer-events-none"
          >
            <div className="pointer-events-auto flex items-center gap-2 ps-3 pe-2 py-1.5 rounded-full bg-anthracite/94 backdrop-blur-xl text-ivory border border-champagne/25 shadow-[0_12px_34px_rgba(14,17,22,0.38)]">
              <button
                type="button"
                onClick={() => {
                  setChatDocked(false);
                  onExpand("chat");
                }}
                className="flex items-center gap-2 text-xs font-medium cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-wood/25 border border-wood/45 flex items-center justify-center">
                  <MessageSquare
                    className="w-3 h-3 text-champagne"
                    strokeWidth={1.6}
                  />
                </span>
                <span className="text-champagne font-semibold">LBF Care</span>
                <span className="text-ivory/80 text-[11px] max-w-[160px] truncate">
                  •{" "}
                  {chatDockLabel ||
                    (lang === "ar"
                      ? "العودة للمحادثة"
                      : "Reprendre la discussion")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setChatDocked(false)}
                className="w-7 h-7 rounded-full hover:bg-white/15 text-ivory/75 hover:text-ivory flex items-center justify-center cursor-pointer transition-colors"
                aria-label={lang === "ar" ? "إخفاء" : "Fermer"}
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. FULL CONCIERGE DRAWER */}
      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 h-[100dvh] z-50 flex justify-end overflow-hidden overscroll-none"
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
              className="fixed inset-0 bg-anthracite/60 backdrop-blur-xs touch-none overscroll-none"
            />

            <motion.aside
              initial={{ x: isRtl ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "-100%" : "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 w-full max-w-md bg-ivory text-anthracite h-full shadow-2xl border-s border-taupe/25 flex flex-col overflow-hidden overscroll-none"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-anthracite text-ivory border-b border-white/10 space-y-3.5 shrink-0 touch-none">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center shrink-0">
                      <LbfMonogramSvg className="w-5 h-5" color="#DDD0C3" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="heading-sans text-sm font-semibold text-ivory flex items-center gap-1.5">
                        <span className="truncate">
                          {lang === "ar" ? "مساعد LBF الذكي" : "LBF Care"}
                        </span>
                        <Sparkles
                          className="w-3.5 h-3.5 text-wood shrink-0"
                          strokeWidth={1.5}
                        />
                      </h2>
                      <p className="text-[11px] text-champagne/88 truncate">
                        {tab === "chat"
                          ? lang === "ar"
                            ? "حجز فوري، أطباء ونتائج • 24/24"
                            : "Réservation Express, Médecins & Accueil"
                          : isVoiceActive
                          ? lang === "ar"
                            ? "الاتصال مستمر حتى عند التصفح والحجز"
                            : "Appel actif même pendant votre navigation"
                          : lang === "ar"
                          ? "مساعدة صوتية مباشرة • سرية"
                          : "Assistance Vocale • Direct & Confidentiel"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {tab === "chat" && savedBookings.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowMyBookings((p) => !p)}
                        className={`h-8 px-2.5 rounded-full border text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          showMyBookings
                            ? "bg-mineral border-[#7AB3B8]/50 text-white"
                            : "bg-white/10 hover:bg-white/18 border-white/15 text-champagne"
                        }`}
                      >
                        <BookmarkCheck
                          className="w-3.5 h-3.5"
                          strokeWidth={1.6}
                        />
                        <span>
                          {lang === "ar"
                            ? `حجوزاتي (${savedBookings.length})`
                            : `RDV (${savedBookings.length})`}
                        </span>
                      </button>
                    )}

                    {tab === "chat" && messages.length > 2 && !showMyBookings && (
                      <button
                        type="button"
                        onClick={resetChatConversation}
                        title={
                          lang === "ar" ? "محادثة جديدة" : "Nouvelle discussion"
                        }
                        className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/18 text-ivory/80 hover:text-ivory flex items-center justify-center cursor-pointer transition-colors"
                        aria-label={
                          lang === "ar" ? "محادثة جديدة" : "Nouvelle discussion"
                        }
                      >
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </button>
                    )}

                    {isVoiceActive && (
                      <button
                        type="button"
                        onClick={onClose}
                        title={
                          lang === "ar"
                            ? "تصغير مع إبقاء الاتصال"
                            : "Réduire en gardant l'appel"
                        }
                        className="h-8 px-2.5 rounded-full bg-mineral/45 hover:bg-mineral/65 border border-[#7AB3B8]/40 text-ivory text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span className="hidden sm:inline">
                          {lang === "ar" ? "تصغير" : "Réduire"}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onClose}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-ivory flex items-center justify-center cursor-pointer transition-colors"
                      aria-label={lang === "ar" ? "إغلاق" : "Fermer"}
                    >
                      <X className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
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
                    onClick={() => {
                      setShowMyBookings(false);
                      setTab("voice");
                    }}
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

              {/* TAB 1: LBF Care Generative-UI Chat */}
              {tab === "chat" ? (
                showMyBookings ? (
                  /* SAVED BOOKINGS TRAY (Mes RDV / حجوزاتي) */
                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 py-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-1 border-b border-taupe/20">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-taupe-dark">
                        {lang === "ar"
                          ? "حجوزاتي المسجّلة"
                          : "Mes demandes enregistrées"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowMyBookings(false)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-mineral hover:text-wood-dark cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                        <span>
                          {lang === "ar" ? "العودة للمحادثة" : "Retour au chat"}
                        </span>
                      </button>
                    </div>

                    {savedBookings.length === 0 ? (
                      <p className="text-xs text-ink-muted py-6 text-center">
                        {lang === "ar"
                          ? "لا توجد حجوزات محفوظة حالياً."
                          : "Aucune demande de rendez-vous enregistrée."}
                      </p>
                    ) : (
                      savedBookings.map((bk) => (
                        <BookingConfirmationCard
                          key={bk.reference}
                          booking={bk}
                          lang={lang}
                          onDelete={() => removeSavedBooking(bk.reference)}
                        />
                      ))
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-4 py-5 space-y-4">
                      <div className="px-3.5 py-2.5 rounded-xl bg-white border border-taupe/20 text-[11px] text-ink-muted flex items-start gap-2">
                        <ShieldCheck
                          className="w-3.5 h-3.5 text-mineral shrink-0 mt-0.5"
                          strokeWidth={1.5}
                        />
                        <span>
                          {lang === "ar"
                            ? "حجز مباشر، أطباء ونتائج — للاستعجالات القصوى 24/24 اتصل بـ 0550 87 42 42."
                            : "Réservation express, médecins & résultats — Urgences vitales 24/24h : 0550 87 42 42."}
                        </span>
                      </div>

                      {messages.map((msg, msgIdx) => {
                        const isLastAssistant =
                          msg.role === "assistant" &&
                          msgIdx === messages.length - 1;
                        const msgActions = msg.actions || [];
                        const hasRichBookingCard = msgActions.some(
                          (a) =>
                            a.type === "booking_confirmed" ||
                            a.type === "inline_booking_widget" ||
                            a.type === "open_booking_modal" ||
                            a.type === "doctor_cards" ||
                            a.type === "schedule_card"
                        );

                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${
                              msg.role === "user" ? "items-end" : "items-start"
                            }`}
                          >
                            <div
                              className={`max-w-[92%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed ${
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

                            {/* GENERATIVE UI CARDS INSIDE CHAT BUBBLE */}
                            {msg.role === "assistant" &&
                              msgActions.map((act, idx) => {
                                if (act.type === "inline_booking_widget") {
                                  return (
                                    <InlineQuickBookingCard
                                      key={`ibk-${msg.id}-${idx}`}
                                      lang={lang}
                                      initialSpecialtyId={act.specialtyId}
                                      initialDay={act.day}
                                      initialTimeSlot={act.timeSlot}
                                      doctorName={act.doctorName}
                                      note={act.note}
                                      onConfirmed={(bk) => {
                                        recordConfirmedBooking(bk);
                                      }}
                                      onOpenFullCalendar={(spec, d, n) => {
                                        setChatDockLabel(
                                          lang === "ar"
                                            ? "العودة للمحادثة"
                                            : "Reprendre la discussion"
                                        );
                                        setChatDocked(true);
                                        onClose();
                                        window.setTimeout(
                                          () =>
                                            onBookWithDoctor(
                                              spec,
                                              d,
                                              act.doctorId,
                                              n
                                            ),
                                          120
                                        );
                                      }}
                                    />
                                  );
                                }

                                if (act.type === "booking_confirmed") {
                                  return (
                                    <BookingConfirmationCard
                                      key={act.booking.reference}
                                      booking={act.booking}
                                      lang={lang}
                                    />
                                  );
                                }

                                if (act.type === "schedule_card") {
                                  return (
                                    <InlineScheduleCard
                                      key={`sch-${msg.id}-${idx}`}
                                      lang={lang}
                                      titleFr={act.titleFr}
                                      titleAr={act.titleAr}
                                      slots={act.slots}
                                      onSelectSlot={(
                                        slot: ChatScheduleSlotItem
                                      ) => {
                                        spawnInlineBookingWidget({
                                          specialtyId: slot.specialtyId,
                                          day: slot.day,
                                        });
                                      }}
                                      onViewFullPlanning={() => {
                                        setChatDockLabel(
                                          lang === "ar"
                                            ? SECTION_LABELS.planning.ar
                                            : SECTION_LABELS.planning.fr
                                        );
                                        setChatDocked(true);
                                        onNavigateSection("planning");
                                      }}
                                    />
                                  );
                                }

                                if (act.type === "doctor_cards") {
                                  return (
                                    <InlineDoctorCards
                                      key={`doc-${msg.id}-${idx}`}
                                      lang={lang}
                                      doctors={act.doctors}
                                      onBookDoctor={(
                                        doc: ChatDoctorCardItem
                                      ) => {
                                        spawnInlineBookingWidget({
                                          specialtyId: doc.specialtyId,
                                          doctorId: doc.id,
                                          doctorName:
                                            lang === "ar"
                                              ? doc.nameAr
                                              : doc.nameFr,
                                        });
                                      }}
                                    />
                                  );
                                }

                                return null;
                              })}

                            {/* Interactive Action Pills */}
                            {msg.role === "assistant" &&
                              (msgActions.some(
                                (a) =>
                                  a.type === "open_booking_modal" ||
                                  a.type === "open_patient_portal" ||
                                  a.type === "navigate_to_section" ||
                                  a.type === "quick_contact"
                              ) ||
                                (!hasRichBookingCard &&
                                  msg.suggestedSpecialtyId)) && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {msgActions.map((act, idx) => {
                                    if (act.type === "open_booking_modal") {
                                      return (
                                        <button
                                          key={`act-${idx}`}
                                          type="button"
                                          onClick={() =>
                                            executeClientAction(act)
                                          }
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
                                          onClick={() =>
                                            executeClientAction(act)
                                          }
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
                                          onClick={() =>
                                            executeClientAction(act)
                                          }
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
                                          target={
                                            isExternal ? "_blank" : undefined
                                          }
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

                                  {!hasRichBookingCard &&
                                    msg.suggestedSpecialtyId && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          spawnInlineBookingWidget({
                                            specialtyId:
                                              msg.suggestedSpecialtyId!,
                                            doctorId: msg.suggestedDoctorId,
                                          })
                                        }
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-wood/15 hover:bg-wood text-wood-dark hover:text-white border border-wood/30 text-[11px] font-medium transition-colors cursor-pointer"
                                      >
                                        <Calendar
                                          className="w-3 h-3"
                                          strokeWidth={1.5}
                                        />
                                        <span>
                                          {lang === "ar"
                                            ? "حجز سريع في هذا القسم"
                                            : "Réservation express"}
                                        </span>
                                      </button>
                                    )}

                                  {msg.suggestedSpecialtyId === "urgences" && (
                                    <a
                                      href={HOSPITAL_INFO.phoneMobileHref}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emergency text-white text-[11px] font-medium"
                                      dir="ltr"
                                    >
                                      <Phone
                                        className="w-3 h-3"
                                        strokeWidth={1.5}
                                      />
                                      <span>
                                        {HOSPITAL_INFO.phoneMobileDisplay}
                                      </span>
                                    </a>
                                  )}
                                </div>
                              )}

                            {/* SMART CONTEXTUAL FOLLOW-UP CHIPS (on latest reply only) */}
                            {isLastAssistant &&
                              !loading &&
                              msg.suggestedReplies &&
                              msg.suggestedReplies.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {msg.suggestedReplies.map((chip) => (
                                    <button
                                      key={chip}
                                      type="button"
                                      onClick={() => sendChatMessage(chip)}
                                      className="px-3 py-1 rounded-full bg-ivory-warm hover:bg-anthracite hover:text-ivory border border-taupe/25 text-[11px] text-anthracite transition-colors cursor-pointer text-start"
                                    >
                                      {chip}
                                    </button>
                                  ))}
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

                      {messages.length <= 1 && !loading && (
                        <div className="pt-1 space-y-2">
                          <p className="text-[11px] font-medium text-taupe-dark">
                            {lang === "ar"
                              ? "ابدأ بنقرة واحدة :"
                              : "Actions instantanées :"}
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

                    {/* Chat Composer with 1-tap seamless switch to Live Voice */}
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
                        title={
                          lang === "ar"
                            ? "التحدث بالصوت مباشرة"
                            : "Passer en vocal direct"
                        }
                        aria-label={
                          lang === "ar"
                            ? "التحدث بالصوت مباشرة"
                            : "Passer en vocal direct"
                        }
                        className="w-9 h-9 rounded-full bg-ivory hover:bg-mineral hover:text-white border border-taupe/25 text-mineral flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <AudioLines className="w-4 h-4" strokeWidth={1.6} />
                      </button>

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
                )
              ) : (
                /* TAB 2: LBF Care Voice Co-Pilot */
                <div className="flex-1 min-h-0 bg-anthracite text-ivory flex flex-col justify-between p-6 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch]">
                  <div className="text-center space-y-2 pt-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/14 text-[11px] font-medium text-champagne">
                      <AudioLines
                        className="w-3.5 h-3.5 text-wood"
                        strokeWidth={1.5}
                      />
                      <span>
                        {lang === "ar"
                          ? "مساعد LBF الصوتي • مباشر ومستمر"
                          : "LBF Care • Co-Pilote Vocal Direct"}
                      </span>
                    </span>
                    <h3 className="editorial-serif text-2xl sm:text-3xl text-ivory">
                      {lang === "ar"
                        ? "تحدّث مباشرة مع استقبال LBF"
                        : "Parlez en direct avec LBF"}
                    </h3>
                    <p className="text-xs text-ivory/70 max-w-xs mx-auto leading-relaxed">
                      {lang === "ar"
                        ? "يبقى الاتصال الصوتي شغالاً في الأعلى حتى عندما يفتح لك الحجز، يملأ بياناتك أمامك، أو ينقلك عبر أقسام الموقع."
                        : "Votre appel reste actif en haut de l'écran pendant que j'ouvre votre réservation, remplis vos champs en direct ou vous guide sur le site."}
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
                            onClick={onClose}
                            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-ivory text-xs font-medium transition-colors cursor-pointer"
                          >
                            <Minimize2 className="w-4 h-4" strokeWidth={1.5} />
                            <span>
                              {lang === "ar" ? "تصفح أثناء المكالمة" : "Naviguer"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={stopVoiceSession}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emergency hover:bg-red-700 text-white text-sm font-medium transition-colors cursor-pointer"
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
    </>
  );
}
