import { NextResponse } from "next/server";
import {
  buildLbfSystemPrompt,
  generateLocalConciergeReply,
} from "@/lib/hospitalKnowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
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
      .slice(-10)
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
    const localIntent = generateLocalConciergeReply(lastUserMessage, lang);

    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";

    // Seamless local fallback when DEEPSEEK_API_KEY is not yet configured
    if (!apiKey) {
      return NextResponse.json({
        reply: localIntent.reply,
        provider: "concierge-local",
        model: "lbf-knowledge",
        suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
        suggestedDoctorId: localIntent.suggestedDoctorId,
      });
    }

    const deepseekRes = await fetch(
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
            { role: "system", content: buildLbfSystemPrompt(lang) },
            ...messages,
          ],
          temperature: 0.35,
          max_tokens: 280,
          stream: false,
        }),
      }
    );

    if (!deepseekRes.ok) {
      return NextResponse.json({
        reply: localIntent.reply,
        provider: "concierge-local",
        model: "fallback",
        suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
        suggestedDoctorId: localIntent.suggestedDoctorId,
      });
    }

    const data = (await deepseekRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const rawReply =
      data.choices?.[0]?.message?.content?.trim() || localIntent.reply;
    const reply = sanitizeConciergeReply(rawReply);

    return NextResponse.json({
      reply,
      provider: "deepseek",
      model,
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
        provider: "concierge-local",
        model: "fallback",
      },
      { status: 200 }
    );
  }
}
