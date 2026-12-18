import { NextResponse } from "next/server";
import { buildLbfSystemPrompt } from "@/lib/hospitalKnowledge";
import { GEMINI_LIVE_TOOLS } from "@/lib/conciergeActions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

/**
 * Generates a short-lived single-use ephemeral token for Google Gemini 4 Live
 * (`models/gemini-4-live`) with interactive tool calling so GEMINI_API_KEY never leaves the server.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      lang?: "fr" | "ar";
    };
    const lang: "fr" | "ar" = body.lang === "ar" ? "ar" : "fr";

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const model = process.env.GEMINI_LIVE_MODEL?.trim() || "gemini-4-live";
    const systemInstruction = `${buildLbfSystemPrompt(
      lang
    )}\n\nCONSIGNE VOCALE TEMPS RÉEL : Réponds avec une voix chaleureuse, posée et naturelle, en 1 à 2 phrases courtes et directes (comme une conseillère d'accueil de clinique privée suisse). Tu peux utiliser tes outils vocaux (create_appointment, open_booking_modal, open_patient_portal, navigate_to_section, switch_language) dès que le patient demande une action ou une réservation.`;

    if (!apiKey) {
      return NextResponse.json({
        configured: false,
        reason: "missing_key",
      });
    }

    const expireTime = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(
      Date.now() + 2 * 60 * 1000
    ).toISOString();

    const bidiGenerateContentSetup = {
      model: `models/${model}`,
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: "Aoede",
            },
          },
        },
      },
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      tools: GEMINI_LIVE_TOOLS,
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    };

    const tokenRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/auth_tokens?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uses: 1,
          expireTime,
          newSessionExpireTime,
          bidiGenerateContentSetup,
        }),
      }
    );

    if (!tokenRes.ok) {
      const errText = await tokenRes.text().catch(() => "");
      return NextResponse.json({
        configured: false,
        reason: "token_error",
        detail: errText.slice(0, 240),
      });
    }

    const tokenData = (await tokenRes.json()) as { name?: string };
    if (!tokenData.name) {
      return NextResponse.json({
        configured: false,
        reason: "empty_token",
      });
    }

    return NextResponse.json({
      configured: true,
      token: tokenData.name,
      wsUrl:
        "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained",
      setup: bidiGenerateContentSetup,
    });
  } catch {
    return NextResponse.json({
      configured: false,
      reason: "server_error",
    });
  }
}
