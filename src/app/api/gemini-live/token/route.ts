import { NextResponse } from "next/server";
import { buildLbfSystemPrompt } from "@/lib/hospitalKnowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

/**
 * Generates a short-lived single-use ephemeral token for Gemini 4 Live API
 * so GEMINI_API_KEY never leaves the server.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      lang?: "fr" | "ar";
    };
    const lang: "fr" | "ar" = body.lang === "ar" ? "ar" : "fr";

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const model =
      process.env.GEMINI_LIVE_MODEL?.trim() ||
      "gemini-2.5-flash-native-audio-preview-12-2025";
    const systemInstruction = buildLbfSystemPrompt(lang);

    if (!apiKey) {
      return NextResponse.json({
        configured: false,
        reason: "missing_key",
      });
    }

    // Vertex AI Express Mode keys (AQ.*) use REST voice-turn endpoint cleanly without wasted token roundtrip
    if (apiKey.startsWith("AQ.")) {
      return NextResponse.json({
        configured: false,
        reason: "express_mode",
      });
    }

    const expireTime = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(
      Date.now() + 2 * 60 * 1000
    ).toISOString();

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
          bidiGenerateContentSetup: {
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
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
        }),
      }
    );

    if (!tokenRes.ok) {
      const errText = await tokenRes.text().catch(() => "");
      return NextResponse.json({
        configured: false,
        model,
        reason: "token_error",
        detail: errText.slice(0, 240),
      });
    }

    const tokenData = (await tokenRes.json()) as { name?: string };
    if (!tokenData.name) {
      return NextResponse.json({
        configured: false,
        model,
        reason: "empty_token",
      });
    }

    return NextResponse.json({
      configured: true,
      token: tokenData.name,
      model,
      wsUrl:
        "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained",
      systemInstruction,
    });
  } catch {
    return NextResponse.json({
      configured: false,
      model: process.env.GEMINI_LIVE_MODEL?.trim() || "gemini-4-live",
      reason: "server_error",
    });
  }
}
