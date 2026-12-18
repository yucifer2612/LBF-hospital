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
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HOSPITAL_INFO, type SpecialtyId } from "@/data/hospitalData";
import {
  GeminiLiveAudioSession,
  type LiveConnectionState,
} from "@/lib/geminiLiveClient";
import { LbfMonogramSvg } from "./LbfLogo";
import { acquireScrollLock, releaseScrollLock } from "./MotionPrimitives";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedSpecialtyId?: SpecialtyId;
  suggestedDoctorId?: string;
}

interface AiConciergeWidgetProps {
  open: boolean;
  initialTab?: "chat" | "voice";
  onClose: () => void;
  onBookWithDoctor: (specialtyId: SpecialtyId, doctorId?: string) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function AiConciergeWidget({
  open,
  initialTab = "chat",
  onClose,
  onBookWithDoctor,
}: AiConciergeWidgetProps) {
  const { lang, isRtl } = useLanguage();
  const [tab, setTab] = useState<"chat" | "voice">(initialTab);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatProvider, setChatProvider] = useState<"deepseek" | "concierge-local">(
    "deepseek"
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Voice Concierge state (Gemini 4 Live + Web Speech graceful fallback)
  const liveSessionRef = useRef<GeminiLiveAudioSession | null>(null);
  const speechRecRef = useRef<SpeechRecognitionInstance | null>(null);
  const [voiceState, setVoiceState] = useState<LiveConnectionState>("idle");
  const [voiceEngine, setVoiceEngine] = useState<"gemini-4-live" | "browser-fallback">(
    "gemini-4-live"
  );
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceVolume, setVoiceVolume] = useState(0);
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);
  const [voiceTranscripts, setVoiceTranscripts] = useState<
    { id: string; role: "user" | "assistant"; text: string }[]
  >([]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  // Seed or sync bilingual greeting seamlessly whenever language switches
  useEffect(() => {
    const greeting =
      lang === "ar"
        ? "مرحباً بك في المساعد الذكي للمؤسسة الاستشفائية الخاصة LBF تيبازة. يمكنني إرشادك نحو الطبيب المناسب، مواعيد الاستشارات، مركز PMA، السكانير والمخبر، أو مساعدتك في حجز موعدك."
        : "Bonjour et bienvenue au Concierge IA de LBF Private Hospital Tipaza. Je peux vous orienter vers nos spécialistes, le Centre PMA, le planning, le Scanner Siemens ou préparer votre rendez-vous.";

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

  const quickPrompts =
    lang === "ar"
      ? [
          "متى تُجرى استشارة أمراض الدم؟",
          "من هو طبيب التنظير الهضمي؟",
          "أريد معلومات عن مركز PMA",
          "هل تتوفر الولادة بدون ألم؟",
        ]
      : [
          "Quand a lieu l'hématologie ?",
          "Qui réalise la coloscopie & CPRE ?",
          "Parcours Centre PMA & Équipe",
          "Accouchement sans douleur (péridurale)",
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
        provider?: "deepseek" | "concierge-local";
        suggestedSpecialtyId?: SpecialtyId;
        suggestedDoctorId?: string;
      };

      if (data.provider) setChatProvider(data.provider);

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
          suggestedSpecialtyId: data.suggestedSpecialtyId,
          suggestedDoctorId: data.suggestedDoctorId,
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
              ? "تعذّر الاتصال مؤقتاً. يمكنك الاتصال مباشرة بالاستقبال 24/24 على 0550 87 42 42."
              : "Connexion temporairement indisponible. Appelez directement l'accueil 24/24h au 0550 87 42 42.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fallback browser speech-to-speech powered by /api/chat when GEMINI_API_KEY is not yet configured
  const startBrowserVoiceFallback = useCallback(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceState("error");
      setVoiceStatusNote(
        lang === "ar"
          ? "أضف GEMINI_API_KEY في ملف .env.local لتفعيل Gemini 4 Live، أو استخدم المحادثة الكتابية."
          : "Ajoutez GEMINI_API_KEY dans .env.local pour activer Gemini 4 Live, ou utilisez le chat."
      );
      return;
    }

    setVoiceEngine("browser-fallback");
    setVoiceStatusNote(
      lang === "ar"
        ? "الوضع الصوتي التجريبي (أضف GEMINI_API_KEY في .env.local لتفعيل Gemini 4 Live المباشر)"
        : "Mode vocal démo actif (ajoutez GEMINI_API_KEY dans .env.local pour Gemini 4 Live)"
    );

    const rec = new SpeechRec();
    rec.lang = lang === "ar" ? "ar-DZ" : "fr-FR";
    rec.continuous = false;
    rec.interimResults = false;
    speechRecRef.current = rec;
    setVoiceState("listening");
    setVoiceVolume(0.35);

    rec.onresult = async (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
      if (!spoken) return;
      setVoiceTranscripts((prev) => [
        ...prev,
        { id: `vu-${Date.now()}`, role: "user", text: spoken },
      ]);
      setVoiceState("connecting");
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lang,
            messages: [{ role: "user", content: spoken }],
          }),
        });
        const data = (await res.json()) as { reply?: string };
        const replyText = data.reply || "";
        if (replyText) {
          setVoiceTranscripts((prev) => [
            ...prev,
            { id: `va-${Date.now()}`, role: "assistant", text: replyText },
          ]);
          if ("speechSynthesis" in window) {
            const utter = new SpeechSynthesisUtterance(replyText);
            utter.lang = lang === "ar" ? "ar-SA" : "fr-FR";
            utter.rate = 0.98;
            utter.onstart = () => {
              setVoiceState("speaking");
              setVoiceVolume(0.7);
            };
            utter.onend = () => {
              setVoiceState("idle");
              setVoiceVolume(0);
            };
            window.speechSynthesis.speak(utter);
          } else {
            setVoiceState("idle");
          }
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
  }, [lang]);

  const startVoiceCall = async () => {
    setVoiceStatusNote(null);
    setVoiceState("connecting");

    try {
      const tokenRes = await fetch("/api/gemini-live/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang }),
      });

      const tokenData = (await tokenRes.json()) as {
        configured?: boolean;
        token?: string;
        wsUrl?: string;
        model?: string;
        systemInstruction?: string;
      };

      if (
        tokenData.configured &&
        tokenData.token &&
        tokenData.wsUrl &&
        tokenData.model &&
        tokenData.systemInstruction
      ) {
        setVoiceEngine("gemini-4-live");
        const session = new GeminiLiveAudioSession({
          onStateChange: (s) => setVoiceState(s),
          onVolume: (v) => setVoiceVolume(v),
          onTranscript: (role, text) => {
            setVoiceTranscripts((prev) => [
              ...prev.slice(-12),
              { id: `${role}-${Date.now()}-${Math.random()}`, role, text },
            ]);
          },
          onError: (err) => {
            setVoiceStatusNote(
              err === "microphone_denied"
                ? lang === "ar"
                  ? "يرجى السماح للمتصفح باستخدام الميكروفون للتحدث مباشرة."
                  : "Veuillez autoriser l'accès au microphone dans votre navigateur."
                : lang === "ar"
                ? "تم التحويل تلقائياً للوضع الصوتي الاحتياطي."
                : "Basculement vers le mode vocal de secours."
            );
            if (err !== "microphone_denied") {
              startBrowserVoiceFallback();
            }
          },
        });
        liveSessionRef.current = session;
        await session.connect({
          wsUrl: tokenData.wsUrl,
          token: tokenData.token,
          model: tokenData.model,
          systemInstruction: tokenData.systemInstruction,
        });
      } else {
        // Key not configured yet -> smoothly use browser voice + /api/chat
        startBrowserVoiceFallback();
      }
    } catch {
      startBrowserVoiceFallback();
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
                        {lang === "ar" ? "مساعد LBF الذكي" : "Concierge IA LBF"}
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                    </h2>
                    <p className="text-[11px] text-champagne/88">
                      {tab === "chat"
                        ? chatProvider === "deepseek"
                          ? "DeepSeek AI • 24/7"
                          : lang === "ar"
                          ? "دليل LBF الفوري • جاهز لـ DeepSeek API"
                          : "Concierge LBF • Prêt pour DeepSeek API"
                        : voiceEngine === "gemini-4-live"
                        ? "Gemini 4 Live • Audio Temps Réel"
                        : lang === "ar"
                        ? "وضع صوتي تجريبي • جاهز لـ Gemini 4 Live"
                        : "Mode Vocal • Prêt pour Gemini 4 Live"}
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

              {/* Mode Switcher: DeepSeek Chat | Gemini 4 Live Voice */}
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
                    {lang === "ar" ? "محادثة DeepSeek" : "Chat DeepSeek"}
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
                    {lang === "ar" ? "صوتي Gemini 4 Live" : "Vocal Gemini 4 Live"}
                  </span>
                </button>
              </div>
            </div>

            {/* TAB 1: DeepSeek AI Chat */}
            {tab === "chat" ? (
              <>
                <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
                  {/* Medical Safety Notice */}
                  <div className="px-3.5 py-2.5 rounded-xl bg-white border border-taupe/20 text-[11px] text-ink-muted flex items-start gap-2">
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-mineral shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <span>
                      {lang === "ar"
                        ? "مساعد توجيهي ومعلوماتي فقط — في حالة الطوارئ اتصل فوراً بـ 0550 87 42 42."
                        : "Orientation & informations uniquement — En cas d'urgence vitale, appelez le 0550 87 42 42."}
                    </span>
                  </div>

                  {/* Message Thread */}
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                          msg.role === "user"
                            ? "bg-anthracite text-ivory rounded-be-sm"
                            : "bg-white text-anthracite border border-taupe/20 rounded-bs-sm shadow-[0_2px_10px_rgba(27,31,38,0.03)]"
                        }`}
                      >
                        {msg.content}
                      </div>

                      {msg.role === "assistant" && msg.suggestedSpecialtyId && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onBookWithDoctor(
                                msg.suggestedSpecialtyId!,
                                msg.suggestedDoctorId
                              );
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-wood/15 hover:bg-wood text-wood-dark hover:text-white border border-wood/30 text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            <Calendar className="w-3 h-3" strokeWidth={1.5} />
                            <span>
                              {lang === "ar"
                                ? "حجز موعد في هذا القسم"
                                : "Réserver dans ce service"}
                            </span>
                          </button>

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
                  ))}

                  {loading && (
                    <div className="flex items-center gap-2 text-xs text-taupe-dark px-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-wood-dark" />
                      <span>
                        {lang === "ar" ? "جاري التحقق والإجابة..." : "Réponse en cours..."}
                      </span>
                    </div>
                  )}

                  {/* Quick Suggestions when conversation is fresh */}
                  {messages.length <= 2 && !loading && (
                    <div className="pt-2 space-y-2">
                      <p className="text-[11px] font-medium text-taupe-dark">
                        {lang === "ar" ? "أسئلة مقترحة :" : "Questions fréquentes :"}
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
                        ? "اكتب سؤالك بالعربية أو الفرنسية..."
                        : "Posez votre question (FR / AR)..."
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
              /* TAB 2: Gemini 4 Live Voice Concierge */
              <div className="flex-1 bg-anthracite text-ivory flex flex-col justify-between p-6 overflow-y-auto">
                <div className="text-center space-y-2 pt-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/14 text-[11px] font-medium text-champagne">
                    <AudioLines className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                    <span>Gemini 4 Live • Voice Concierge</span>
                  </span>
                  <h3 className="editorial-serif text-2xl sm:text-3xl text-ivory">
                    {lang === "ar"
                      ? "تحدّث مباشرة مع استقبال LBF"
                      : "Parlez en direct avec LBF"}
                  </h3>
                  <p className="text-xs text-ivory/70 max-w-xs mx-auto leading-relaxed">
                    {lang === "ar"
                      ? "اسأل بصوتك عن الأطباء، مركز PMA، السكانير أو مواعيد الاستشارات بالعربية أو الفرنسية."
                      : "Posez vos questions à voix haute sur nos médecins, le Centre PMA, le Scanner ou le planning en français ou en arabe."}
                  </p>
                </div>

                {/* Living Dual-Aura Acoustic Orb: Mineral Petrol Teal (Listening) & Champagne Bronze (Speaking) */}
                <div className="my-6 flex flex-col items-center justify-center gap-5">
                  <div className="relative flex items-center justify-center w-44 h-44">
                    {/* Dynamic outer acoustic aura */}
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

                  {/* Live Transcripts Box */}
                  {voiceTranscripts.length > 0 && (
                    <div className="w-full max-h-40 overflow-y-auto space-y-2 px-1">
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
