import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminAuth";
import { ROLE_DEFINITIONS } from "@/lib/adminTypes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * Ambient AI Clinical Scribe: converts raw spoken/typed doctor dictation (FR/AR/Darja)
 * into a structured Swiss SOAP clinical note for clinician human-in-the-loop review & PDF export.
 */
export async function POST(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!ROLE_DEFINITIONS[session.role].canUseClinicalScribe) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      transcript?: string;
      rawNotes?: string;
      patientName?: string;
      specialty?: string;
      lang?: "fr" | "ar";
    };

    const transcript = (body.transcript || body.rawNotes || "")
      .trim()
      .slice(0, 2500);
    const lang: "fr" | "ar" = body.lang === "ar" ? "ar" : "fr";
    const patientName = body.patientName || "Patient LBF";
    const specialty = body.specialty || "Consultation Spécialisée";

    if (!transcript) {
      return NextResponse.json({ error: "transcript_required" }, { status: 400 });
    }

    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";

    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        soap: {
          motif: transcript.slice(0, 180),
          observations:
            lang === "ar"
              ? "فحص سريري منظّم بانتظار اعتماد الطبيب المختص."
              : "Examen clinique structuré — à relire et valider par le praticien.",
          plan:
            lang === "ar"
              ? "استكمال الفحوصات المذكورة بالتنسيق مع الطابق (-1)."
              : "Bilans complémentaires à coordonner avec le plateau technique (Niveau -1).",
          followUp:
            lang === "ar"
              ? "موعد متابعة يُحدّد مع الاستقبال — 0550 87 42 42."
              : "Consultation de contrôle à planifier avec l'accueil (0550 87 42 42).",
        },
      });
    }

    const systemPrompt =
      lang === "ar"
        ? `أنت مساعد توثيق سريري (Ambient AI Clinical Scribe) داخل المؤسسة الاستشفائية الخاصة LBF تيبازة.
حوّل إملاء الطبيب التالي (بالعربية أو الدارجة أو الفرنسية) إلى بطاقة طبية مهيكلة بصيغة SOAP باللغة العربية الفصحى الطبية الدقيقة دون إضافة أي تشخيص غير مذكور في الإملاء.
أعد JSON صالحاً فقط بالمفاتيح الأربعة: motif, observations, plan, followUp.`
        : `Tu es l'assistant de documentation clinique (Ambient AI Clinical Scribe) de LBF Private Hospital Tipaza.
Transforme la dictée brute du médecin (français, arabe ou darja) en fiche médicale SOAP structurée, sobre et précise en français médical, sans jamais inventer de symptôme ou de posologie non dictés.
Retourne UNIQUEMENT un objet JSON valide contenant les 4 clés : motif, observations, plan, followUp.`;

    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Patient: ${patientName}\nService: ${specialty}\nDictée du médecin (${session.nameFr}):\n${transcript}`,
          },
        ],
        temperature: 0.2,
        max_tokens: 420,
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "scribe_unavailable" },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw) as {
      motif?: string;
      observations?: string;
      plan?: string;
      followUp?: string;
    };

    return NextResponse.json({
      ok: true,
      soap: {
        motif: String(parsed.motif || transcript).trim(),
        observations: String(parsed.observations || "").trim(),
        plan: String(parsed.plan || "").trim(),
        followUp: String(parsed.followUp || "").trim(),
      },
    });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
