import {
  DAYS_OF_WEEK,
  HOSPITAL_INFO,
  MEDICAL_TEAM,
  SPECIALTIES,
  WEEKLY_SCHEDULE,
  getPractitionersForSpecialty,
  type DayKey,
  type SpecialtyId,
} from "@/data/hospitalData";

export type ConciergeSectionId =
  | "poles"
  | "pma"
  | "planning"
  | "espace-patient"
  | "plateau"
  | "fondateurs"
  | "equipe"
  | "temoignages"
  | "faq"
  | "contact";

export interface LiveBookingPatch {
  seq: number;
  specialtyId?: SpecialtyId;
  doctorId?: string;
  day?: DayKey;
  period?: "morning" | "afternoon";
  specificSlot?: string;
  patientName?: string;
  patientPhone?: string;
  notes?: string;
  urgent?: boolean;
  targetStep?: 1 | 2 | 3 | 4;
  confirmNow?: boolean;
  reference?: string;
}

export interface ConfirmedAiBooking {
  reference: string;
  specialtyId: SpecialtyId;
  specialtyFr: string;
  specialtyAr: string;
  doctorId?: string;
  doctorName?: string;
  preferredDay: string;
  timeSlot: "morning" | "afternoon";
  patientName: string;
  patientPhone: string;
  notes?: string;
  isUrgent?: boolean;
  createdAt: string;
  whatsappUrl: string;
}

export type ConciergeClientAction =
  | {
      type: "booking_confirmed";
      booking: ConfirmedAiBooking;
    }
  | {
      type: "open_booking_modal";
      specialtyId?: SpecialtyId;
      day?: DayKey;
      doctorId?: string;
      note?: string;
      labelFr: string;
      labelAr: string;
      autoExecute?: boolean;
    }
  | {
      type: "open_patient_portal";
      labelFr: string;
      labelAr: string;
      autoExecute?: boolean;
    }
  | {
      type: "navigate_to_section";
      sectionId: ConciergeSectionId;
      labelFr: string;
      labelAr: string;
      autoExecute?: boolean;
    }
  | {
      type: "switch_language";
      targetLang: "fr" | "ar";
      autoExecute: true;
    }
  | {
      type: "quick_contact";
      channel: "call_mobile" | "call_landline" | "whatsapp" | "maps";
      labelFr: string;
      labelAr: string;
      href: string;
    };

export const VALID_SPECIALTY_IDS: SpecialtyId[] = [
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
];

export const VALID_SECTION_IDS: ConciergeSectionId[] = [
  "poles",
  "pma",
  "planning",
  "espace-patient",
  "plateau",
  "fondateurs",
  "equipe",
  "temoignages",
  "faq",
  "contact",
];

export const SECTION_LABELS: Record<
  ConciergeSectionId,
  { fr: string; ar: string }
> = {
  poles: { fr: "Voir les Pôles Médicaux", ar: "عرض الأقطاب الطبية" },
  pma: { fr: "Découvrir le Centre PMA", ar: "استكشاف مركز PMA" },
  planning: { fr: "Consulter le Planning", ar: "الاطلاع على جدول الاستشارات" },
  "espace-patient": {
    fr: "Accéder aux Résultats",
    ar: "الدخول لنتائج التحاليل والأشعة",
  },
  plateau: { fr: "Explorer les 7 Étages & VIP", ar: "استكشاف الطوابق السبعة والأجنحة" },
  fondateurs: { fr: "Voir les Co-Fondateurs", ar: "التعرف على المؤسسين" },
  equipe: { fr: "Découvrir l'Équipe Médicale", ar: "عرض الطاقم الطبي" },
  temoignages: { fr: "Lire les Avis Patients", ar: "قراءة آراء المرضى" },
  faq: { fr: "Consulter la FAQ", ar: "الأسئلة الشائعة" },
  contact: { fr: "Voir l'Accès & Carte GPS", ar: "الموقع والخريطة والاتصال" },
};

export function normalizeSpecialtyId(raw?: string): SpecialtyId | undefined {
  if (!raw) return undefined;
  const v = raw.toLowerCase().trim();
  if (VALID_SPECIALTY_IDS.includes(v as SpecialtyId)) {
    return v as SpecialtyId;
  }
  if (/(pma|fiv|icsi|fertil|انجاب|إنجاب|خصوب)/.test(v)) return "pma";
  if (/(gyn|matern|obstet|accouch|grossess|نساء|توليد|حمل|ولاد)/.test(v))
    return "gynecologie";
  if (/(ped|péd|neonat|néonat|enfant|bébé|اطفال|أطفال|رضيع)/.test(v))
    return "pediatrie";
  if (/(chir|surg|coelio|cœlio|hernie|جراح|عملي)/.test(v)) return "chirurgie";
  if (/(anesth|rean|réan|perid|périd|تخدير|إنعاش)/.test(v)) return "anesthesie";
  if (/(gastro|endo|colo|fibro|cpre|هضم|تنظير)/.test(v)) return "gastrologie";
  if (/(hemat|hémat|sang|دم)/.test(v)) return "hematologie";
  if (/(radio|scan|imager|echo|écho|mammo|اشع|أشع|سكانير)/.test(v))
    return "radiologie";
  if (/(bio|lab|analys|مخبر|تحاليل)/.test(v)) return "biologie";
  if (/(urg|emerg|طارئ|استعجال)/.test(v)) return "urgences";
  return undefined;
}

export function normalizeDayKey(raw?: string): DayKey | undefined {
  if (!raw) return undefined;
  const v = raw.toLowerCase().trim();
  if (/(dim|sun|أحد|احد)/.test(v)) return "dimanche";
  if (/(lun|mon|إثنين|اثنين|الاثنين)/.test(v)) return "lundi";
  if (/(mar|tue|ثلاثاء)/.test(v)) return "mardi";
  if (/(mer|wed|أربعاء|اربعاء)/.test(v)) return "mercredi";
  if (/(jeu|thu|خميس)/.test(v)) return "jeudi";
  if (/(ven|fri|جمعة|جمعه)/.test(v)) return "vendredi";
  if (/(sam|sat|سبت)/.test(v)) return "samedi";
  return undefined;
}

export function normalizeSectionId(raw?: string): ConciergeSectionId | undefined {
  if (!raw) return undefined;
  const v = raw.toLowerCase().trim().replace(/^#/, "");
  if (VALID_SECTION_IDS.includes(v as ConciergeSectionId)) {
    return v as ConciergeSectionId;
  }
  if (/(pole|spec|service|depart)/.test(v)) return "poles";
  if (/(pma|fertil|fiv)/.test(v)) return "pma";
  if (/(plan|sched|horair|jour)/.test(v)) return "planning";
  if (/(port|result|lab|espace)/.test(v)) return "espace-patient";
  if (/(plat|floor|etage|vip|suite|galer|equip)/.test(v)) return "plateau";
  if (/(fond|found|dir)/.test(v)) return "fondateurs";
  if (/(equip|team|doct|medec)/.test(v)) return "equipe";
  if (/(temoign|review|avis)/.test(v)) return "temoignages";
  if (/(faq|quest)/.test(v)) return "faq";
  if (/(contact|map|loc|adres|phone|urg)/.test(v)) return "contact";
  return undefined;
}

export function resolveDoctorMatch(
  rawDoctor?: string,
  specialtyId?: SpecialtyId
): { id: string; name: string } | undefined {
  if (!rawDoctor) return undefined;
  const q = rawDoctor.toLowerCase().trim();
  const pool = specialtyId
    ? getPractitionersForSpecialty(specialtyId)
    : MEDICAL_TEAM;

  const matched =
    pool.find(
      (doc) =>
        doc.id.toLowerCase() === q ||
        doc.name.fr.toLowerCase().includes(q) ||
        doc.name.ar.includes(rawDoctor.trim())
    ) ||
    MEDICAL_TEAM.find(
      (doc) =>
        doc.id.toLowerCase() === q ||
        doc.name.fr.toLowerCase().includes(q) ||
        doc.name.ar.includes(rawDoctor.trim())
    );

  return matched ? { id: matched.id, name: matched.name.fr } : undefined;
}

export function buildConfirmedBooking(args: {
  specialtyId?: string;
  doctorName?: string;
  preferredDay?: string;
  timeSlot?: string;
  patientName?: string;
  patientPhone?: string;
  notes?: string;
  isUrgent?: boolean;
}): ConfirmedAiBooking {
  const specialtyId = normalizeSpecialtyId(args.specialtyId) || "gynecologie";
  const spec = SPECIALTIES[specialtyId];
  const matchedDoc = resolveDoctorMatch(args.doctorName, specialtyId);
  const timeSlot: "morning" | "afternoon" =
    args.timeSlot && /(after|soir|après|apres|مساء)/.test(args.timeSlot.toLowerCase())
      ? "afternoon"
      : "morning";

  const preferredDay =
    args.preferredDay?.trim() ||
    (specialtyId === "hematologie" ? "Jeudi (08h00)" : "Prochain créneau disponible");
  const patientName = args.patientName?.trim() || "Patient LBF";
  const patientPhone = args.patientPhone?.trim() || "";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const reference = `RDV-LBF-${randomDigits}`;

  const periodLabel = timeSlot === "morning" ? "Matin (08h00–12h30)" : "Après-midi (13h30–17h00)";
  const waSummary = [
    `Bonjour LBF Private Hospital Tipaza,`,
    `Je confirme ma demande de rendez-vous enregistrée via LBF Care :`,
    `• Référence : ${reference}`,
    `• Service : ${spec.name.fr}`,
    matchedDoc ? `• Praticien : ${matchedDoc.name}` : null,
    `• Créneau souhaité : ${preferredDay} — ${periodLabel}`,
    `• Patient : ${patientName}`,
    patientPhone ? `• Téléphone : ${patientPhone}` : null,
    args.notes ? `• Motif : ${args.notes.trim()}` : null,
    args.isUrgent ? `• Priorité : Demande prioritaire` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    reference,
    specialtyId,
    specialtyFr: spec.name.fr,
    specialtyAr: spec.name.ar,
    doctorId: matchedDoc?.id,
    doctorName: matchedDoc?.name,
    preferredDay,
    timeSlot,
    patientName,
    patientPhone,
    notes: args.notes?.trim() || undefined,
    isUrgent: Boolean(args.isUrgent),
    createdAt: new Date().toISOString(),
    whatsappUrl: `https://wa.me/213550874242?text=${encodeURIComponent(waSummary)}`,
  };
}

export function queryHospitalSchedule(params: {
  day?: string;
  specialty?: string;
}): string {
  const dayKey = normalizeDayKey(params.day);
  const specId = normalizeSpecialtyId(params.specialty);

  const filtered = WEEKLY_SCHEDULE.filter((item) => {
    if (dayKey && item.day !== dayKey) return false;
    if (specId && item.specialtyId !== specId) return false;
    return true;
  });

  if (filtered.length === 0) {
    return JSON.stringify({
      found: false,
      note: "Urgences, Scanner, Laboratoire, Maternité et Pédiatrie d'urgence restent ouverts 24/24h et 7/7j. Pour un créneau spécifique, appeler 0550 87 42 42.",
    });
  }

  const rows = filtered.slice(0, 12).map((slot) => {
    const dayObj = DAYS_OF_WEEK.find((d) => d.key === slot.day);
    const spec = SPECIALTIES[slot.specialtyId];
    const doctors = getPractitionersForSpecialty(slot.specialtyId).map(
      (doc) => doc.name.fr
    );
    return {
      dayFr: dayObj?.label.fr || slot.day,
      dayAr: dayObj?.label.ar || slot.day,
      specialtyId: slot.specialtyId,
      specialtyFr: spec.name.fr,
      specialtyAr: spec.name.ar,
      hoursFr: slot.hours.fr,
      hoursAr: slot.hours.ar,
      location: slot.location.fr,
      doctors,
      note: slot.note?.fr || null,
    };
  });

  return JSON.stringify({
    found: true,
    count: rows.length,
    slots: rows,
  });
}

export function downloadBookingIcs(booking: ConfirmedAiBooking) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const d = String(tomorrow.getDate()).padStart(2, "0");
  const startH = booking.timeSlot === "morning" ? "090000" : "140000";
  const endH = booking.timeSlot === "morning" ? "093000" : "143000";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LBF Private Hospital//LBF Care//FR",
    "BEGIN:VEVENT",
    `UID:${booking.reference}@lebeaufraisier.dz`,
    `DTSTART;TZID=Africa/Algiers:${y}${m}${d}T${startH}`,
    `DTEND;TZID=Africa/Algiers:${y}${m}${d}T${endH}`,
    `SUMMARY:RDV LBF — ${booking.specialtyFr} (${booking.reference})`,
    `LOCATION:LBF Private Hospital, Ilot 264, Lot 10, Tipaza 42000, Algerie`,
    `DESCRIPTION:Reference: ${booking.reference}\\nPatient: ${booking.patientName}\\nCreneau souhaite: ${booking.preferredDay}\\nAccueil: ${HOSPITAL_INFO.phoneMobileDisplay}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${booking.reference}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * OpenAI-compatible Tool Definitions for DeepSeek Chat (`/api/chat`)
 */
export const DEEPSEEK_CONCIERGE_TOOLS = [
  {
    type: "function" as const,
    function: {
      name: "create_appointment",
      description:
        "Register and confirm an appointment request at LBF Private Hospital directly in the chat once the patient has provided at least: specialty/department, their full name, and their phone number (plus preferred day/period if mentioned). Generates an official RDV-LBF reference card with WhatsApp confirmation and calendar export.",
      parameters: {
        type: "object",
        properties: {
          specialtyId: {
            type: "string",
            enum: VALID_SPECIALTY_IDS,
            description: "Target medical department ID.",
          },
          doctorName: {
            type: "string",
            description: "Optional preferred doctor name if requested by the patient.",
          },
          preferredDay: {
            type: "string",
            description:
              "Preferred day or date (e.g. 'Jeudi 08h00', 'Dimanche', 'Tomorrow', 'الخميس').",
          },
          timeSlot: {
            type: "string",
            enum: ["morning", "afternoon"],
            description: "Preferred period: morning (08h00-12h30) or afternoon (13h30-17h00).",
          },
          patientName: {
            type: "string",
            description: "Patient full name.",
          },
          patientPhone: {
            type: "string",
            description: "Patient phone number (e.g. 0550..., 06..., 07...).",
          },
          notes: {
            type: "string",
            description: "Optional brief reason for visit or special request.",
          },
          isUrgent: {
            type: "boolean",
            description: "True if priority/urgent consultation requested.",
          },
        },
        required: ["specialtyId", "patientName", "patientPhone"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "open_booking_modal",
      description:
        "Open the interactive LBF visual booking calendar modal pre-filled with specialty, preferred day, doctor, or notes — ideal when the patient wants to browse dates visually or clicks to reserve without typing all info.",
      parameters: {
        type: "object",
        properties: {
          specialtyId: {
            type: "string",
            enum: VALID_SPECIALTY_IDS,
          },
          preferredDay: {
            type: "string",
            description: "Day of week (dimanche..samedi).",
          },
          doctorName: {
            type: "string",
          },
          note: {
            type: "string",
          },
          autoOpen: {
            type: "boolean",
            description:
              "Set true only if the patient explicitly asks to open the booking form/calendar immediately.",
          },
        },
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "check_schedule",
      description:
        "Look up verified weekly consultation hours and assigned doctors at LBF Private Hospital by day of the week and/or medical specialty.",
      parameters: {
        type: "object",
        properties: {
          day: {
            type: "string",
            description: "Day of week in FR, AR, or EN (e.g. jeudi, Thursday, الخميس).",
          },
          specialty: {
            type: "string",
            description: "Specialty name or ID (e.g. hematologie, gastrologie, pma).",
          },
        },
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "open_patient_portal",
      description:
        "Give the patient direct access to the LBF Patient Portal to view or download lab analyses and radiology/scanner reports (demo code LBF-2026-842).",
      parameters: {
        type: "object",
        properties: {
          autoOpen: {
            type: "boolean",
            description: "True if the patient explicitly wants to open the results portal right now.",
          },
        },
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "navigate_to_section",
      description:
        "Guide or scroll the patient to a specific section of the LBF Private Hospital website (poles, pma, planning, espace-patient, plateau, fondateurs, equipe, temoignages, faq, contact).",
      parameters: {
        type: "object",
        properties: {
          sectionId: {
            type: "string",
            enum: VALID_SECTION_IDS,
          },
          autoScroll: {
            type: "boolean",
            description: "True if the user asked to go to/show that section right now.",
          },
        },
        required: ["sectionId"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "switch_language",
      description:
        "Switch the entire LBF Private Hospital website interface language between French (fr, LTR) and Arabic (ar, RTL).",
      parameters: {
        type: "object",
        properties: {
          targetLang: {
            type: "string",
            enum: ["fr", "ar"],
          },
        },
        required: ["targetLang"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "quick_contact",
      description:
        "Provide instant one-tap contact or navigation actions for LBF Private Hospital (24/7 emergency call, landline, WhatsApp reception, or Google Maps GPS directions to Tipaza).",
      parameters: {
        type: "object",
        properties: {
          channel: {
            type: "string",
            enum: ["call_mobile", "call_landline", "whatsapp", "maps"],
          },
        },
        required: ["channel"],
      },
    },
  },
];

/**
 * Gemini 4 Live Tool Declarations (`bidiGenerateContentSetup.tools`)
 * Persistent Co-Pilot tools: the voice call stays 100% live in a floating Dynamic Pill
 * while the patient watches forms fill, modals open, and sections scroll in real time.
 */
export const GEMINI_LIVE_TOOLS = [
  {
    functionDeclarations: [
      {
        name: "open_booking_modal",
        description:
          "Open the interactive booking modal on screen while keeping the voice call LIVE in a top pill. Call this immediately when the patient wants to reserve or browse slots, pre-filling any specialty, doctor, day, period, name, or phone already mentioned.",
        parameters: {
          type: "OBJECT",
          properties: {
            specialtyId: {
              type: "STRING",
              description:
                "One of: pma, gynecologie, pediatrie, chirurgie, anesthesie, gastrologie, hematologie, radiologie, biologie, urgences",
            },
            preferredDay: {
              type: "STRING",
              description: "Day of week: dimanche, lundi, mardi, mercredi, jeudi, vendredi, samedi",
            },
            timeSlot: {
              type: "STRING",
              description: "morning or afternoon",
            },
            doctorName: { type: "STRING" },
            patientName: { type: "STRING" },
            patientPhone: { type: "STRING" },
            notes: { type: "STRING" },
          },
        },
      },
      {
        name: "update_booking_form",
        description:
          "Live-fill or update fields inside the open appointment booking form right before the patient's eyes while staying on the voice call. Set confirmNow=true once specialty, patientName, and patientPhone are known to finalize Step 4 and display the official RDV-LBF reference on screen.",
        parameters: {
          type: "OBJECT",
          properties: {
            specialtyId: {
              type: "STRING",
              description:
                "One of: pma, gynecologie, pediatrie, chirurgie, anesthesie, gastrologie, hematologie, radiologie, biologie, urgences",
            },
            doctorName: { type: "STRING" },
            preferredDay: { type: "STRING" },
            timeSlot: { type: "STRING", description: "morning or afternoon" },
            specificSlot: { type: "STRING", description: "e.g. 09:00, 10:30, 14:00" },
            patientName: { type: "STRING" },
            patientPhone: { type: "STRING" },
            notes: { type: "STRING" },
            isUrgent: { type: "BOOLEAN" },
            confirmNow: {
              type: "BOOLEAN",
              description:
                "Set true to finalize and display the confirmed RDV-LBF reference screen once patientName and patientPhone are provided.",
            },
          },
        },
      },
      {
        name: "create_appointment",
        description:
          "Directly confirm and display the finalized appointment card (Step 4, RDV-LBF reference) when you already have specialty, patientName, and patientPhone.",
        parameters: {
          type: "OBJECT",
          properties: {
            specialtyId: {
              type: "STRING",
              description:
                "One of: pma, gynecologie, pediatrie, chirurgie, anesthesie, gastrologie, hematologie, radiologie, biologie, urgences",
            },
            doctorName: { type: "STRING" },
            preferredDay: { type: "STRING" },
            timeSlot: { type: "STRING", description: "morning or afternoon" },
            patientName: { type: "STRING" },
            patientPhone: { type: "STRING" },
            notes: { type: "STRING" },
          },
          required: ["specialtyId", "patientName", "patientPhone"],
        },
      },
      {
        name: "open_patient_portal",
        description:
          "Open the Patient Portal modal on screen while staying LIVE on voice so the user can check laboratory and radiology reports. Set autoDemoUnlock=true if the user asks to preview the demo results.",
        parameters: {
          type: "OBJECT",
          properties: {
            autoDemoUnlock: {
              type: "BOOLEAN",
              description: "True to auto-fill demo code LBF-2026-842 and unlock sample lab/radiology reports.",
            },
          },
        },
      },
      {
        name: "navigate_to_section",
        description:
          "Close any blocking modal and smoothly scroll the website to a requested section while keeping the voice call LIVE: poles, pma, planning, espace-patient, plateau, fondateurs, equipe, temoignages, faq, contact.",
        parameters: {
          type: "OBJECT",
          properties: {
            sectionId: { type: "STRING" },
          },
          required: ["sectionId"],
        },
      },
      {
        name: "close_active_modal",
        description:
          "Close any currently open booking or patient portal modal while keeping the voice call LIVE.",
        parameters: {
          type: "OBJECT",
          properties: {},
        },
      },
      {
        name: "switch_language",
        description: "Switch website language to French ('fr') or Arabic ('ar') while staying LIVE on voice.",
        parameters: {
          type: "OBJECT",
          properties: {
            targetLang: { type: "STRING", description: "fr or ar" },
          },
          required: ["targetLang"],
        },
      },
    ],
  },
];
