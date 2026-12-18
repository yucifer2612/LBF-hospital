import type { AdminSessionPayload } from "./adminAuth";
import { summarizeHospitalMetrics } from "./adminStore";
import {
  ROLE_DEFINITIONS,
  type AdminModuleId,
  type AdminRole,
  type HospitalOperationalSnapshot,
} from "./adminTypes";

export interface AdminAiClientAction {
  type:
    | "navigate_module"
    | "switch_language"
    | "state_mutated"
    | "clinical_note_draft";
  moduleId?: AdminModuleId;
  targetLang?: "fr" | "ar";
  summaryFr?: string;
  summaryAr?: string;
  draftTitle?: string;
  draftBody?: string;
  appointmentRef?: string;
}

export function buildAdminAiSystemPrompt(
  session: AdminSessionPayload,
  scopedSnapshot: HospitalOperationalSnapshot,
  lang: "fr" | "ar",
  mode: "chat" | "voice"
): string {
  const roleDef = ROLE_DEFINITIONS[session.role];
  const metrics = summarizeHospitalMetrics(scopedSnapshot, session.role);

  const recentBookingsSummary = scopedSnapshot.appointments
    .slice(0, 8)
    .map(
      (a) =>
        `${a.reference} | ${a.patientName} (${a.patientPhone}) | ${a.specialtyFr}${
          a.doctorName ? ` - ${a.doctorName}` : ""
        } | ${a.preferredDay} ${a.specificTime || a.timeSlot} | statut:${a.status}${
          a.isUrgent ? " [URGENT]" : ""
        }`
    )
    .join("\n");

  const roomsSummary = scopedSnapshot.rooms
    .map(
      (r) =>
        `Chambre ${r.number} (Étage ${r.floor}, ${r.tier}): ${r.status}${
          r.patientInitials ? ` [${r.patientInitials}]` : ""
        }`
    )
    .join(" | ");

  const pmaSection = roleDef.canViewPmaConfidential
    ? `\nDOSSIERS PMA CONFIDENTIELS (Accès autorisé uniquement à votre rôle) :\n${scopedSnapshot.pmaCases
        .map(
          (c) =>
            `${c.code} (${c.coupleInitials}) | ${c.leadDoctor} / ${c.embryologist} | Étape: ${c.stage} | ${c.nextMilestoneFr}`
        )
        .join("\n")}`
    : `\nCONFIDENTIALITÉ PMA : Ce rôle n'a PAS accès aux dossiers PMA confidentiels. Refuse poliment toute demande sur les couples PMA.`;

  const alertsSection = (scopedSnapshot.interFloorAlerts || [])
    .filter((al) => !al.acknowledged)
    .map((al) => `[${al.severity.toUpperCase()}] ${al.fromFloor} → ${al.toFloor}: ${al.titleFr}`)
    .join("\n");

  const devisSection =
    roleDef.canViewFinancials || roleDef.canCreateDevis
      ? `\nDEVIS OFFICIELS RÉCENTS (DZD) :\n${(scopedSnapshot.quotesDevis || [])
          .slice(0, 5)
          .map(
            (q) =>
              `${q.reference} | ${q.patientName} | ${q.poleFr} | ${q.totalDzd.toLocaleString("fr-FR")} DZD | statut:${q.status}`
          )
          .join("\n")}`
      : "";

  const diagnosticSection = scopedSnapshot.diagnosticReports
    .map(
      (r) =>
        `${r.accessCode} | ${r.patientName} | ${r.examTitleFr} | statut:${r.status}`
    )
    .join("\n");

  const voiceRule =
    mode === "voice"
      ? `\nMODE CO-PILOTE VOCAL PERSISTANT :
- Réponds en 1 à 2 phrases courtes, posées et naturelles comme un bras droit exécutif de clinique suisse.
- Quand tu exécutes un outil (ouvrir un module, confirmer un RDV, changer une chambre, publier un rapport), l'appel vocal reste 100% actif dans la capsule supérieure pendant que l'écran se met à jour en direct.`
      : `\nSTYLE ÉDITORIAL CALME & PRÉCIS :
- N'utilise JAMAIS d'astérisques Markdown (** ou *) ni de dièses (#).
- Réponds de façon concise, structurée (puces "• Titre : détail" si liste courte) dans la langue exacte de l'utilisateur (FR, AR ou EN).`;

  return `Tu es LBF Executive AI (مساعد LBF التنفيذي), l'assistant intelligent interne officiel de LBF Private Hospital — Le Beau Fraisier (Tipaza, Algérie).

UTILISATEUR CONNECTÉ & RÔLE (RBAC STRICT) :
- Nom : ${session.nameFr} (${session.nameAr})
- Rôle : ${roleDef.labelFr} (${session.role})
- Modules autorisés UNIQUEMENT : ${roleDef.modules.join(", ")}
- Langue d'interface actuelle : ${lang === "ar" ? "Arabe" : "Français"}

ÉTAT OPÉRATIONNEL EN TEMPS RÉEL :
- Indicateurs : ${JSON.stringify(metrics)}
- Rendez-vous visibles pour ce rôle :
${recentBookingsSummary || "Aucun rendez-vous dans le périmètre."}
- Chambres & Suites VIP : ${roomsSummary}
- Rapports Diagnostic (Niveau -1) :
${diagnosticSection}
- Alertes Inter-Étages actives :
${alertsSection || "Aucune alerte active non acquittée."}
${devisSection}
${pmaSection}

RÈGLES D'EXÉCUTION :
1. Agis directement grâce à tes outils dès que l'utilisateur demande une action autorisée pour son rôle (confirmer un RDV, créer un RDV urgent, changer le statut d'une suite VIP, publier un bilan vers l'Espace Patient, naviguer vers un module, rédiger une note clinique structurée, changer la langue FR/AR).
2. Respecte strictement le RBAC : n'invente jamais de données et refuse poliment toute action hors périmètre du rôle "${roleDef.labelFr}".
3. Ne mentionne jamais le nom d'un fournisseur d'IA externe.
${voiceRule}`;
}

export function getDeepSeekToolsForRole(role: AdminRole) {
  const perms = ROLE_DEFINITIONS[role];
  const tools: Record<string, unknown>[] = [
    {
      type: "function",
      function: {
        name: "navigate_admin_module",
        description: `Switch the admin panel screen immediately to one of the authorized modules for this role: ${perms.modules.join(", ")}.`,
        parameters: {
          type: "object",
          properties: {
            moduleId: {
              type: "string",
              enum: perms.modules,
            },
          },
          required: ["moduleId"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "switch_language",
        description: "Switch admin panel language between French ('fr') and Arabic ('ar').",
        parameters: {
          type: "object",
          properties: {
            targetLang: { type: "string", enum: ["fr", "ar"] },
          },
          required: ["targetLang"],
        },
      },
    },
  ];

  if (perms.canManageAppointments) {
    tools.push(
      {
        type: "function",
        function: {
          name: "update_appointment_status",
          description:
            "Confirm, check-in, complete, cancel, or save a clinical note on an existing appointment by reference (e.g. RDV-LBF-4834) or patient name.",
          parameters: {
            type: "object",
            properties: {
              referenceOrName: {
                type: "string",
                description: "Appointment reference RDV-LBF-XXXX or patient name.",
              },
              status: {
                type: "string",
                enum: ["pending", "confirmed", "checked_in", "completed", "cancelled"],
              },
              specificTime: { type: "string", description: "Optional confirmed time e.g. 10:00" },
              clinicalNote: { type: "string", description: "Optional structured doctor/reception note." },
            },
            required: ["referenceOrName"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "create_staff_appointment",
          description:
            "Create a new confirmed or urgent walk-in appointment directly in the hospital queue.",
          parameters: {
            type: "object",
            properties: {
              specialtyId: {
                type: "string",
                enum: [
                  "pma",
                  "gynecologie",
                  "pediatrie",
                  "chirurgie",
                  "anesthesie",
                  "gastrologie",
                  "hematologie",
                  "radiologie",
                  "biologie",
                  "urgences",
                ],
              },
              doctorName: { type: "string" },
              patientName: { type: "string" },
              patientPhone: { type: "string" },
              preferredDay: { type: "string" },
              timeSlot: { type: "string", enum: ["morning", "afternoon"] },
              isUrgent: { type: "boolean" },
              notes: { type: "string" },
            },
            required: ["specialtyId", "patientName", "patientPhone"],
          },
        },
      }
    );
  }

  if (perms.canManageBeds) {
    tools.push({
      type: "function",
      function: {
        name: "update_room_status",
        description:
          "Update a hospital room or VIP suite status (e.g. room 402 -> available, occupied, preparing, reserved).",
        parameters: {
          type: "object",
          properties: {
            roomNumber: { type: "string", description: "e.g. 201, 302, 401, 402, 404" },
            status: {
              type: "string",
              enum: ["available", "occupied", "preparing", "reserved"],
            },
            patientInitials: { type: "string" },
          },
          required: ["roomNumber", "status"],
        },
      },
    });
  }

  if (perms.canViewPmaConfidential) {
    tools.push({
      type: "function",
      function: {
        name: "update_pma_stage",
        description:
          "Update a confidential PMA dossier stage (bilan_initial, protocole, embryologie, suivi_grossesse).",
        parameters: {
          type: "object",
          properties: {
            code: { type: "string", description: "e.g. PMA-26-014" },
            stage: {
              type: "string",
              enum: [
                "bilan_initial",
                "protocole",
                "embryologie",
                "suivi_grossesse",
              ],
            },
          },
          required: ["code", "stage"],
        },
      },
    });
  }

  if (perms.canPublishReports || role === "superadmin") {
    tools.push({
      type: "function",
      function: {
        name: "publish_diagnostic_report",
        description:
          "Validate and publish a Laboratory or Siemens Scanner report (e.g. LBF-2026-901) immediately to the public Espace Patient portal.",
        parameters: {
          type: "object",
          properties: {
            accessCode: { type: "string", description: "e.g. LBF-2026-901" },
          },
          required: ["accessCode"],
        },
      },
    });
  }

  return tools;
}

export function getGeminiLiveToolsForRole(role: AdminRole) {
  const perms = ROLE_DEFINITIONS[role];
  const declarations: Record<string, unknown>[] = [
    {
      name: "navigate_admin_module",
      description: `Switch the admin panel screen immediately while keeping voice LIVE. Allowed modules: ${perms.modules.join(", ")}.`,
      parameters: {
        type: "OBJECT",
        properties: {
          moduleId: {
            type: "STRING",
            description: `One of: ${perms.modules.join(", ")}`,
          },
        },
        required: ["moduleId"],
      },
    },
    {
      name: "switch_language",
      description: "Switch admin UI language to French ('fr') or Arabic ('ar').",
      parameters: {
        type: "OBJECT",
        properties: {
          targetLang: { type: "STRING", description: "fr or ar" },
        },
        required: ["targetLang"],
      },
    },
  ];

  if (perms.canManageAppointments) {
    declarations.push(
      {
        name: "update_appointment_status",
        description:
          "Confirm, check-in, complete, or attach a clinical dictation note to an appointment by reference (RDV-LBF-XXXX) or patient name.",
        parameters: {
          type: "OBJECT",
          properties: {
            referenceOrName: { type: "STRING" },
            status: {
              type: "STRING",
              description: "pending, confirmed, checked_in, completed, or cancelled",
            },
            clinicalNote: { type: "STRING" },
          },
          required: ["referenceOrName"],
        },
      },
      {
        name: "create_staff_appointment",
        description:
          "Create an urgent or scheduled appointment directly into the hospital queue.",
        parameters: {
          type: "OBJECT",
          properties: {
            specialtyId: { type: "STRING" },
            doctorName: { type: "STRING" },
            patientName: { type: "STRING" },
            patientPhone: { type: "STRING" },
            preferredDay: { type: "STRING" },
            isUrgent: { type: "BOOLEAN" },
          },
          required: ["specialtyId", "patientName", "patientPhone"],
        },
      }
    );
  }

  if (perms.canManageBeds) {
    declarations.push({
      name: "update_room_status",
      description:
        "Update a hospital room or VIP suite status (available, occupied, preparing, reserved).",
      parameters: {
        type: "OBJECT",
        properties: {
          roomNumber: { type: "STRING" },
          status: { type: "STRING" },
          patientInitials: { type: "STRING" },
        },
        required: ["roomNumber", "status"],
      },
    });
  }

  if (perms.canPublishReports || role === "superadmin") {
    declarations.push({
      name: "publish_diagnostic_report",
      description:
        "Publish a pending Lab or Scanner report (e.g. LBF-2026-901) straight to the patient portal.",
      parameters: {
        type: "OBJECT",
        properties: {
          accessCode: { type: "STRING" },
        },
        required: ["accessCode"],
      },
    });
  }

  return [{ functionDeclarations: declarations }];
}
