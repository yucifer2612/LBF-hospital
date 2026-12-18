import {
  DAYS_OF_WEEK,
  FOUNDERS,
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

export interface ChatScheduleSlotItem {
  id: string;
  day: DayKey;
  dayFr: string;
  dayAr: string;
  specialtyId: SpecialtyId;
  specialtyFr: string;
  specialtyAr: string;
  hoursFr: string;
  hoursAr: string;
  locationFr: string;
  locationAr: string;
  featured?: boolean;
}

export interface ChatDoctorCardItem {
  id: string;
  specialtyId: SpecialtyId;
  nameFr: string;
  nameAr: string;
  roleFr: string;
  roleAr: string;
  specialtyFr: string;
  specialtyAr: string;
  floorFr: string;
  floorAr: string;
  daysFr: string;
  daysAr: string;
  image: string;
  objectPosition?: string;
}

export type ConciergeClientAction =
  | {
      type: "booking_confirmed";
      booking: ConfirmedAiBooking;
    }
  | {
      type: "inline_booking_widget";
      specialtyId?: SpecialtyId;
      day?: DayKey;
      timeSlot?: "morning" | "afternoon";
      doctorId?: string;
      doctorName?: string;
      note?: string;
    }
  | {
      type: "schedule_card";
      titleFr: string;
      titleAr: string;
      slots: ChatScheduleSlotItem[];
    }
  | {
      type: "doctor_cards";
      doctors: ChatDoctorCardItem[];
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
      autoDemoUnlock?: boolean;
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
  plateau: {
    fr: "Explorer les 7 Étages & VIP",
    ar: "استكشاف الطوابق السبعة والأجنحة",
  },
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

export function normalizeSectionId(
  raw?: string
): ConciergeSectionId | undefined {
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
    : [
        ...FOUNDERS.map((f) => ({ id: f.id, name: f.name })),
        ...MEDICAL_TEAM.map((m) => ({ id: m.id, name: m.name })),
      ];

  const matched =
    pool.find(
      (doc) =>
        doc.id.toLowerCase() === q ||
        doc.name.fr.toLowerCase().includes(q) ||
        doc.name.ar.includes(rawDoctor.trim())
    ) ||
    FOUNDERS.find(
      (f) =>
        f.id.toLowerCase() === q ||
        f.name.fr.toLowerCase().includes(q) ||
        f.name.ar.includes(rawDoctor.trim())
    ) ||
    MEDICAL_TEAM.find(
      (doc) =>
        doc.id.toLowerCase() === q ||
        doc.name.fr.toLowerCase().includes(q) ||
        doc.name.ar.includes(rawDoctor.trim())
    );

  return matched ? { id: matched.id, name: matched.name.fr } : undefined;
}

export function buildDoctorCards(params: {
  specialty?: string;
  doctorName?: string;
}): ChatDoctorCardItem[] {
  const specId = normalizeSpecialtyId(params.specialty);
  const cards: ChatDoctorCardItem[] = [];
  const seen = new Set<string>();

  const pushPractitioner = (
    doc: {
      id: string;
      name: { fr: string; ar: string };
      role: { fr: string; ar: string };
      image: string;
      objectPosition?: string;
    },
    targetSpec: SpecialtyId
  ) => {
    if (seen.has(doc.id)) return;
    seen.add(doc.id);
    const spec = SPECIALTIES[targetSpec];
    cards.push({
      id: doc.id,
      specialtyId: targetSpec,
      nameFr: doc.name.fr,
      nameAr: doc.name.ar,
      roleFr: doc.role.fr,
      roleAr: doc.role.ar,
      specialtyFr: spec.name.fr,
      specialtyAr: spec.name.ar,
      floorFr: spec.floor.fr,
      floorAr: spec.floor.ar,
      daysFr: spec.consultationDays.fr,
      daysAr: spec.consultationDays.ar,
      image: doc.image,
      objectPosition: doc.objectPosition,
    });
  };

  if (params.doctorName?.trim()) {
    const q = params.doctorName.toLowerCase().trim();
    for (const f of FOUNDERS) {
      if (
        f.id.toLowerCase() === q ||
        f.name.fr.toLowerCase().includes(q) ||
        f.name.ar.includes(params.doctorName.trim())
      ) {
        pushPractitioner(
          {
            id: f.id,
            name: f.name,
            role: f.title,
            image:
              f.id === "dr-awatef-chebila"
                ? "/images/dr-chebila-scrub.jpg"
                : f.image,
            objectPosition:
              f.id === "dr-awatef-chebila" ? "center 15%" : f.objectPosition,
          },
          specId || f.specialtyId
        );
      }
    }
    for (const m of MEDICAL_TEAM) {
      if (
        m.id.toLowerCase() === q ||
        m.name.fr.toLowerCase().includes(q) ||
        m.name.ar.includes(params.doctorName.trim())
      ) {
        pushPractitioner(m, specId || m.specialtyId);
      }
    }
  }

  if (cards.length === 0 && specId) {
    const practitioners = getPractitionersForSpecialty(specId);
    for (const p of practitioners.slice(0, 3)) {
      pushPractitioner(p, specId);
    }
  }

  return cards.slice(0, 3);
}

export function queryScheduleCardItems(params: {
  day?: string;
  specialty?: string;
}): {
  titleFr: string;
  titleAr: string;
  slots: ChatScheduleSlotItem[];
  summaryJson: string;
} {
  const dayKey = normalizeDayKey(params.day);
  const specId = normalizeSpecialtyId(params.specialty);

  const filtered = WEEKLY_SCHEDULE.filter((item) => {
    if (dayKey && item.day !== dayKey) return false;
    if (specId && item.specialtyId !== specId) return false;
    return true;
  });

  const dayObj = dayKey
    ? DAYS_OF_WEEK.find((d) => d.key === dayKey)
    : undefined;
  const specObj = specId ? SPECIALTIES[specId] : undefined;

  const titleFr =
    dayObj && specObj
      ? `${specObj.name.fr} — ${dayObj.label.fr}`
      : dayObj
      ? `Planning du ${dayObj.label.fr}`
      : specObj
      ? `Horaires — ${specObj.name.fr}`
      : "Planning des Consultations";

  const titleAr =
    dayObj && specObj
      ? `${specObj.name.ar} — ${dayObj.label.ar}`
      : dayObj
      ? `جدول استشارات يوم ${dayObj.label.ar}`
      : specObj
      ? `مواعيد ${specObj.name.ar}`
      : "جدول الاستشارات الأسبوعي";

  const slots: ChatScheduleSlotItem[] = filtered.slice(0, 8).map((slot) => {
    const dObj = DAYS_OF_WEEK.find((d) => d.key === slot.day);
    const sp = SPECIALTIES[slot.specialtyId];
    return {
      id: slot.id,
      day: slot.day,
      dayFr: dObj?.label.fr || slot.day,
      dayAr: dObj?.label.ar || slot.day,
      specialtyId: slot.specialtyId,
      specialtyFr: sp.name.fr,
      specialtyAr: sp.name.ar,
      hoursFr: slot.hours.fr,
      hoursAr: slot.hours.ar,
      locationFr: slot.location.fr,
      locationAr: slot.location.ar,
      featured: slot.featured,
    };
  });

  if (slots.length === 0) {
    return {
      titleFr,
      titleAr,
      slots: [],
      summaryJson: JSON.stringify({
        found: false,
        note: "Urgences, Scanner, Laboratoire, Maternité et Pédiatrie d'urgence restent ouverts 24/24h et 7/7j. Pour un créneau spécifique, appeler 0550 87 42 42.",
      }),
    };
  }

  return {
    titleFr,
    titleAr,
    slots,
    summaryJson: JSON.stringify({
      found: true,
      count: slots.length,
      slots: slots.map((s) => ({
        dayFr: s.dayFr,
        dayAr: s.dayAr,
        specialtyId: s.specialtyId,
        specialtyFr: s.specialtyFr,
        hoursFr: s.hoursFr,
        location: s.locationFr,
        doctors: getPractitionersForSpecialty(s.specialtyId).map(
          (doc) => doc.name.fr
        ),
      })),
    }),
  };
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
    args.timeSlot &&
    /(after|soir|après|apres|مساء)/.test(args.timeSlot.toLowerCase())
      ? "afternoon"
      : "morning";

  const preferredDay =
    args.preferredDay?.trim() ||
    (specialtyId === "hematologie"
      ? "Jeudi (08h00)"
      : "Prochain créneau disponible");
  const patientName = args.patientName?.trim() || "Patient LBF";
  const patientPhone = args.patientPhone?.trim() || "";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const reference = `RDV-LBF-${randomDigits}`;

  const periodLabel =
    timeSlot === "morning"
      ? "Matin (08h00–12h30)"
      : "Après-midi (13h30–17h00)";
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
    whatsappUrl: `https://wa.me/213550874242?text=${encodeURIComponent(
      waSummary
    )}`,
  };
}

export function detectMessageLanguage(
  text: string,
  fallback: "fr" | "ar"
): "fr" | "ar" | "en" {
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (
    /\b(want|book|reserve|schedule|doctor|hours|open|where|results|please|help|emergency|need|can you|show me)\b/i.test(
      text
    )
  ) {
    return "en";
  }
  return fallback;
}

export function computeSmartFollowUps(
  msgLang: "fr" | "ar" | "en",
  actions: ConciergeClientAction[],
  suggestedSpecialtyId?: SpecialtyId
): string[] {
  const hasBookingConfirmed = actions.some(
    (a) => a.type === "booking_confirmed"
  );
  const hasInlineWidget = actions.some(
    (a) => a.type === "inline_booking_widget"
  );
  const hasSchedule = actions.some((a) => a.type === "schedule_card");
  const hasDoctors = actions.some((a) => a.type === "doctor_cards");
  const hasPortal = actions.some((a) => a.type === "open_patient_portal");

  if (hasBookingConfirmed) {
    if (msgLang === "ar") {
      return [
        "أرني موقع المستشفى على الخريطة",
        "افتح فضاء نتائج التحاليل",
        "أرني الأجنحة والغرف VIP",
      ];
    }
    if (msgLang === "en") {
      return [
        "Show me GPS directions to Tipaza",
        "Open lab results portal demo",
        "Explore VIP suites & 7 floors",
      ];
    }
    return [
      "Itinéraire GPS vers Tipaza",
      "Ouvrir l'Espace Résultats",
      "Voir les 7 étages & suites VIP",
    ];
  }

  if (hasInlineWidget) {
    if (msgLang === "ar") {
      return ["عرض جدول يوم الخميس", "من هم الأطباء المتاحون؟"];
    }
    if (msgLang === "en") {
      return ["Check Thursday schedule", "Show available doctors"];
    }
    return ["Voir le planning du jeudi", "Découvrir nos médecins"];
  }

  if (hasDoctors) {
    if (msgLang === "ar") {
      return ["احجز لي موعداً الآن", "ما هي أيام الاستشارة؟", "أرني الموقع على الخريطة"];
    }
    if (msgLang === "en") {
      return ["Reserve an appointment", "Check consultation days", "Show GPS directions"];
    }
    return ["Réserver un rendez-vous", "Voir les jours de consultation", "Accès & carte GPS"];
  }

  if (hasSchedule) {
    if (msgLang === "ar") {
      return ["احجز لي موعداً الآن", "من هم الأطباء المتخصصون؟", "هل المخبر مفتوح اليوم؟"];
    }
    if (msgLang === "en") {
      return ["Book one of these slots", "Show the doctors", "Lab & Scanner hours"];
    }
    return ["Réserver un créneau", "Voir les spécialistes", "Horaires Scanner & Labo"];
  }

  if (hasPortal) {
    if (msgLang === "ar") {
      return ["افتح نموذج النتائج التجريبي", "احجز استشارة لشرح النتائج"];
    }
    if (msgLang === "en") {
      return ["Unlock demo results preview", "Book a doctor consultation"];
    }
    return ["Ouvrir l'aperçu démo (LBF-2026-842)", "Prendre rendez-vous avec un médecin"];
  }

  if (suggestedSpecialtyId === "pma") {
    if (msgLang === "ar") {
      return ["احجز استشارة سرية في PMA", "تعرّف على أطباء مركز PMA", "عرض الطابق الثاني"];
    }
    if (msgLang === "en") {
      return ["Book a confidential PMA visit", "Meet the PMA specialists", "View Thursday schedule"];
    }
    return ["Réserver au Centre PMA", "Voir l'équipe PMA", "Planning des consultations"];
  }

  if (msgLang === "ar") {
    return ["أريد حجز موعد الآن", "جدول يوم الخميس", "نتائج التحاليل والأشعة"];
  }
  if (msgLang === "en") {
    return ["I want to reserve an appointment", "Check Thursday schedule", "Open lab results demo"];
  }
  return ["Je veux réserver un rendez-vous", "Planning du jeudi", "Accéder à mes résultats"];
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
 * OpenAI-compatible Generative-UI Tool Definitions for DeepSeek Chat (`/api/chat`)
 */
export const DEEPSEEK_CONCIERGE_TOOLS = [
  {
    type: "function" as const,
    function: {
      name: "show_booking_widget",
      description:
        "Display an interactive Swiss-luxury Quick-Reserve card DIRECTLY inside the chat bubble so the patient can pick specialty, day/period, enter name & phone, and confirm in one tap without leaving the chat. Call this IMMEDIATELY whenever a patient says they want to reserve/book and hasn't provided all 3 details (specialty, full name, phone) yet.",
      parameters: {
        type: "object",
        properties: {
          specialtyId: {
            type: "string",
            enum: VALID_SPECIALTY_IDS,
          },
          preferredDay: {
            type: "string",
            description: "Day of week if mentioned (dimanche..samedi).",
          },
          timeSlot: {
            type: "string",
            enum: ["morning", "afternoon"],
          },
          doctorName: { type: "string" },
          note: { type: "string" },
        },
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "create_appointment",
      description:
        "Register and confirm an appointment directly in the chat once the patient has ALREADY provided specialty/department, their full name, and their phone number. Generates an official RDV-LBF reference card with WhatsApp confirmation and calendar (.ics) export.",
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
            description: "Optional preferred doctor name if requested.",
          },
          preferredDay: {
            type: "string",
            description:
              "Preferred day or date (e.g. 'Jeudi 08h00', 'Dimanche', 'Thursday', 'الخميس').",
          },
          timeSlot: {
            type: "string",
            enum: ["morning", "afternoon"],
            description: "morning (08h00-12h30) or afternoon (13h30-17h00).",
          },
          patientName: { type: "string", description: "Patient full name." },
          patientPhone: {
            type: "string",
            description: "Patient phone number.",
          },
          notes: { type: "string" },
          isUrgent: { type: "boolean" },
        },
        required: ["specialtyId", "patientName", "patientPhone"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "recommend_doctors",
      description:
        "Display verified LBF Private Hospital doctor portrait cards inside the chat (with photo, role, floor, consultation days, and 1-tap Book button) whenever the patient asks who the doctor is, asks about a specialist, or describes a medical service/procedure (e.g. coloscopie, PMA, pédiatrie, chirurgie, accouchement sans douleur, gynécologie).",
      parameters: {
        type: "object",
        properties: {
          specialty: {
            type: "string",
            description:
              "Department or specialty (pma, gynecologie, pediatrie, chirurgie, anesthesie, gastrologie, hematologie, radiologie, biologie).",
          },
          doctorName: {
            type: "string",
            description: "Optional specific doctor surname or full name.",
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
        "Look up verified weekly consultation hours and display a sleek interactive Schedule Card inside the chat (each row has a 1-tap Reserve button) whenever the patient asks about schedules, days, or hours.",
      parameters: {
        type: "object",
        properties: {
          day: {
            type: "string",
            description:
              "Day of week in FR, AR, or EN (e.g. jeudi, Thursday, الخميس).",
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
      name: "open_booking_modal",
      description:
        "Open the full-screen visual booking calendar modal pre-filled with specialty, preferred day, doctor, or notes — use when the patient explicitly asks to open the full calendar modal.",
      parameters: {
        type: "object",
        properties: {
          specialtyId: { type: "string", enum: VALID_SPECIALTY_IDS },
          preferredDay: { type: "string" },
          doctorName: { type: "string" },
          note: { type: "string" },
          autoOpen: { type: "boolean" },
        },
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "open_patient_portal",
      description:
        "Give the patient direct access to the LBF Patient Portal to view or download lab analyses and radiology/scanner reports (demo code LBF-2026-842). Set autoDemoUnlock=true if the user asks to preview/unlock the demo results.",
      parameters: {
        type: "object",
        properties: {
          autoOpen: { type: "boolean" },
          autoDemoUnlock: { type: "boolean" },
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
          sectionId: { type: "string", enum: VALID_SECTION_IDS },
          autoScroll: { type: "boolean" },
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
          targetLang: { type: "string", enum: ["fr", "ar"] },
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
        "Provide instant one-tap contact or navigation buttons for LBF Private Hospital (24/7 emergency call, landline, WhatsApp reception, or Google Maps GPS directions to Tipaza).",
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
              description:
                "Day of week: dimanche, lundi, mardi, mercredi, jeudi, vendredi, samedi",
            },
            timeSlot: { type: "STRING", description: "morning or afternoon" },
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
            specificSlot: {
              type: "STRING",
              description: "e.g. 09:00, 10:30, 14:00",
            },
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
              description:
                "True to auto-fill demo code LBF-2026-842 and unlock sample lab/radiology reports.",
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
        description:
          "Switch website language to French ('fr') or Arabic ('ar') while staying LIVE on voice.",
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
