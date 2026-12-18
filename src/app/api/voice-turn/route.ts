import { NextResponse } from "next/server";
import {
  buildLbfSystemPrompt,
  generateLocalConciergeReply,
} from "@/lib/hospitalKnowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * Powers LBF Care's real-time Voice Concierge turn responses using:
 * 1) Google Vertex AI Express Mode (AQ.* keys) or AI Studio Gemini (AIza* keys),
 * 2) Automatic fallback to DeepSeek Chat API,
 * 3) Zero-failure grounded LBF clinical knowledge fallback.
 */
export async function POST(request: Request) {
  let lang: "fr" | "ar" = "fr";
  try {
    const body = (await request.json()) as {
      transcript?: string;
      lang?: "fr" | "ar";
    };

    lang = body.lang === "ar" ? "ar" : "fr";
    const transcript =
      typeof body.transcript === "string"
        ? body.transcript.trim().slice(0, 1200)
        : "";

    if (!transcript) {
      return NextResponse.json({ error: "Transcript required" }, { status: 400 });
    }

    const voicePrompt = `${buildLbfSystemPrompt(lang)}\n\nIMPORTANT MODE VOCAL : Réponds en 2 à 3 phrases naturelles, fluides et chaleureuses adaptées à l'écoute orale, sans markdown, sans astérisques et sans listes à puces.`;
    const localIntent = generateLocalConciergeReply(transcript, lang);

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
      const isExpressKey = geminiKey.startsWith("AQ.");
      const voiceModel =
        process.env.GEMINI_VOICE_REST_MODEL?.trim() || "gemini-2.5-flash";
      const endpoint = isExpressKey
        ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${voiceModel}:generateContent`
        : `https://generativelanguage.googleapis.com/v1beta/models/${voiceModel}:generateContent`;

      try {
        const gRes = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: voicePrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: transcript }],
              },
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 260,
            },
          }),
        });

        if (gRes.ok) {
          const gData = (await gRes.json()) as {
            candidates?: {
              content?: { parts?: { text?: string }[] };
            }[];
          };
          const reply = gData.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join(" ")
            .replace(/[*#_`]/g, "")
            .trim();

          if (reply) {
            return NextResponse.json({
              reply,
              suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
              suggestedDoctorId: localIntent.suggestedDoctorId,
            });
          }
        }
      } catch {
        // Gracefully cascade to secondary engine below
      }
    }

    const deepseekKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (deepseekKey) {
      try {
        const dsRes = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${deepseekKey}`,
          },
          body: JSON.stringify({
            model: process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat",
            messages: [
              { role: "system", content: voicePrompt },
              { role: "user", content: transcript },
            ],
            temperature: 0.4,
            max_tokens: 260,
            stream: false,
          }),
        });

        if (dsRes.ok) {
          const dsData = (await dsRes.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const reply = dsData.choices?.[0]?.message?.content
            ?.replace(/[*#_`]/g, "")
            .trim();
          if (reply) {
            return NextResponse.json({
              reply,
              suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
              suggestedDoctorId: localIntent.suggestedDoctorId,
            });
          }
        }
      } catch {
        // Fall through to grounded LBF knowledge
      }
    }

    return NextResponse.json({
      reply: localIntent.reply,
      suggestedSpecialtyId: localIntent.suggestedSpecialtyId,
      suggestedDoctorId: localIntent.suggestedDoctorId,
    });
  } catch {
    return NextResponse.json({
      reply:
        lang === "ar"
          ? "للمساعدة الفورية، استقبال المؤسسة الاستشفائية الخاصة LBF تيبازة في خدمتكم 24/24 على الرقم 0550 87 42 42."
          : "Pour une assistance immédiate, notre accueil LBF Private Hospital est joignable 24h/24 au 0550 87 42 42.",
    });
  }
}
