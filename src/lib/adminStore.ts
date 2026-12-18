import { SPECIALTIES } from "@/data/hospitalData";
import {
  INITIAL_STAFF_ACCOUNTS,
  ROLE_DEFINITIONS,
  type AdminRole,
  type AppointmentStatus,
  type DiagnosticReportRecord,
  type HospitalAppointment,
  type HospitalOperationalSnapshot,
  type HospitalRoom,
  type OperatingBlockCase,
  type PharmacyStockItem,
  type PmaConfidentialCase,
  type PmaStage,
  type RoomStatus,
  type SecurityAuditEntry,
  type SiteCmsSettings,
} from "./adminTypes";

function buildInitialSnapshot(): HospitalOperationalSnapshot {
  const now = new Date().toISOString();

  const appointments: HospitalAppointment[] = [
    {
      id: "apt-101",
      reference: "RDV-LBF-4821",
      specialtyId: "pma",
      specialtyFr: SPECIALTIES.pma.name.fr,
      specialtyAr: SPECIALTIES.pma.name.ar,
      doctorId: "dr-djaffar-lemdani",
      doctorName: "Dr. Djaffar Lemdani",
      preferredDay: "Jeudi",
      dayKey: "jeudi",
      timeSlot: "morning",
      specificTime: "09:30",
      patientName: "N. & K. Mansouri",
      patientPhone: "0554 18 29 10",
      notes: "Bilan initial fertilité du couple (confidentiel)",
      isUrgent: false,
      status: "confirmed",
      source: "website_modal",
      createdAt: now,
    },
    {
      id: "apt-102",
      reference: "RDV-LBF-4829",
      specialtyId: "gastrologie",
      specialtyFr: SPECIALTIES.gastrologie.name.fr,
      specialtyAr: SPECIALTIES.gastrologie.name.ar,
      doctorId: "dr-belghanem-farid",
      doctorName: "Dr. Belghanem Farid",
      preferredDay: "Jeudi",
      dayKey: "jeudi",
      timeSlot: "morning",
      specificTime: "10:00",
      patientName: "Karim Boudjema",
      patientPhone: "0661 44 12 87",
      notes: "Consultation pré-coloscopie sous anesthésie générale",
      isUrgent: false,
      status: "checked_in",
      source: "lbf_care_chat",
      createdAt: now,
    },
    {
      id: "apt-103",
      reference: "RDV-LBF-4834",
      specialtyId: "hematologie",
      specialtyFr: SPECIALTIES.hematologie.name.fr,
      specialtyAr: SPECIALTIES.hematologie.name.ar,
      preferredDay: "Jeudi (dès 08h00)",
      dayKey: "jeudi",
      timeSlot: "morning",
      specificTime: "08:30",
      patientName: "Salima Khelifi",
      patientPhone: "0770 91 34 55",
      notes: "Suivi anémie ferriprive + bilan biologique récent",
      isUrgent: false,
      status: "pending",
      source: "lbf_care_voice",
      createdAt: now,
    },
    {
      id: "apt-104",
      reference: "RDV-LBF-4840",
      specialtyId: "gynecologie",
      specialtyFr: SPECIALTIES.gynecologie.name.fr,
      specialtyAr: SPECIALTIES.gynecologie.name.ar,
      doctorId: "dr-hamidaoui-souheila",
      doctorName: "Dr. Hamidaoui Souheila",
      preferredDay: "Jeudi",
      dayKey: "jeudi",
      timeSlot: "morning",
      specificTime: "11:00",
      patientName: "Ines Benamara",
      patientPhone: "0558 63 20 14",
      notes: "Échographie morphologique 3D/4D — 2e trimestre",
      isUrgent: false,
      status: "confirmed",
      source: "website_modal",
      createdAt: now,
    },
    {
      id: "apt-105",
      reference: "RDV-LBF-4847",
      specialtyId: "chirurgie",
      specialtyFr: SPECIALTIES.chirurgie.name.fr,
      specialtyAr: SPECIALTIES.chirurgie.name.ar,
      doctorId: "dr-bouasria-islam",
      doctorName: "Dr. Bouasria Mohamed Islam",
      preferredDay: "Jeudi",
      dayKey: "jeudi",
      timeSlot: "afternoon",
      specificTime: "14:00",
      patientName: "Rachid Touati",
      patientPhone: "0552 77 09 31",
      notes: "Douleurs abdominales aiguës — avis chirurgical prioritaire",
      isUrgent: true,
      status: "pending",
      source: "reception_desk",
      createdAt: now,
    },
    {
      id: "apt-106",
      reference: "RDV-LBF-4852",
      specialtyId: "anesthesie",
      specialtyFr: SPECIALTIES.anesthesie.name.fr,
      specialtyAr: SPECIALTIES.anesthesie.name.ar,
      doctorId: "dr-chellali",
      doctorName: "Dr. Chellali Mohamed Reda",
      preferredDay: "Jeudi",
      dayKey: "jeudi",
      timeSlot: "afternoon",
      specificTime: "14:30",
      patientName: "Meriem Ziane",
      patientPhone: "0662 85 11 40",
      notes: "Consultation pré-anesthésique — accouchement sans douleur (péridurale)",
      isUrgent: false,
      status: "confirmed",
      source: "lbf_care_chat",
      createdAt: now,
    },
    {
      id: "apt-107",
      reference: "RDV-LBF-4859",
      specialtyId: "radiologie",
      specialtyFr: SPECIALTIES.radiologie.name.fr,
      specialtyAr: SPECIALTIES.radiologie.name.ar,
      preferredDay: "Jeudi",
      dayKey: "jeudi",
      timeSlot: "morning",
      specificTime: "09:00",
      patientName: "Youcef Hamdani",
      patientPhone: "0550 31 64 22",
      notes: "Scanner abdomino-pelvien Siemens SOMATOM go.",
      isUrgent: false,
      status: "completed",
      source: "website_modal",
      createdAt: now,
    },
  ];

  const rooms: HospitalRoom[] = [
    {
      id: "rm-201",
      number: "201",
      floor: 2,
      tier: "maternity",
      labelFr: "Chambre Maternité 201",
      labelAr: "غرفة الولادة 201",
      status: "occupied",
      patientInitials: "S. B.",
      attendingDoctor: "Dr. Hamidaoui Souheila",
      serviceFr: "Maternité",
      serviceAr: "الولادة",
      updatedAt: now,
    },
    {
      id: "rm-202",
      number: "202",
      floor: 2,
      tier: "maternity",
      labelFr: "Chambre Maternité 202",
      labelAr: "غرفة الولادة 202",
      status: "available",
      serviceFr: "Maternité",
      serviceAr: "الولادة",
      updatedAt: now,
    },
    {
      id: "rm-204",
      number: "204",
      floor: 2,
      tier: "standard",
      labelFr: "Chambre PMA Repos 204",
      labelAr: "غرفة راحة PMA 204",
      status: "reserved",
      patientInitials: "Dossier PMA",
      attendingDoctor: "Dr. Awatef Chebila",
      serviceFr: "Centre PMA",
      serviceAr: "مركز PMA",
      updatedAt: now,
    },
    {
      id: "rm-301",
      number: "301",
      floor: 3,
      tier: "standard",
      labelFr: "Chambre Chirurgie 301",
      labelAr: "غرفة الاستشفاء 301",
      status: "occupied",
      patientInitials: "M. K.",
      attendingDoctor: "Dr. Bouasria Mohamed Islam",
      serviceFr: "Chirurgie Générale",
      serviceAr: "الجراحة العامة",
      updatedAt: now,
    },
    {
      id: "rm-302",
      number: "302",
      floor: 3,
      tier: "standard",
      labelFr: "Chambre Hillrom 302",
      labelAr: "غرفة Hillrom 302",
      status: "preparing",
      serviceFr: "Hospitalisation",
      serviceAr: "الاستشفاء",
      updatedAt: now,
    },
    {
      id: "rm-305",
      number: "305",
      floor: 3,
      tier: "standard",
      labelFr: "Chambre Hillrom 305",
      labelAr: "غرفة Hillrom 305",
      status: "available",
      serviceFr: "Hospitalisation",
      serviceAr: "الاستشفاء",
      updatedAt: now,
    },
    {
      id: "rm-401",
      number: "401",
      floor: 4,
      tier: "vip_suite",
      labelFr: "Suite Privée VIP 401",
      labelAr: "جناح خاص VIP 401",
      status: "occupied",
      patientInitials: "A. M.",
      attendingDoctor: "Dr. Awatef Chebila",
      serviceFr: "Suite Maternité VIP",
      serviceAr: "جناح ولادة VIP",
      updatedAt: now,
    },
    {
      id: "rm-402",
      number: "402",
      floor: 4,
      tier: "vip_suite",
      labelFr: "Suite Privée VIP 402",
      labelAr: "جناح خاص VIP 402",
      status: "available",
      serviceFr: "Suite VIP",
      serviceAr: "جناح VIP",
      updatedAt: now,
    },
    {
      id: "rm-403",
      number: "403",
      floor: 4,
      tier: "vip_suite",
      labelFr: "Suite Privée VIP 403",
      labelAr: "جناح خاص VIP 403",
      status: "reserved",
      patientInitials: "R. D.",
      attendingDoctor: "Dr. Djaffar Lemdani",
      serviceFr: "Suite VIP",
      serviceAr: "جناح VIP",
      updatedAt: now,
    },
    {
      id: "rm-404",
      number: "404",
      floor: 4,
      tier: "vip_suite",
      labelFr: "Suite Présidentielle 404",
      labelAr: "الجناح الفاخر 404",
      status: "available",
      serviceFr: "Suite VIP",
      serviceAr: "جناح VIP",
      updatedAt: now,
    },
  ];

  const orSchedule: OperatingBlockCase[] = [
    {
      id: "or-1",
      blockNameFr: "Bloc Opératoire 1 — ALVO Serenada",
      blockNameAr: "قاعة العمليات 1 — ALVO Serenada",
      time: "08:30 – 10:15",
      procedureFr: "Cholécystectomie cœlioscopique",
      procedureAr: "استئصال المرارة بالمنظار",
      surgeon: "Dr. Bouasria Mohamed Islam",
      anesthetist: "Dr. Chellali Mohamed Reda",
      patientCode: "PAT-301",
      status: "in_progress",
    },
    {
      id: "or-2",
      blockNameFr: "Bloc Opératoire 2 — ALVO Vela",
      blockNameAr: "قاعة العمليات 2 — ALVO Vela",
      time: "11:00 – 12:30",
      procedureFr: "Césarienne programmée avec TAP Block",
      procedureAr: "ولادة قيصرية مبرمجة مع تسكين TAP Block",
      surgeon: "Dr. Hamidaoui Souheila",
      anesthetist: "Dr. Khamis Abdelhakim",
      patientCode: "PAT-201",
      status: "scheduled",
    },
    {
      id: "or-3",
      blockNameFr: "Unité Endoscopie — Fujifilm (RDC)",
      blockNameAr: "وحدة التنظير الهضمي — Fujifilm",
      time: "10:30 – 11:15",
      procedureFr: "Coloscopie diagnostique sous AG",
      procedureAr: "تنظير القولون تحت التخدير العام",
      surgeon: "Dr. Belghanem Farid",
      anesthetist: "Dr. Chellali Mohamed Reda",
      patientCode: "PAT-4829",
      status: "scheduled",
    },
    {
      id: "or-4",
      blockNameFr: "Salle d'Accouchement — ALVO Preludium",
      blockNameAr: "قاعة الولادة — ALVO Preludium",
      time: "Garde 24/7",
      procedureFr: "Péridurale & accouchement sans douleur",
      procedureAr: "الولادة بدون ألم (إبرة الظهر)",
      surgeon: "Équipe Maternité LBF",
      anesthetist: "Dr. Khamis Abdelhakim",
      patientCode: "Prête • 24/7",
      status: "recovery",
    },
  ];

  const pmaCases: PmaConfidentialCase[] = [
    {
      id: "pma-1",
      code: "PMA-26-014",
      coupleInitials: "F. & H. B.",
      leadDoctor: "Dr. Djaffar Lemdani",
      embryologist: "Dr. Saboundji Sabrina",
      protocolFr: "ICSI — Protocole antagoniste personnalisé",
      protocolAr: "حقن مجهري ICSI — بروتوكول مخصّص",
      stage: "embryologie",
      nextMilestoneFr: "Transfert embryonnaire J5 • Demain 10h00",
      nextMilestoneAr: "نقل الأجنة اليوم 5 • غداً 10:00",
      cryoStored: true,
      priority: "monitoring_today",
    },
    {
      id: "pma-2",
      code: "PMA-26-019",
      coupleInitials: "Y. & A. M.",
      leadDoctor: "Dr. Awatef Chebila",
      embryologist: "Chebana Chiraz",
      protocolFr: "FIV classique + vitrification ovocytaire",
      protocolAr: "أطفال الأنابيب FIV + التزجيج",
      stage: "protocole",
      nextMilestoneFr: "Monitorage échographique + Estradiol • Jeudi 09h00",
      nextMilestoneAr: "متابعة بالإيكوغرافي + تحليل الهرمونات • الخميس 09:00",
      cryoStored: false,
      priority: "monitoring_today",
    },
    {
      id: "pma-3",
      code: "PMA-26-022",
      coupleInitials: "N. & K. M.",
      leadDoctor: "Dr. Djaffar Lemdani",
      embryologist: "Dr. Saboundji Sabrina",
      protocolFr: "Bilan complet fertilité masculine & féminine",
      protocolAr: "تقييم شامل لخصوبة الزوجين",
      stage: "bilan_initial",
      nextMilestoneFr: "Spermogramme & AMH Niveau -1 • Aujourd'hui",
      nextMilestoneAr: "تحاليل الخصوبة الطابق (-1) • اليوم",
      cryoStored: false,
      priority: "standard",
    },
    {
      id: "pma-4",
      code: "PMA-26-008",
      coupleInitials: "R. & S. K.",
      leadDoctor: "Dr. Awatef Chebila",
      embryologist: "Chebana Chiraz",
      protocolFr: "Suivi grossesse post-ICSI (12 SA)",
      protocolAr: "متابعة حمل ناجح بعد ICSI (12 أسبوعاً)",
      stage: "suivi_grossesse",
      nextMilestoneFr: "Échographie T1 3D/4D • Dimanche 11h00",
      nextMilestoneAr: "إيكوغرافي الثلاثي الأول 3D/4D • الأحد 11:00",
      cryoStored: true,
      priority: "standard",
    },
  ];

  const diagnosticReports: DiagnosticReportRecord[] = [
    {
      id: "rep-842",
      accessCode: "LBF-2026-842",
      birthDate: "1989-04-14",
      patientName: "M. / Mme Benali (Démo Officielle)",
      category: "lab",
      examTitleFr: "Bilan Biologique Complet & Hormonologie",
      examTitleAr: "تحليل بيولوجي شامل وفحص هرموني",
      equipment: "Laboratoire Biologie Clinique LBF (Niveau -1)",
      validatedBy: "Biologiste Chef — LBF Tipaza",
      summaryFr:
        "NFS, glycémie à jeun (0,92 g/L), TSHus (1,85 mUI/L) et bilan lipidique strictement dans les valeurs de référence.",
      summaryAr:
        "تعداد الدم الكامل، السكر الصائم (0.92 غ/ل)، هرمون الغدة الدرقية TSH والدهون ضمن المعدلات الطبيعية تماماً.",
      status: "published",
      createdAt: now,
    },
    {
      id: "rep-901",
      accessCode: "LBF-2026-901",
      birthDate: "1984-09-21",
      patientName: "Youcef Hamdani",
      category: "radiology",
      examTitleFr: "Scanner Abdomino-Pelvien (SOMATOM go.)",
      examTitleAr: "سكانير البطن والحوض (Siemens SOMATOM go.)",
      equipment: "Siemens Healthineers SOMATOM go. (Niveau -1)",
      validatedBy: "Médecin Radiologue — LBF",
      summaryFr:
        "Parenchymes hépatique, splénique et rénaux homogènes sans lésion focale suspecte. Absence d'épanchement intra-péritonéal.",
      summaryAr:
        "أنسجة الكبد والطحال والكليتين متجانسة وسليمة دون أي آفة مشتبهة، وعدم وجود أي انصباب داخل البطن.",
      status: "validated",
      createdAt: now,
    },
    {
      id: "rep-908",
      accessCode: "LBF-2026-908",
      birthDate: "1992-01-12",
      patientName: "Salima Khelifi",
      category: "lab",
      examTitleFr: "Bilan Martial & Ferritinémie (Hématologie)",
      examTitleAr: "فحص الحديد والفيريتين (أمراض الدم)",
      equipment: "Laboratoire Biologie Clinique LBF (Niveau -1)",
      validatedBy: "En cours de validation biologique",
      summaryFr:
        "Hémoglobine à 11,4 g/dL, ferritine basse — à transmettre pour la consultation d'Hématologie du Jeudi dès 08h00.",
      summaryAr:
        "الهيموغلوبين 11.4 غ/دل مع انخفاض في الفيريتين — جاهز للعرض في استشارة أمراض الدم ليوم الخميس.",
      status: "draft",
      createdAt: now,
    },
  ];

  const pharmacyStock: PharmacyStockItem[] = [
    {
      id: "ph-1",
      nameFr: "Kits Péridurale & Analgésie Obstétricale",
      nameAr: "مستلزمات إبرة الظهر والولادة بدون ألم",
      categoryFr: "Anesthésie & Maternité",
      categoryAr: "التخدير والولادة",
      quantity: 42,
      unit: "kits",
      minThreshold: 20,
      expiry: "11/2027",
      status: "optimal",
    },
    {
      id: "ph-2",
      nameFr: "Milieux de Culture Embryologie (IVFTech)",
      nameAr: "أوساط زراعة الأجنة (IVFTech)",
      categoryFr: "Centre PMA — Étage 2",
      categoryAr: "مركز PMA — الطابق 2",
      quantity: 9,
      unit: "flacons",
      minThreshold: 12,
      expiry: "03/2027",
      status: "low",
    },
    {
      id: "ph-3",
      nameFr: "Produits de Contraste Iodés (Scanner Siemens)",
      nameAr: "مواد التباين الإشعاعي (سكانير Siemens)",
      categoryFr: "Imagerie — Niveau -1",
      categoryAr: "الأشعة — الطابق -1",
      quantity: 28,
      unit: "doses",
      minThreshold: 15,
      expiry: "08/2027",
      status: "optimal",
    },
    {
      id: "ph-4",
      nameFr: "Consommables Cœlioscopie ALVO (Sets stériles)",
      nameAr: "أطقم جراحة المنظار المعقّمة ALVO",
      categoryFr: "Blocs Opératoires — Étage 1",
      categoryAr: "قاعات العمليات — الطابق 1",
      quantity: 6,
      unit: "sets",
      minThreshold: 10,
      expiry: "06/2027",
      status: "critical",
    },
  ];

  const cmsSettings: SiteCmsSettings = {
    announcementEnabled: false,
    announcementFr:
      "Consultations d'Hématologie assurées chaque jeudi dès 08h00 • Urgences & Scanner Siemens ouverts 24/24h.",
    announcementAr:
      "استشارات أمراض الدم كل يوم خميس ابتداءً من 08:00 صباحاً • الاستعجالات والسكانير Siemens 24/24.",
    emergencyStatusFr: "Urgences Médico-Chirurgicales 24/24h — Opérationnel",
    emergencyStatusAr: "الاستعجالات الطبية والجراحية 24/24 — قيد الخدمة",
    hematologyNoteFr: "Disponible tous les jeudis à partir de 08h00 (RDC)",
    hematologyNoteAr: "متوفرة كل يوم خميس ابتداءً من الساعة 08:00 (الطابق الأرضي)",
  };

  const auditLogs: SecurityAuditEntry[] = [
    {
      id: "aud-1",
      timestamp: now,
      actorName: "Dr. Awatef Chebila",
      actorRole: "cofounder",
      actionFr: "Consultation du tableau exécutif 7 étages",
      actionAr: "الاطلاع على لوحة القيادة التنفيذية للطوابق الـ 7",
      target: "Vue Executive",
      severity: "info",
    },
    {
      id: "aud-2",
      timestamp: now,
      actorName: "Dr. Saboundji Sabrina",
      actorRole: "pma_lab",
      actionFr: "Mise à jour confidentielle du dossier embryologie",
      actionAr: "تحديث سري لملف مخبر الأجنة",
      target: "PMA-26-014",
      severity: "sensitive",
    },
    {
      id: "aud-3",
      timestamp: now,
      actorName: "Coordination Accueil 24/7",
      actorRole: "reception",
      actionFr: "Confirmation RDV & envoi WhatsApp patient",
      actionAr: "تأكيد موعد وإرسال رسالة واتساب للمريض",
      target: "RDV-LBF-4821",
      severity: "info",
    },
  ];

  return {
    appointments,
    rooms,
    orSchedule,
    pmaCases,
    diagnosticReports,
    pharmacyStock,
    staffAccounts: [...INITIAL_STAFF_ACCOUNTS],
    cmsSettings,
    auditLogs,
    updatedAt: now,
  };
}

// Warm server memory store (survives within warm Vercel serverless instance)
const globalStore = globalThis as unknown as {
  __lbfHospitalSnapshot?: HospitalOperationalSnapshot;
  __lbfTursoInitialized?: boolean;
};

// Optional Native Turso Cloud HTTP Persistence (zero extra npm binaries!)
function getTursoConfig(): { url: string; token: string } | null {
  const rawUrl =
    process.env.TURSO_DATABASE_URL?.trim() ||
    process.env.LIBSQL_URL?.trim();
  const token =
    process.env.TURSO_AUTH_TOKEN?.trim() ||
    process.env.LIBSQL_AUTH_TOKEN?.trim();
  if (!rawUrl || !token) return null;
  const httpUrl = rawUrl
    .replace(/^libsql:\/\//i, "https://")
    .replace(/\/$/, "");
  return { url: `${httpUrl}/v2/pipeline`, token };
}

async function tursoPipeline(
  requests: Record<string, unknown>[]
): Promise<unknown[] | null> {
  const cfg = getTursoConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.token}`,
      },
      body: JSON.stringify({ requests }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: unknown[] };
    return data.results || null;
  } catch {
    return null;
  }
}

async function ensureTursoTable(): Promise<boolean> {
  if (!getTursoConfig()) return false;
  if (globalStore.__lbfTursoInitialized) return true;
  const r = await tursoPipeline([
    {
      type: "execute",
      stmt: {
        sql: "CREATE TABLE IF NOT EXISTS lbf_state_kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated_at TEXT NOT NULL)",
      },
    },
    { type: "close" },
  ]);
  if (r) {
    globalStore.__lbfTursoInitialized = true;
    return true;
  }
  return false;
}

export async function loadHospitalSnapshot(): Promise<HospitalOperationalSnapshot> {
  const hasTurso = await ensureTursoTable();
  if (hasTurso) {
    const results = await tursoPipeline([
      {
        type: "execute",
        stmt: {
          sql: "SELECT v FROM lbf_state_kv WHERE k = 'snapshot_v1' LIMIT 1",
        },
      },
      { type: "close" },
    ]);
    const firstRes = results?.[0] as
      | {
          response?: {
            result?: { rows?: { value?: string }[][] };
          };
        }
      | undefined;
    const rawJson = firstRes?.response?.result?.rows?.[0]?.[0]?.value;
    if (rawJson) {
      try {
        const parsed = JSON.parse(rawJson) as HospitalOperationalSnapshot;
        globalStore.__lbfHospitalSnapshot = parsed;
        return parsed;
      } catch {
        // Fall through to seed
      }
    }
  }

  if (!globalStore.__lbfHospitalSnapshot) {
    globalStore.__lbfHospitalSnapshot = buildInitialSnapshot();
    if (hasTurso) {
      await saveHospitalSnapshot(globalStore.__lbfHospitalSnapshot);
    }
  }
  return globalStore.__lbfHospitalSnapshot;
}

export async function saveHospitalSnapshot(
  snapshot: HospitalOperationalSnapshot
): Promise<void> {
  snapshot.updatedAt = new Date().toISOString();
  globalStore.__lbfHospitalSnapshot = snapshot;

  const hasTurso = await ensureTursoTable();
  if (hasTurso) {
    await tursoPipeline([
      {
        type: "execute",
        stmt: {
          sql: "INSERT INTO lbf_state_kv (k, v, updated_at) VALUES ('snapshot_v1', ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at",
          args: [
            { type: "text", value: JSON.stringify(snapshot) },
            { type: "text", value: snapshot.updatedAt },
          ],
        },
      },
      { type: "close" },
    ]);
  }
}

export function isTursoCloudConnected(): boolean {
  return Boolean(getTursoConfig());
}

/**
 * Strictly scopes the operational snapshot to the signed-in staff role (RBAC enforcement).
 * Ensures unauthorized roles NEVER receive confidential PMA dossiers or admin audit trails.
 */
export function scopeSnapshotForRole(
  snapshot: HospitalOperationalSnapshot,
  role: AdminRole,
  doctorProfileId?: string,
  specialtyId?: string
): HospitalOperationalSnapshot {
  const def = ROLE_DEFINITIONS[role];

  let scopedAppointments = snapshot.appointments;
  if (role === "doctor" && (doctorProfileId || specialtyId)) {
    scopedAppointments = snapshot.appointments.filter(
      (a) =>
        (doctorProfileId && a.doctorId === doctorProfileId) ||
        (specialtyId && a.specialtyId === specialtyId)
    );
  } else if (role === "pma_lab") {
    scopedAppointments = snapshot.appointments.filter(
      (a) => a.specialtyId === "pma" || a.specialtyId === "gynecologie"
    );
  } else if (role === "diagnostic") {
    scopedAppointments = snapshot.appointments.filter(
      (a) =>
        a.specialtyId === "radiologie" ||
        a.specialtyId === "biologie" ||
        a.specialtyId === "hematologie"
    );
  }

  return {
    ...snapshot,
    appointments: scopedAppointments,
    pmaCases: def.canViewPmaConfidential ? snapshot.pmaCases : [],
    auditLogs:
      role === "superadmin" || role === "cofounder" ? snapshot.auditLogs : [],
    staffAccounts:
      role === "superadmin" || role === "cofounder"
        ? snapshot.staffAccounts
        : [],
  };
}

export function appendAudit(
  snapshot: HospitalOperationalSnapshot,
  entry: Omit<SecurityAuditEntry, "id" | "timestamp">
) {
  snapshot.auditLogs = [
    {
      ...entry,
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    },
    ...snapshot.auditLogs,
  ].slice(0, 60);
}

export function summarizeHospitalMetrics(
  snapshot: HospitalOperationalSnapshot,
  role: AdminRole
) {
  const pendingCount = snapshot.appointments.filter(
    (a) => a.status === "pending"
  ).length;
  const confirmedCount = snapshot.appointments.filter(
    (a) => a.status === "confirmed" || a.status === "checked_in"
  ).length;
  const urgentCount = snapshot.appointments.filter(
    (a) => a.isUrgent && a.status !== "completed" && a.status !== "cancelled"
  ).length;

  const vipSuites = snapshot.rooms.filter((r) => r.tier === "vip_suite");
  const availableVip = vipSuites.filter((r) => r.status === "available");
  const occupiedRooms = snapshot.rooms.filter((r) => r.status === "occupied");

  const pendingReports = snapshot.diagnosticReports.filter(
    (r) => r.status !== "published"
  );
  const lowPharmacy = snapshot.pharmacyStock.filter(
    (p) => p.status === "low" || p.status === "critical"
  );

  return {
    totalAppointments: snapshot.appointments.length,
    pendingAppointments: pendingCount,
    confirmedAppointments: confirmedCount,
    urgentAppointments: urgentCount,
    occupiedRoomsCount: occupiedRooms.length,
    totalRoomsCount: snapshot.rooms.length,
    availableVipSuites: availableVip.map((r) => r.number),
    activeOrCases: snapshot.orSchedule.length,
    pendingDiagnosticReports: pendingReports.length,
    lowPharmacyAlerts: lowPharmacy.map((p) => `${p.nameFr} (${p.quantity} ${p.unit})`),
    pmaActiveCases: ROLE_DEFINITIONS[role].canViewPmaConfidential
      ? snapshot.pmaCases.length
      : undefined,
    pmaMonitoringToday: ROLE_DEFINITIONS[role].canViewPmaConfidential
      ? snapshot.pmaCases.filter((c) => c.priority === "monitoring_today").length
      : undefined,
  };
}

export async function addPublicAppointmentToStore(
  input: Omit<HospitalAppointment, "id" | "createdAt" | "status"> & {
    status?: AppointmentStatus;
  }
): Promise<HospitalAppointment> {
  const snap = await loadHospitalSnapshot();
  const created: HospitalAppointment = {
    ...input,
    id: `apt-${Date.now()}`,
    status: input.status || "pending",
    createdAt: new Date().toISOString(),
  };
  snap.appointments = [
    created,
    ...snap.appointments.filter((a) => a.reference !== created.reference),
  ].slice(0, 100);
  appendAudit(snap, {
    actorName: input.patientName,
    actorRole: "reception",
    actionFr: `Nouvelle demande patient reçue (${input.source})`,
    actionAr: `طلب موعد جديد من الموقع (${input.source})`,
    target: created.reference,
    severity: input.isUrgent ? "critical" : "info",
  });
  await saveHospitalSnapshot(snap);
  return created;
}

export function updateRoomStatusInSnapshot(
  snap: HospitalOperationalSnapshot,
  roomNumber: string,
  status: RoomStatus,
  patientInitials?: string
): HospitalRoom | null {
  const room = snap.rooms.find(
    (r) => r.number === roomNumber || r.id === roomNumber
  );
  if (!room) return null;
  room.status = status;
  if (status === "available" || status === "preparing") {
    room.patientInitials = undefined;
  } else if (patientInitials) {
    room.patientInitials = patientInitials;
  }
  room.updatedAt = new Date().toISOString();
  return room;
}

export function updatePmaStageInSnapshot(
  snap: HospitalOperationalSnapshot,
  caseCodeOrId: string,
  stage: PmaStage
): PmaConfidentialCase | null {
  const item = snap.pmaCases.find(
    (c) =>
      c.id === caseCodeOrId ||
      c.code.toLowerCase() === caseCodeOrId.toLowerCase()
  );
  if (!item) return null;
  item.stage = stage;
  return item;
}
