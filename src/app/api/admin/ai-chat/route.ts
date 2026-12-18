import { NextResponse } from "next/server";
import { SPECIALTIES, type SpecialtyId } from "@/data/hospitalData";
import { getServerAdminSession } from "@/lib/adminAuth";
import {
  buildAdminAiSystemPrompt,
  getDeepSeekToolsForRole,
  type AdminAiClientAction,
} from "@/lib/adminAiTools";
import {
  appendAudit,
  loadHospitalSnapshot,
  saveHospitalSnapshot,
  scopeSnapshotForRole,
  updatePmaStageInSnapshot,
  updateRoomStatusInSnapshot,
} from "@/lib/adminStore";
import {
  ROLE_DEFINITIONS,
  type AdminModuleId,
  type AppointmentStatus,
  type PmaStage,
  type RoomStatus,
} from "@/lib/adminTypes";
import {
  normalizeDayKey,
  normalizeSpecialtyId,
  resolveDoctorMatch,
} from "@/lib/conciergeActions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface IncomingMsg {
  role: "user" | "assistant";
  content: string;
}

interface DeepSeekToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

function sanitizeReply(raw: string): string {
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
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let lang: "fr" | "ar" = "fr";
  try {
    const body = (await request.json()) as {
      messages?: IncomingMsg[];
      lang?: "fr" | "ar";
    };
    lang = body.lang === "ar" ? "ar" : "fr";
    const messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter(
        (m) =>
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 1500) }));

    if (messages.length === 0) {
      return NextResponse.json({ error: "empty_message" }, { status: 400 });
    }

    const snap = await loadHospitalSnapshot();
    const scoped = scopeSnapshotForRole(
      snap,
      session.role,
      session.doctorProfileId,
      session.specialtyId
    );
    const perms = ROLE_DEFINITIONS[session.role];

    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";

    if (!apiKey) {
      return NextResponse.json({
        reply:
          lang === "ar"
            ? `ملخص سريع لـ ${session.nameAr}: يوجد ${scoped.appointments.length} موعداً في نطاقك، و${scoped.rooms.filter((r) => r.tier === "vip_suite" && r.status === "available").length} أجنحة VIP شاغرة حالياً.`
            : `Synthèse rapide pour ${session.nameFr} : ${scoped.appointments.length} rendez-vous dans votre périmètre et ${scoped.rooms.filter((r) => r.tier === "vip_suite" && r.status === "available").length} suites VIP disponibles.`,
        actions: [],
      });
    }

    const systemPrompt = buildAdminAiSystemPrompt(session, scoped, lang, "chat");
    const tools = getDeepSeekToolsForRole(session.role);
    const conversationMessages: Record<string, unknown>[] = [
      { role: "system", content: systemPrompt },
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
        tools,
        tool_choice: "auto",
        temperature: 0.25,
        max_tokens: 360,
        stream: false,
      }),
    });

    if (!firstRes.ok) {
      return NextResponse.json({
        reply:
          lang === "ar"
            ? "الخدمة التنفيذية مشغولة مؤقتاً، يرجى المحاولة بعد لحظات."
            : "Assistant exécutif momentanément indisponible, veuillez réessayer.",
        actions: [],
      });
    }

    const firstData = (await firstRes.json()) as {
      choices?: {
        message?: { content?: string | null; tool_calls?: DeepSeekToolCall[] };
      }[];
    };
    const assistantMsg = firstData.choices?.[0]?.message;
    const clientActions: AdminAiClientAction[] = [];
    let mutated = false;

    if (assistantMsg?.tool_calls?.length) {
      const toolResults: Record<string, unknown>[] = [];

      for (const tc of assistantMsg.tool_calls.slice(0, 4)) {
        let args: Record<string, unknown> = {};
        try {
          args = tc.function.arguments
            ? (JSON.parse(tc.function.arguments) as Record<string, unknown>)
            : {};
        } catch {
          args = {};
        }

        let resultObj: Record<string, unknown> = { ok: false };

        switch (tc.function.name) {
          case "navigate_admin_module": {
            const mod = String(args.moduleId || "") as AdminModuleId;
            if (perms.modules.includes(mod)) {
              clientActions.push({ type: "navigate_module", moduleId: mod });
              resultObj = { ok: true, navigatedTo: mod };
            } else {
              resultObj = { ok: false, error: "forbidden_for_role" };
            }
            break;
          }

          case "switch_language": {
            const targetLang: "fr" | "ar" =
              args.targetLang === "ar" ? "ar" : "fr";
            clientActions.push({ type: "switch_language", targetLang });
            resultObj = { ok: true, language: targetLang };
            break;
          }

          case "update_appointment_status": {
            if (!perms.canManageAppointments) {
              resultObj = { ok: false, error: "forbidden" };
              break;
            }
            const q = String(args.referenceOrName || "").toLowerCase().trim();
            const target = snap.appointments.find(
              (a) =>
                a.reference.toLowerCase() === q ||
                a.patientName.toLowerCase().includes(q)
            );
            if (!target) {
              resultObj = { ok: false, error: "appointment_not_found" };
              break;
            }
            if (typeof args.status === "string") {
              target.status = args.status as AppointmentStatus;
            }
            if (typeof args.specificTime === "string") {
              target.specificTime = args.specificTime;
            }
            if (typeof args.clinicalNote === "string") {
              target.clinicalNote = args.clinicalNote.trim();
              clientActions.push({
                type: "clinical_note_draft",
                appointmentRef: target.reference,
                draftTitle: `${target.patientName} (${target.reference})`,
                draftBody: target.clinicalNote,
              });
            }
            appendAudit(snap, {
              actorName: `${session.nameFr} (LBF Executive AI)`,
              actorRole: session.role,
              actionFr: `Mise à jour IA du RDV ${target.reference} → ${target.status}`,
              actionAr: `تحديث عبر المساعد الذكي للموعد ${target.reference} ← ${target.status}`,
              target: target.reference,
              severity: "info",
            });
            mutated = true;
            clientActions.push({
              type: "state_mutated",
              summaryFr: `RDV ${target.reference} (${target.patientName}) mis à jour`,
              summaryAr: `تم تحديث الموعد ${target.reference} (${target.patientName})`,
            });
            resultObj = {
              ok: true,
              reference: target.reference,
              patientName: target.patientName,
              status: target.status,
            };
            break;
          }

          case "create_staff_appointment": {
            if (!perms.canManageAppointments) {
              resultObj = { ok: false, error: "forbidden" };
              break;
            }
            const specId: SpecialtyId =
              normalizeSpecialtyId(String(args.specialtyId || "")) ||
              "gynecologie";
            const spec = SPECIALTIES[specId];
            const doc = resolveDoctorMatch(
              typeof args.doctorName === "string" ? args.doctorName : undefined,
              specId
            );
            const ref = `RDV-LBF-${Math.floor(1000 + Math.random() * 9000)}`;
            const created = {
              id: `apt-${Date.now()}`,
              reference: ref,
              specialtyId: specId,
              specialtyFr: spec.name.fr,
              specialtyAr: spec.name.ar,
              doctorId: doc?.id,
              doctorName: doc?.name,
              preferredDay: String(args.preferredDay || "Aujourd'hui"),
              dayKey: normalizeDayKey(String(args.preferredDay || "")),
              timeSlot:
                args.timeSlot === "afternoon"
                  ? ("afternoon" as const)
                  : ("morning" as const),
              patientName: String(args.patientName || "Patient LBF").trim(),
              patientPhone: String(args.patientPhone || "").trim(),
              notes: typeof args.notes === "string" ? args.notes : undefined,
              isUrgent: Boolean(args.isUrgent),
              status: "confirmed" as const,
              source: "reception_desk" as const,
              createdAt: new Date().toISOString(),
            };
            snap.appointments = [created, ...snap.appointments].slice(0, 100);
            appendAudit(snap, {
              actorName: `${session.nameFr} (LBF Executive AI)`,
              actorRole: session.role,
              actionFr: `Création IA RDV ${ref} (${spec.name.fr})`,
              actionAr: `تسجيل موعد عبر المساعد الذكي ${ref}`,
              target: ref,
              severity: created.isUrgent ? "critical" : "info",
            });
            mutated = true;
            clientActions.push({
              type: "state_mutated",
              summaryFr: `RDV créé : ${ref} — ${created.patientName}`,
              summaryAr: `تم تسجيل الموعد: ${ref} — ${created.patientName}`,
            });
            resultObj = { ok: true, reference: ref, specialty: spec.name.fr };
            break;
          }

          case "update_room_status": {
            if (!perms.canManageBeds) {
              resultObj = { ok: false, error: "forbidden" };
              break;
            }
            const room = updateRoomStatusInSnapshot(
              snap,
              String(args.roomNumber || ""),
              String(args.status || "available") as RoomStatus,
              typeof args.patientInitials === "string"
                ? args.patientInitials
                : undefined
            );
            if (!room) {
              resultObj = { ok: false, error: "room_not_found" };
              break;
            }
            appendAudit(snap, {
              actorName: `${session.nameFr} (LBF Executive AI)`,
              actorRole: session.role,
              actionFr: `Mise à jour IA Chambre ${room.number} → ${room.status}`,
              actionAr: `تحديث حالة الغرفة ${room.number} ← ${room.status}`,
              target: `Chambre ${room.number}`,
              severity: "info",
            });
            mutated = true;
            clientActions.push({
              type: "state_mutated",
              summaryFr: `Chambre ${room.number} → ${room.status}`,
              summaryAr: `الغرفة ${room.number} ← ${room.status}`,
            });
            resultObj = { ok: true, room: room.number, status: room.status };
            break;
          }

          case "update_pma_stage": {
            if (!perms.canViewPmaConfidential) {
              resultObj = { ok: false, error: "forbidden" };
              break;
            }
            const updatedPma = updatePmaStageInSnapshot(
              snap,
              String(args.code || ""),
              String(args.stage || "bilan_initial") as PmaStage
            );
            if (!updatedPma) {
              resultObj = { ok: false, error: "pma_case_not_found" };
              break;
            }
            appendAudit(snap, {
              actorName: `${session.nameFr} (LBF Executive AI)`,
              actorRole: session.role,
              actionFr: `Mise à jour IA dossier PMA ${updatedPma.code} → ${updatedPma.stage}`,
              actionAr: `تحديث ملف PMA ${updatedPma.code} ← ${updatedPma.stage}`,
              target: updatedPma.code,
              severity: "sensitive",
            });
            mutated = true;
            clientActions.push({
              type: "state_mutated",
              summaryFr: `${updatedPma.code} → ${updatedPma.stage}`,
              summaryAr: `${updatedPma.code} ← ${updatedPma.stage}`,
            });
            resultObj = { ok: true, code: updatedPma.code, stage: updatedPma.stage };
            break;
          }

          case "publish_diagnostic_report": {
            if (!perms.canPublishReports && session.role !== "superadmin") {
              resultObj = { ok: false, error: "forbidden" };
              break;
            }
            const code = String(args.accessCode || "").toUpperCase().trim();
            const rep = snap.diagnosticReports.find(
              (r) => r.accessCode.toUpperCase() === code
            );
            if (!rep) {
              resultObj = { ok: false, error: "report_not_found" };
              break;
            }
            rep.status = "published";
            rep.validatedBy = `${session.nameFr} • Validé`;
            appendAudit(snap, {
              actorName: `${session.nameFr} (LBF Executive AI)`,
              actorRole: session.role,
              actionFr: `Publication IA du rapport ${rep.accessCode} vers Espace Patient`,
              actionAr: `نشر التقرير ${rep.accessCode} إلى فضاء المريض`,
              target: rep.accessCode,
              severity: "sensitive",
            });
            mutated = true;
            clientActions.push({
              type: "state_mutated",
              summaryFr: `Rapport ${rep.accessCode} publié sur Espace Patient`,
              summaryAr: `تم نشر التقرير ${rep.accessCode} على فضاء المريض`,
            });
            resultObj = { ok: true, accessCode: rep.accessCode, status: "published" };
            break;
          }
        }

        toolResults.push({
          role: "tool",
          tool_call_id: tc.id,
          content: JSON.stringify(resultObj),
        });
      }

      if (mutated) {
        await saveHospitalSnapshot(snap);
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
              ...toolResults,
            ],
            temperature: 0.25,
            max_tokens: 260,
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

      const nextScoped = mutated
        ? scopeSnapshotForRole(
            snap,
            session.role,
            session.doctorProfileId,
            session.specialtyId
          )
        : undefined;

      return NextResponse.json({
        reply: sanitizeReply(
          finalReply ||
            (lang === "ar" ? "تم تنفيذ الإجراء بنجاح." : "Action exécutée avec succès.")
        ),
        actions: clientActions,
        snapshot: nextScoped,
      });
    }

    return NextResponse.json({
      reply: sanitizeReply(assistantMsg?.content?.trim() || ""),
      actions: clientActions,
    });
  } catch {
    return NextResponse.json(
      {
        reply:
          lang === "ar"
            ? "تعذّر الاتصال بالمساعد التنفيذي مؤقتاً."
            : "Assistant exécutif temporairement indisponible.",
        actions: [],
      },
      { status: 200 }
    );
  }
}
