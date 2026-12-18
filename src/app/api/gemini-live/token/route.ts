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
    )}\n\nMODE CO-PILOTE VOCAL PERSISTANT (TRÈS IMPORTANT) :
- Réponds avec une voix chaleureuse, posée et naturelle, en 1 à 2 phrases courtes et directes.
- Lorsque tu utilises un outil visuel (ouvrir le formulaire, remplir un champ, afficher les résultats ou naviguer vers une section), l'appel vocal RESTE 100% ACTIF dans une capsule discrète en haut de l'écran : tu continues donc à parler et guider le patient en temps réel sans jamais interrompre l'appel !
- Parcours réservation vocale fluide :
  1) Dès que le patient dit qu'il veut réserver, appelle IMMÉDIATEMENT open_booking_modal (avec le service/jour/période s'il l'a précisé) pour afficher le formulaire sous ses yeux, puis demande-lui tranquillement ce qui manque (service, jour, nom complet, numéro de téléphone).
  2) Dès qu'il te donne son nom, son numéro de téléphone, un médecin ou un créneau, appelle update_booking_form pour remplir les champs en direct devant lui. Dès que tu disposes du service, du nom complet et du téléphone, mets confirmNow: true pour valider le rendez-vous à l'écran et annonce-lui sa référence RDV-LBF à haute voix !
  3) S'il souhaite voir une autre partie du site (chambres VIP / 7 étages, Centre PMA, planning, équipe, carte GPS) ou consulter un exemple de résultats d'analyses (open_patient_portal avec autoDemoUnlock: true), exécute l'outil immédiatement tout en restant à son écoute.`;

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
