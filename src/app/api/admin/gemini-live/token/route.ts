import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import {
  buildAdminAiSystemPrompt,
  getGeminiLiveToolsForRole,
} from "@/lib/adminAiTools";
import {
  loadHospitalSnapshot,
  scopeSnapshotForRole,
} from "@/lib/adminStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

/**
 * Mints a short-lived role-scoped Gemini 4 Live ephemeral token strictly for
 * authenticated hospital staff inside `/admin`.
 */
export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ configured: false, reason: "unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      lang?: "fr" | "ar";
    };
    const lang: "fr" | "ar" = body.lang === "ar" ? "ar" : "fr";

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const model = process.env.GEMINI_LIVE_MODEL?.trim() || "gemini-4-live";
    if (!apiKey) {
      return NextResponse.json({ configured: false, reason: "missing_key" });
    }

    const snap = await loadHospitalSnapshot();
    const scoped = scopeSnapshotForRole(
      snap,
      session.role,
      session.doctorProfileId,
      session.specialtyId
    );
    const systemInstruction = buildAdminAiSystemPrompt(
      session,
      scoped,
      lang,
      "voice"
    );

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
      tools: getGeminiLiveToolsForRole(session.role),
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    };

    const tokenRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/auth_tokens?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uses: 1,
          expireTime,
          newSessionExpireTime,
          bidiGenerateContentSetup,
        }),
      }
    );

    if (!tokenRes.ok) {
      return NextResponse.json({ configured: false, reason: "token_error" });
    }

    const tokenData = (await tokenRes.json()) as { name?: string };
    if (!tokenData.name) {
      return NextResponse.json({ configured: false, reason: "empty_token" });
    }

    return NextResponse.json({
      configured: true,
      token: tokenData.name,
      wsUrl:
        "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained",
      setup: bidiGenerateContentSetup,
    });
  } catch {
    return NextResponse.json({ configured: false, reason: "server_error" });
  }
}
