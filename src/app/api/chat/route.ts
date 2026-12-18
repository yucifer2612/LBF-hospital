import { NextResponse } from "next/server";
import { HOSPITAL_INFO, SPECIALTIES } from "@/data/hospitalData";
import { loadHospitalSnapshot } from "@/lib/adminStore";
import type { ScheduleSlotOverride } from "@/lib/adminTypes";
import {
  buildLbfSystemPrompt,
  generateLocalConciergeReply,
} from "@/lib/hospitalKnowledge";
import {
  DEEPSEEK_CONCIERGE_TOOLS,
  SECTION_LABELS,
  buildConfirmedBooking,
  buildDoctorCards,
  computeSmartFollowUps,
  detectMessageLanguage,
  normalizeDayKey,
  normalizeSectionId,
  normalizeSpecialtyId,
  queryScheduleCardItems,
  resolveDoctorMatch,
  type ConciergeClientAction,
} from "@/lib/conciergeActions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

interface DeepSeekToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

interface DeepSeekResponseMessage {
  role: "assistant";
  content?: string | null;
  tool_calls?: DeepSeekToolCall[];
}

function sanitizeConciergeReply(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|[.,:;!?]|$)/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\*\*/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function executeConciergeTool(
  name: string,
  rawArgs: string,
  collectedActions: ConciergeClientAction[],
  scheduleOverrides?: Record<string, ScheduleSlotOverride>
): string {
  let args: Record<string, unknown> = {};
  try {
    args = rawArgs ? (JSON.parse(rawArgs) as Record<string, unknown>) : {};
  } catch {
    args = {};
  }

  switch (name) {
    case "show_booking_widget": {
      const specId = normalizeSpecialtyId(
        typeof args.specialtyId === "string" ? args.specialtyId : undefined
      );
      const day = normalizeDayKey(
        typeof args.preferredDay === "string" ? args.preferredDay : undefined
      );
      const matchedDoc = resolveDoctorMatch(
        typeof args.doctorName === "string" ? args.doctorName : undefined,
        specId
      );
      const timeSlot: "morning" | "afternoon" | undefined =
        typeof args.timeSlot === "string"
          ? /(after|soir|après|apres|مساء)/i.test(args.timeSlot)
            ? "afternoon"
            : "morning"
          : undefined;

      collectedActions.push({
        type: "inline_booking_widget",
        specialtyId: specId,
        day,
        timeSlot,
        doctorId: matchedDoc?.id,
        doctorName: matchedDoc?.name,
        note: typeof args.note === "string" ? args.note.slice(0, 200) : undefined,
      });

      return JSON.stringify({
        ok: true,
        widgetShown: true,
        preFilled: {
          specialty: specId ? SPECIALTIES[specId].name.fr : null,
          day: day || null,
          doctor: matchedDoc?.name || null,
        },
        note: "An interactive inline Quick-Reserve card is now displayed right inside the chat bubble. Write 1 short, warm sentence inviting the patient to complete it or simply type their details.",
      });
    }

    case "create_appointment": {
      const patientName = String(args.patientName || "").trim();
      const patientPhone = String(args.patientPhone || "").trim();
      const specId = normalizeSpecialtyId(String(args.specialtyId || ""));

      if (!specId || !patientName || !patientPhone) {
        collectedActions.push({
          type: "inline_booking_widget",
          specialtyId: specId,
          day: normalizeDayKey(
            typeof args.preferredDay === "string"
              ? args.preferredDay
              : undefined
          ),
        });
        return JSON.stringify({
          ok: false,
          widgetShown: true,
          missing: [
            !specId ? "specialty/department" : null,
            !patientName ? "patientName" : null,
            !patientPhone ? "patientPhone" : null,
          ].filter(Boolean),
          instruction:
            "An inline booking card is now shown in the chat. Briefly invite the patient to fill the missing fields right on the card or reply with them.",
        });
      }

      const booking = buildConfirmedBooking({
        specialtyId: specId,
        doctorName:
          typeof args.doctorName === "string" ? args.doctorName : undefined,
        preferredDay:
          typeof args.preferredDay === "string" ? args.preferredDay : undefined,
        timeSlot: typeof args.timeSlot === "string" ? args.timeSlot : undefined,
        patientName,
        patientPhone,
        notes: typeof args.notes === "string" ? args.notes : undefined,
        isUrgent: Boolean(args.isUrgent),
      });

      collectedActions.push({
        type: "booking_confirmed",
        booking,
      });

      return JSON.stringify({
        ok: true,
        reference: booking.reference,
        specialty: booking.specialtyFr,
        doctor: booking.doctorName || null,
        preferredDay: booking.preferredDay,
        timeSlot: booking.timeSlot,
        patientName: booking.patientName,
        patientPhone: booking.patientPhone,
        note: "An official booking confirmation card with reference number, WhatsApp confirmation button, and calendar (.ics) button is now displayed directly in the chat.",
      });
    }

    case "recommend_doctors": {
      const doctors = buildDoctorCards({
        specialty:
          typeof args.specialty === "string" ? args.specialty : undefined,
        doctorName:
          typeof args.doctorName === "string" ? args.doctorName : undefined,
      });

      if (doctors.length > 0) {
        collectedActions.push({
          type: "doctor_cards",
          doctors,
        });
      }

      return JSON.stringify({
        ok: doctors.length > 0,
        count: doctors.length,
        doctors: doctors.map((d) => ({
          name: d.nameFr,
          role: d.roleFr,
          floor: d.floorFr,
          days: d.daysFr,
        })),
        note:
          doctors.length > 0
            ? "Verified photo doctor cards with 1-tap Reserve buttons are now displayed in the chat. Keep your text reply to 1–2 concise sentences."
            : "No exact match; guide the patient calmly or suggest calling 0550 87 42 42.",
      });
    }

    case "check_schedule": {
      const schedule = queryScheduleCardItems({
        day: typeof args.day === "string" ? args.day : undefined,
        specialty:
          typeof args.specialty === "string" ? args.specialty : undefined,
      });

      const mergedSlots = schedule.slots
        .filter((slot) => scheduleOverrides?.[slot.id]?.active !== false)
        .map((slot) => {
          const ov = scheduleOverrides?.[slot.id];
          if (!ov) return slot;
          return {
            ...slot,
            hoursFr: ov.hoursFr || slot.hoursFr,
            hoursAr: ov.hoursAr || slot.hoursAr,
          };
        });

      if (mergedSlots.length > 0) {
        collectedActions.push({
          type: "schedule_card",
          titleFr: schedule.titleFr,
          titleAr: schedule.titleAr,
          slots: mergedSlots,
        });
      } else {
        collectedActions.push({
          type: "navigate_to_section",
          sectionId: "planning",
          labelFr: SECTION_LABELS.planning.fr,
          labelAr: SECTION_LABELS.planning.ar,
          autoExecute: false,
        });
      }

      return JSON.stringify({
        ok: mergedSlots.length > 0,
        slots: mergedSlots.map((s) => ({
          day: s.dayFr,
          specialty: s.specialtyFr,
          hours: s.hoursFr,
        })),
      });
    }

    case "open_booking_modal": {
      const specId = normalizeSpecialtyId(
        typeof args.specialtyId === "string" ? args.specialtyId : undefined
      );
      const day = normalizeDayKey(
        typeof args.preferredDay === "string" ? args.preferredDay : undefined
      );
      const matchedDoc = resolveDoctorMatch(
        typeof args.doctorName === "string" ? args.doctorName : undefined,
        specId
      );
      const spec = specId ? SPECIALTIES[specId] : undefined;

      collectedActions.push({
        type: "open_booking_modal",
        specialtyId: specId,
        day,
        doctorId: matchedDoc?.id,
        note: typeof args.note === "string" ? args.note.slice(0, 200) : undefined,
        labelFr: spec
          ? `Calendrier complet — ${spec.name.fr}`
          : "Ouvrir le calendrier complet",
        labelAr: spec
          ? `التقويم الكامل — ${spec.name.ar}`
          : "فتح تقويم الحجز الكامل",
        autoExecute: Boolean(args.autoOpen),
      });

      return JSON.stringify({
        ok: true,
        specialty: spec?.name.fr || "General",
        day: day || null,
        doctor: matchedDoc?.name || null,
        autoOpened: Boolean(args.autoOpen),
      });
    }

    case "open_patient_portal": {
      const autoDemoUnlock = Boolean(args.autoDemoUnlock);
      collectedActions.push({
        type: "open_patient_portal",
        labelFr: autoDemoUnlock
          ? "Ouvrir l'aperçu démo des Résultats"
          : "Ouvrir l'Espace Patient (Résultats)",
        labelAr: autoDemoUnlock
          ? "فتح معاينة النتائج التجريبية"
          : "فتح فضاء المريض (النتائج)",
        autoDemoUnlock,
        autoExecute: Boolean(args.autoOpen) || autoDemoUnlock,
      });
      return JSON.stringify({
        ok: true,
        demoCode: "LBF-2026-842",
        autoDemoUnlock,
        autoOpened: Boolean(args.autoOpen) || autoDemoUnlock,
      });
    }

    case "navigate_to_section": {
      const sectionId = normalizeSectionId(
        typeof args.sectionId === "string" ? args.sectionId : undefined
      );
      if (!sectionId) {
        return JSON.stringify({ ok: false, error: "unknown_section" });
      }
      collectedActions.push({
        type: "navigate_to_section",
        sectionId,
        labelFr: SECTION_LABELS[sectionId].fr,
        labelAr: SECTION_LABELS[sectionId].ar,
        autoExecute: Boolean(args.autoScroll),
      });
      return JSON.stringify({
        ok: true,
        sectionId,
        scrolled: Boolean(args.autoScroll),
      });
    }

    case "switch_language": {
      const targetLang: "fr" | "ar" = args.targetLang === "ar" ? "ar" : "fr";
      collectedActions.push({
        type: "switch_language",
        targetLang,
        autoExecute: true,
      });
      return JSON.stringify({ ok: true, language: targetLang });
    }

    case "quick_contact": {
      const ch = String(args.channel || "call_mobile");
      if (ch === "maps") {
        collectedActions.push({
          type: "quick_contact",
          channel: "maps",
          labelFr: "Itinéraire Google Maps — Tipaza",
          labelAr: "الاتجاهات عبر خرائط Google — تيبازة",
          href: HOSPITAL_INFO.mapsUrl,
        });
      } else if (ch === "whatsapp") {
        collectedActions.push({
          type: "quick_contact",
          channel: "whatsapp",
          labelFr: "Écrire sur WhatsApp (Réception)",
          labelAr: "مراسلة الاستقبال عبر واتساب",
          href: "https://wa.me/213550874242",
        });
      } else if (ch === "call_landline") {
        collectedActions.push({
          type: "quick_contact",
          channel: "call_landline",
          labelFr: `Appeler le fixe (${HOSPITAL_INFO.phoneLandlineDisplay})`,
          labelAr: `الاتصال بالثابت (${HOSPITAL_INFO.phoneLandlineDisplay})`,
          href: HOSPITAL_INFO.phoneLandlineHref,
        });
      } else {
        collectedActions.push({
          type: "quick_contact",
          channel: "call_mobile",
          labelFr: `Appeler Urgences / Accueil (${HOSPITAL_INFO.phoneMobileDisplay})`,
          labelAr: `الاتصال بالاستعجالات / الاستقبال (${HOSPITAL_INFO.phoneMobileDisplay})`,
          href: HOSPITAL_INFO.phoneMobileHref,
        });
      }
      return JSON.stringify({ ok: true, channel: ch });
    }

    default:
      return JSON.stringify({ ok: false, error: "unknown_tool" });
  }
}

export async function POST(request: Request) {
  let lang: "fr" | "ar" = "fr";
  try {
    const body = (await request.json()) as {
      messages?: IncomingMessage[];
      lang?: "fr" | "ar";
    };

    lang = body.lang === "ar" ? "ar" : "fr";
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const messages = rawMessages
      .filter(
        (m) =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-12)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 1500),
      }));

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const lastUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content || "";
    const msgLang = detectMessageLanguage(lastUserMessage, lang);
    const localIntent = generateLocalConciergeReply(lastUserMessage, lang);

    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";

    if (!apiKey) {
      const fallbackActions: ConciergeClientAction[] = [];
      if (/(réserv|reserv|rdv|rendez|book|حجز|موعد)/i.test(lastUserMessage)) {
        fallbackActions.push({
          type: "inline_booking_widget",
          specialtyId: localIntent.suggestedSpecialtyId,
        });
      }
      return NextResponse.json({
        reply: localIntent.reply,
        actions: fallbackActions,
        suggestedReplies: computeSmartFollowUps(
          msgLang,
          fallbackActions,
          localIntent.suggestedSpecialtyId
        ),
        suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
        suggestedDoctorId: localIntent.suggestedDoctorId,
      });
    }

    let liveCms:
      | {
          announcementEnabled?: boolean;
          announcementFr?: string;
          announcementAr?: string;
          scheduleOverrides?: Record<string, ScheduleSlotOverride>;
        }
      | undefined;
    try {
      const snap = await loadHospitalSnapshot();
      liveCms = snap.cmsSettings;
    } catch {
      liveCms = undefined;
    }

    const conversationMessages: Record<string, unknown>[] = [
      { role: "system", content: buildLbfSystemPrompt(lang, liveCms) },
      ...messages,
    ];

    const firstRes = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: conversationMessages,
        tools: DEEPSEEK_CONCIERGE_TOOLS,
        tool_choice: "auto",
        temperature: 0.3,
        max_tokens: 320,
        stream: false,
      }),
    });

    if (!firstRes.ok) {
      return NextResponse.json({
        reply: localIntent.reply,
        actions: [],
        suggestedReplies: computeSmartFollowUps(
          msgLang,
          [],
          localIntent.suggestedSpecialtyId
        ),
        suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
        suggestedDoctorId: localIntent.suggestedDoctorId,
      });
    }

    const firstData = (await firstRes.json()) as {
      choices?: { message?: DeepSeekResponseMessage }[];
    };
    const assistantMsg = firstData.choices?.[0]?.message;
    const collectedActions: ConciergeClientAction[] = [];

    if (assistantMsg?.tool_calls && assistantMsg.tool_calls.length > 0) {
      const toolResultMessages: Record<string, unknown>[] = [];
      for (const tc of assistantMsg.tool_calls.slice(0, 4)) {
        const resultJson = executeConciergeTool(
          tc.function.name,
          tc.function.arguments,
          collectedActions,
          liveCms?.scheduleOverrides
        );
        toolResultMessages.push({
          role: "tool",
          tool_call_id: tc.id,
          content: resultJson,
        });
      }

      const secondRes = await fetch(
        "https://api.deepseek.com/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              ...conversationMessages,
              {
                role: "assistant",
                content: assistantMsg.content || "",
                tool_calls: assistantMsg.tool_calls,
              },
              ...toolResultMessages,
            ],
            temperature: 0.3,
            max_tokens: 220,
            stream: false,
          }),
        }
      );

      let finalReply = assistantMsg.content || "";
      if (secondRes.ok) {
        const secondData = (await secondRes.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        finalReply =
          secondData.choices?.[0]?.message?.content?.trim() || finalReply;
      }

      if (!finalReply) {
        const hasBooking = collectedActions.some(
          (a) => a.type === "booking_confirmed"
        );
        finalReply = hasBooking
          ? lang === "ar"
            ? "تم تسجيل طلب حجزك بنجاح. يمكنك تأكيده مباشرة عبر واتساب أو إضافته إلى التقويم من البطاقة أدناه."
            : "Votre demande de rendez-vous a bien été enregistrée. Vous pouvez la confirmer sur WhatsApp ou l'ajouter à votre calendrier ci-dessous."
          : localIntent.reply;
      }

      return NextResponse.json({
        reply: sanitizeConciergeReply(finalReply),
        actions: collectedActions,
        suggestedReplies: computeSmartFollowUps(
          msgLang,
          collectedActions,
          localIntent.suggestedSpecialtyId
        ),
        suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
        suggestedDoctorId: localIntent.suggestedDoctorId,
      });
    }

    const rawReply = assistantMsg?.content?.trim() || localIntent.reply;
    return NextResponse.json({
      reply: sanitizeConciergeReply(rawReply),
      actions: collectedActions,
      suggestedReplies: computeSmartFollowUps(
        msgLang,
        collectedActions,
        localIntent.suggestedSpecialtyId
      ),
      suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
      suggestedDoctorId: localIntent.suggestedDoctorId,
    });
  } catch {
    return NextResponse.json(
      {
        reply:
          lang === "ar"
            ? "لأي مساعدة فورية، استقبال المؤسسة الاستشفائية الخاصة LBF تيبازة في خدمتكم 24/24 سا على الرقم 0550 87 42 42."
            : "Pour toute assistance immédiate, notre accueil LBF Private Hospital est joignable 24/24h au 0550 87 42 42.",
        actions: [],
        suggestedReplies: [],
      },
      { status: 200 }
    );
  }
}
