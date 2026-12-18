import { SPECIALTIES } from "@/data/hospitalData";
import {
  INITIAL_STAFF_ACCOUNTS,
  ROLE_DEFINITIONS,
  type AdminRole,
  type AppointmentStatus,
  type DiagnosticReportRecord,
  type HospitalAppointment,
  type HospitalHealthMetrics,
  type HospitalOperationalSnapshot,
  type HospitalQuoteDevis,
  type HospitalRoom,
  type InterFloorAlert,
  type OperatingBlockCase,
  type PharmacyStockItem,
  type PmaConfidentialCase,
  type PmaCryoLocation,
  type PmaStage,
  type QuoteLineItem,
  type RoomStatus,
  type SecurityAuditEntry,
  type SiteCmsSettings,
  type SoapClinicalNote,
  type StaffAccount,
  type SyncPulseState,
} from "./adminTypes";
import { getDefaultAccessPassword, hashPasswordScrypt } from "./adminAuth";
import {
  bumpSyncVersion,
  ensureRelationalSchema,
  isTursoConfigured,
  tursoBatch,
  tursoQuery,
} from "./tursoDb";
import { isR2Configured, listR2Objects } from "./r2Storage";
import {
  loadSnapshotFromR2Vault,
  readR2SyncPulse,
  saveSnapshotToR2Vault,
  writeR2SyncPulse,
} from "./r2VaultStore";
import { isPusherConfigured, triggerClinicRealtime } from "./realtimeNotify";

function buildInitialSnapshot(): HospitalOperationalSnapshot {
  const now = new Date().toISOString();
  const twelveMinsAgo = new Date(Date.now() - 12 * 60 * 1000 - 18 * 1000).toISOString();
  const fortyMinsAgo = new Date(Date.now() - 40 * 60 * 1000).toISOString();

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
      allergies: "Aucune allergie médicamenteuse connue",
      preAnesthesiaCleared: true,
      soapNotes: [
        {
          id: "soap-102-1",
          createdAt: fortyMinsAgo,
          authorName: "Dr. Belghanem Farid",
          motif: "Bilan coloscopie diagnostique sous anesthésie générale",
          observations:
            "Douleurs abdominales basses intermittentes depuis 6 semaines sans fièvre. Examen abdominal souple, bilan biologique (NFS / TP) normal.",
          plan: "Indication de coloscopie totale sous AG sur colonne Fujifilm (RDC). Préparation colique expliquée, accord pré-anesthésie validé par Dr. Chellali.",
          followUp: "Contrôle résultats biopsies à J+10 en consultation Gastrologie.",
        },
      ],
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
      allergies: "Pénicilline (rash cutané léger)",
      preAnesthesiaCleared: false,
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
      allergies: "Aucune allergie connue • Grossesse 36 SA",
      preAnesthesiaCleared: true,
      soapNotes: [
        {
          id: "soap-106-1",
          createdAt: fortyMinsAgo,
          authorName: "Dr. Chellali Mohamed Reda",
          motif: "Consultation pré-anesthésique — Analgésie péridurale obstétricale",
          observations:
            "ASA II (grossesse 36 SA), Mallampati I, rachis lombaire libre, plaquettes 218 G/L, TP 96 %. Tension artérielle 115/70 mmHg.",
          plan: "Accord formel pour analgésie péridurale en salle ALVO Preludium. Consentement éclairé signé et dossier transmis à l'équipe Maternité.",
          followUp: "Appel de garde anesthésie 24/7 dès l'admission en travail.",
        },
      ],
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
      preparingSince: twelveMinsAgo,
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
      cycleDay: 16,
      amh: "2.8 ng/mL",
      estradiol: "2 140 pg/mL",
      folliclesCount: 11,
      witnessPrimary: "Dr. Saboundji Sabrina",
      witnessSecondary: "Chebana Chiraz",
      witnessVerified: true,
      witnessVerifiedAt: fortyMinsAgo,
      cryoLocation: {
        tank: "Cuve LN2 #A2",
        cane: "Canne C-14",
        straws: 3,
        consentValidUntil: "12/2027",
      },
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
      cycleDay: 9,
      amh: "3.4 ng/mL",
      estradiol: "1 480 pg/mL",
      folliclesCount: 9,
      witnessPrimary: "Chebana Chiraz",
      witnessSecondary: "Dr. Saboundji Sabrina",
      witnessVerified: false,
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
      cycleDay: 3,
      amh: "En cours",
      estradiol: "42 pg/mL",
      folliclesCount: 14,
      witnessPrimary: "Dr. Saboundji Sabrina",
      witnessSecondary: "Chebana Chiraz",
      witnessVerified: false,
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
      cycleDay: 84,
      amh: "2.1 ng/mL",
      estradiol: "Suivi T1 OK",
      folliclesCount: 0,
      witnessPrimary: "Chebana Chiraz",
      witnessSecondary: "Dr. Saboundji Sabrina",
      witnessVerified: true,
      witnessVerifiedAt: fortyMinsAgo,
      cryoLocation: {
        tank: "Cuve LN2 #A1",
        cane: "Canne B-08",
        straws: 2,
        consentValidUntil: "09/2027",
      },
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

  const interFloorAlerts: InterFloorAlert[] = [
    {
      id: "alrt-1",
      timestamp: now,
      fromFloor: "RDC (Urgences)",
      toFloor: "Étage 1 (Blocs ALVO)",
      titleFr: "Patient chirurgical prioritaire — Rachid Touati",
      titleAr: "حالة جراحية مستعجلة — رشيد تواتي",
      detailFr:
        "Avis Dr. Bouasria demandé en urgence • Préparer bilan pré-opératoire & disponibilité Bloc 2.",
      detailAr:
        "مطلوب فحص د. بوعسرية فوراً • تحضير فحوصات ما قبل العملية وجهوزية قاعة العمليات 2.",
      severity: "urgent",
      acknowledged: false,
    },
    {
      id: "alrt-2",
      timestamp: fortyMinsAgo,
      fromFloor: "Niveau -1 (Labo)",
      toFloor: "RDC (Hématologie)",
      titleFr: "Hémoglobine basse (11,4 g/dL) — Salima Khelifi",
      titleAr: "انخفاض الهيموغلوبين (11.4 غ/دل) — سليمة خليفي",
      detailFr:
        "Bilan martial & ferritinémie prêts (LBF-2026-908) pour la consultation d'Hématologie du Jeudi.",
      detailAr:
        "تحليل الحديد والفيريتين جاهز (LBF-2026-908) لاستشارة أمراض الدم ليوم الخميس.",
      severity: "clinical",
      acknowledged: false,
    },
    {
      id: "alrt-3",
      timestamp: fortyMinsAgo,
      fromFloor: "Accueil RDC",
      toFloor: "Étage 4 (Suites VIP)",
      titleFr: "Préparation Suite Privée VIP 403 — Arrivée 15h00",
      titleAr: "تجهيز الجناح الخاص VIP 403 — وصول الساعة 15:00",
      detailFr:
        "Accueil hôtelier personnalisé demandé (protocole Dr. Djaffar Lemdani).",
      detailAr: "مطلوب تجهيز فندقي خاص لاستقبال مريض د. جعفر لمداني.",
      severity: "vip",
      acknowledged: true,
      acknowledgedBy: "Coordination Accueil 24/7",
    },
  ];

  const quotesDevis: HospitalQuoteDevis[] = [
    {
      id: "dev-1",
      reference: "DEV-LBF-2601",
      patientName: "Meriem Ziane",
      patientPhone: "0662 85 11 40",
      poleFr: "Maternité & Suites VIP",
      poleAr: "الولادة والأجنحة VIP",
      items: [
        {
          labelFr: "Forfait Accouchement Voie Basse (Salle ALVO Preludium)",
          labelAr: "باقة الولادة الطبيعية (قاعة ALVO Preludium)",
          amountDzd: 95000,
        },
        {
          labelFr: "Analgésie Péridurale 24/7 (Dr. Chellali / Dr. Khamis)",
          labelAr: "الولادة بدون ألم — إبرة الظهر 24/7",
          amountDzd: 35000,
        },
        {
          labelFr: "Séjour Suite Privée VIP (2 nuits • Pension complète)",
          labelAr: "إقامة جناح خاص VIP (ليلتان مع ضيافة كاملة)",
          amountDzd: 55000,
        },
      ],
      totalDzd: 185000,
      status: "approved",
      createdBy: "Coordination Accueil 24/7",
      createdAt: fortyMinsAgo,
    },
    {
      id: "dev-2",
      reference: "DEV-LBF-2602",
      patientName: "N. & K. Mansouri",
      patientPhone: "0554 18 29 10",
      poleFr: "Centre PMA & Fertilité",
      poleAr: "مركز المساعدة على الإنجاب PMA",
      items: [
        {
          labelFr: "Protocole Complet FIV / ICSI — Ponction & Laboratoire",
          labelAr: "بروتوكول كامل أطفال الأنابيب FIV / ICSI والمخبر",
          amountDzd: 265000,
        },
        {
          labelFr: "Anesthésie Ponction + Chambre Repos Étage 2",
          labelAr: "تخدير السحب وغرفة الراحة الطابق 2",
          amountDzd: 40000,
        },
        {
          labelFr: "Vitrification & Cryoconservation (1ère année)",
          labelAr: "التزجيج وحفظ الأجنة بالتجميد (السنة الأولى)",
          amountDzd: 35000,
        },
      ],
      totalDzd: 340000,
      status: "sent",
      createdBy: "Dr. Awatef Chebila",
      createdAt: now,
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
    interFloorAlerts,
    quotesDevis,
    staffAccounts: [...INITIAL_STAFF_ACCOUNTS],
    cmsSettings,
    auditLogs,
    updatedAt: now,
  };
}

// Warm server memory store (survives within warm Vercel serverless instance when Turso is not yet linked)
const globalStore = globalThis as unknown as {
  __lbfHospitalSnapshot?: HospitalOperationalSnapshot;
  __lbfPulse?: SyncPulseState;
};

function getMemPulse(): SyncPulseState {
  if (!globalStore.__lbfPulse) {
    globalStore.__lbfPulse = {
      v: 1,
      appointmentsV: 1,
      roomsV: 1,
      pmaV: 1,
      diagnosticV: 1,
      alertsV: 1,
      devisV: 1,
      updatedAt: new Date().toISOString(),
    };
  }
  return globalStore.__lbfPulse;
}

export type SyncDomain =
  | "appointments_v"
  | "rooms_v"
  | "pma_v"
  | "diagnostic_v"
  | "alerts_v"
  | "devis_v"
  | "global_v";

function buildSeedBatch(snap: HospitalOperationalSnapshot) {
  const now = snap.updatedAt || new Date().toISOString();
  const defaultHash = hashPasswordScrypt(getDefaultAccessPassword());
  const stmts: { sql: string; args?: (string | number | boolean | null | undefined)[] }[] = [];

  for (const s of snap.staffAccounts) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO staff_users
        (id, email, password_hash, name_fr, name_ar, title_fr, title_ar, role, specialty_id, doctor_profile_id, floor_fr, floor_ar, avatar, active, failed_attempts, locked_until, last_login, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, ?, ?)`,
      args: [
        s.id,
        s.email.toLowerCase(),
        defaultHash,
        s.nameFr,
        s.nameAr,
        s.titleFr,
        s.titleAr,
        s.role,
        s.specialtyId || null,
        s.doctorProfileId || null,
        s.floorFr,
        s.floorAr,
        s.avatar,
        s.active ? 1 : 0,
        s.lastLogin,
        now,
      ],
    });
  }

  for (const a of snap.appointments) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO appointments
        (id, reference, specialty_id, specialty_fr, specialty_ar, doctor_id, doctor_name, preferred_day, day_key, time_slot, specific_time, patient_name, patient_phone, notes, clinical_note, allergies, pre_anesthesia_cleared, is_urgent, status, source, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        a.id,
        a.reference,
        a.specialtyId,
        a.specialtyFr,
        a.specialtyAr,
        a.doctorId || null,
        a.doctorName || null,
        a.preferredDay,
        a.dayKey || null,
        a.timeSlot,
        a.specificTime || null,
        a.patientName,
        a.patientPhone,
        a.notes || null,
        a.clinicalNote || null,
        a.allergies || null,
        a.preAnesthesiaCleared ? 1 : 0,
        a.isUrgent ? 1 : 0,
        a.status,
        a.source,
        a.createdAt,
        now,
      ],
    });
    for (const soap of a.soapNotes || []) {
      stmts.push({
        sql: `INSERT OR IGNORE INTO soap_notes (id, appointment_id, author_name, motif, observations, plan, follow_up, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          soap.id,
          a.id,
          soap.authorName,
          soap.motif,
          soap.observations,
          soap.plan,
          soap.followUp,
          soap.createdAt,
        ],
      });
    }
  }

  for (const r of snap.rooms) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO hospital_rooms
        (id, number, floor, tier, label_fr, label_ar, status, preparing_since, patient_initials, attending_doctor, service_fr, service_ar, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        r.id,
        r.number,
        r.floor,
        r.tier,
        r.labelFr,
        r.labelAr,
        r.status,
        r.preparingSince || null,
        r.patientInitials || null,
        r.attendingDoctor || null,
        r.serviceFr || null,
        r.serviceAr || null,
        r.updatedAt,
      ],
    });
  }

  for (const c of snap.orSchedule) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO or_schedule
        (id, block_name_fr, block_name_ar, time_slot, procedure_fr, procedure_ar, surgeon, anesthetist, patient_code, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        c.id,
        c.blockNameFr,
        c.blockNameAr,
        c.time,
        c.procedureFr,
        c.procedureAr,
        c.surgeon,
        c.anesthetist,
        c.patientCode,
        c.status,
      ],
    });
  }

  for (const p of snap.pmaCases) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO pma_cases
        (id, code, couple_initials, lead_doctor, embryologist, protocol_fr, protocol_ar, stage, next_milestone_fr, next_milestone_ar, cryo_stored, priority, cycle_day, amh, estradiol, follicles_count, witness_primary, witness_secondary, witness_verified, witness_verified_at, cryo_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        p.id,
        p.code,
        p.coupleInitials,
        p.leadDoctor,
        p.embryologist,
        p.protocolFr,
        p.protocolAr,
        p.stage,
        p.nextMilestoneFr,
        p.nextMilestoneAr,
        p.cryoStored ? 1 : 0,
        p.priority,
        p.cycleDay,
        p.amh,
        p.estradiol,
        p.folliclesCount,
        p.witnessPrimary,
        p.witnessSecondary,
        p.witnessVerified ? 1 : 0,
        p.witnessVerifiedAt || null,
        p.cryoLocation ? JSON.stringify(p.cryoLocation) : null,
        now,
      ],
    });
  }

  for (const rep of snap.diagnosticReports) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO diagnostic_reports
        (id, access_code, birth_date, patient_name, category, exam_title_fr, exam_title_ar, equipment, validated_by, summary_fr, summary_ar, status, file_key, file_name, file_size, file_mime, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        rep.id,
        rep.accessCode,
        rep.birthDate,
        rep.patientName,
        rep.category,
        rep.examTitleFr,
        rep.examTitleAr,
        rep.equipment,
        rep.validatedBy,
        rep.summaryFr,
        rep.summaryAr,
        rep.status,
        rep.fileKey || null,
        rep.fileName || null,
        rep.fileSize || null,
        rep.fileMime || null,
        rep.createdAt,
        now,
      ],
    });
  }

  for (const ph of snap.pharmacyStock) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO pharmacy_stock
        (id, name_fr, name_ar, category_fr, category_ar, quantity, unit, min_threshold, expiry, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        ph.id,
        ph.nameFr,
        ph.nameAr,
        ph.categoryFr,
        ph.categoryAr,
        ph.quantity,
        ph.unit,
        ph.minThreshold,
        ph.expiry,
        ph.status,
      ],
    });
  }

  for (const al of snap.interFloorAlerts) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO interfloor_alerts
        (id, timestamp, from_floor, to_floor, title_fr, title_ar, detail_fr, detail_ar, severity, acknowledged, acknowledged_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        al.id,
        al.timestamp,
        al.fromFloor,
        al.toFloor,
        al.titleFr,
        al.titleAr,
        al.detailFr,
        al.detailAr,
        al.severity,
        al.acknowledged ? 1 : 0,
        al.acknowledgedBy || null,
      ],
    });
  }

  for (const q of snap.quotesDevis) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO quotes_devis
        (id, reference, patient_name, patient_phone, pole_fr, pole_ar, items_json, total_dzd, status, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        q.id,
        q.reference,
        q.patientName,
        q.patientPhone,
        q.poleFr,
        q.poleAr,
        JSON.stringify(q.items),
        q.totalDzd,
        q.status,
        q.createdBy,
        q.createdAt,
      ],
    });
  }

  stmts.push({
    sql: `INSERT OR IGNORE INTO cms_settings (id, payload_json, updated_at) VALUES (1, ?, ?)`,
    args: [JSON.stringify(snap.cmsSettings), now],
  });

  for (const aud of snap.auditLogs) {
    stmts.push({
      sql: `INSERT OR IGNORE INTO audit_logs (id, timestamp, actor_name, actor_role, action_fr, action_ar, target, severity)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        aud.id,
        aud.timestamp,
        aud.actorName,
        aud.actorRole,
        aud.actionFr,
        aud.actionAr,
        aud.target,
        aud.severity,
      ],
    });
  }

  stmts.push({
    sql: `INSERT OR IGNORE INTO sync_versions (id, global_v, appointments_v, rooms_v, pma_v, diagnostic_v, alerts_v, devis_v, updated_at)
          VALUES (1, 1, 1, 1, 1, 1, 1, 1, ?)`,
    args: [now],
  });

  return stmts;
}

async function readSnapshotFromTurso(): Promise<HospitalOperationalSnapshot | null> {
  const ready = await ensureRelationalSchema();
  if (!ready) return null;

  const countCheck = await tursoQuery("SELECT COUNT(*) AS cnt FROM staff_users");
  if (!countCheck) return null;

  if (Number(countCheck.rows[0]?.cnt || 0) === 0) {
    const seed = buildInitialSnapshot();
    await tursoBatch(buildSeedBatch(seed));
    return seed;
  }

  // Paginated indexed read across all normalized tables (keeps row reads tiny even after years!)
  const batch = await tursoBatch([
    { sql: "SELECT * FROM appointments ORDER BY created_at DESC LIMIT 50" },
    { sql: "SELECT * FROM soap_notes ORDER BY created_at DESC LIMIT 120" },
    { sql: "SELECT * FROM hospital_rooms ORDER BY floor ASC, number ASC" },
    { sql: "SELECT * FROM or_schedule ORDER BY id ASC" },
    { sql: "SELECT * FROM pma_cases ORDER BY updated_at DESC LIMIT 40" },
    { sql: "SELECT * FROM diagnostic_reports ORDER BY created_at DESC LIMIT 40" },
    { sql: "SELECT * FROM pharmacy_stock ORDER BY id ASC" },
    { sql: "SELECT * FROM interfloor_alerts ORDER BY timestamp DESC LIMIT 30" },
    { sql: "SELECT * FROM quotes_devis ORDER BY created_at DESC LIMIT 40" },
    {
      sql: "SELECT id, email, name_fr, name_ar, title_fr, title_ar, role, specialty_id, doctor_profile_id, floor_fr, floor_ar, avatar, active, last_login FROM staff_users ORDER BY id ASC",
    },
    { sql: "SELECT payload_json, updated_at FROM cms_settings WHERE id = 1 LIMIT 1" },
    { sql: "SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 60" },
  ]);

  if (!batch) return null;

  const soapByApt = new Map<string, SoapClinicalNote[]>();
  for (const row of batch[1].rows) {
    const aptId = String(row.appointment_id || "");
    const list = soapByApt.get(aptId) || [];
    list.push({
      id: String(row.id),
      createdAt: String(row.created_at),
      authorName: String(row.author_name),
      motif: String(row.motif),
      observations: String(row.observations),
      plan: String(row.plan),
      followUp: String(row.follow_up),
    });
    soapByApt.set(aptId, list);
  }

  const appointments: HospitalAppointment[] = batch[0].rows.map((r) => ({
    id: String(r.id),
    reference: String(r.reference),
    specialtyId: String(r.specialty_id) as HospitalAppointment["specialtyId"],
    specialtyFr: String(r.specialty_fr),
    specialtyAr: String(r.specialty_ar),
    doctorId: r.doctor_id ? String(r.doctor_id) : undefined,
    doctorName: r.doctor_name ? String(r.doctor_name) : undefined,
    preferredDay: String(r.preferred_day),
    dayKey: r.day_key ? (String(r.day_key) as HospitalAppointment["dayKey"]) : undefined,
    timeSlot: r.time_slot === "afternoon" ? "afternoon" : "morning",
    specificTime: r.specific_time ? String(r.specific_time) : undefined,
    patientName: String(r.patient_name),
    patientPhone: String(r.patient_phone),
    notes: r.notes ? String(r.notes) : undefined,
    clinicalNote: r.clinical_note ? String(r.clinical_note) : undefined,
    allergies: r.allergies ? String(r.allergies) : undefined,
    preAnesthesiaCleared: Number(r.pre_anesthesia_cleared || 0) === 1,
    soapNotes: soapByApt.get(String(r.id)) || [],
    isUrgent: Number(r.is_urgent || 0) === 1,
    status: String(r.status) as AppointmentStatus,
    source: String(r.source) as HospitalAppointment["source"],
    createdAt: String(r.created_at),
  }));

  const rooms: HospitalRoom[] = batch[2].rows.map((r) => ({
    id: String(r.id),
    number: String(r.number),
    floor: (Number(r.floor) as 2 | 3 | 4) || 3,
    tier: String(r.tier) as HospitalRoom["tier"],
    labelFr: String(r.label_fr),
    labelAr: String(r.label_ar),
    status: String(r.status) as RoomStatus,
    preparingSince: r.preparing_since ? String(r.preparing_since) : undefined,
    patientInitials: r.patient_initials ? String(r.patient_initials) : undefined,
    attendingDoctor: r.attending_doctor ? String(r.attending_doctor) : undefined,
    serviceFr: r.service_fr ? String(r.service_fr) : undefined,
    serviceAr: r.service_ar ? String(r.service_ar) : undefined,
    updatedAt: String(r.updated_at),
  }));

  const orSchedule: OperatingBlockCase[] = batch[3].rows.map((r) => ({
    id: String(r.id),
    blockNameFr: String(r.block_name_fr),
    blockNameAr: String(r.block_name_ar),
    time: String(r.time_slot),
    procedureFr: String(r.procedure_fr),
    procedureAr: String(r.procedure_ar),
    surgeon: String(r.surgeon),
    anesthetist: String(r.anesthetist),
    patientCode: String(r.patient_code),
    status: String(r.status) as OperatingBlockCase["status"],
  }));

  const pmaCases: PmaConfidentialCase[] = batch[4].rows.map((r) => {
    let cryoLocation: PmaCryoLocation | undefined;
    if (r.cryo_json) {
      try {
        cryoLocation = JSON.parse(String(r.cryo_json)) as PmaCryoLocation;
      } catch {
        cryoLocation = undefined;
      }
    }
    return {
      id: String(r.id),
      code: String(r.code),
      coupleInitials: String(r.couple_initials),
      leadDoctor: String(r.lead_doctor),
      embryologist: String(r.embryologist),
      protocolFr: String(r.protocol_fr),
      protocolAr: String(r.protocol_ar),
      stage: String(r.stage) as PmaStage,
      nextMilestoneFr: String(r.next_milestone_fr),
      nextMilestoneAr: String(r.next_milestone_ar),
      cryoStored: Number(r.cryo_stored || 0) === 1,
      priority:
        r.priority === "monitoring_today" ? "monitoring_today" : "standard",
      cycleDay: Number(r.cycle_day || 1),
      amh: String(r.amh || ""),
      estradiol: String(r.estradiol || ""),
      folliclesCount: Number(r.follicles_count || 0),
      witnessPrimary: String(r.witness_primary || ""),
      witnessSecondary: String(r.witness_secondary || ""),
      witnessVerified: Number(r.witness_verified || 0) === 1,
      witnessVerifiedAt: r.witness_verified_at
        ? String(r.witness_verified_at)
        : undefined,
      cryoLocation,
    };
  });

  const diagnosticReports: DiagnosticReportRecord[] = batch[5].rows.map((r) => ({
    id: String(r.id),
    accessCode: String(r.access_code),
    birthDate: String(r.birth_date),
    patientName: String(r.patient_name),
    category: r.category === "radiology" ? "radiology" : "lab",
    examTitleFr: String(r.exam_title_fr),
    examTitleAr: String(r.exam_title_ar),
    equipment: String(r.equipment),
    validatedBy: String(r.validated_by),
    summaryFr: String(r.summary_fr),
    summaryAr: String(r.summary_ar),
    status: String(r.status) as DiagnosticReportRecord["status"],
    fileKey: r.file_key ? String(r.file_key) : undefined,
    fileName: r.file_name ? String(r.file_name) : undefined,
    fileSize: r.file_size ? Number(r.file_size) : undefined,
    fileMime: r.file_mime ? String(r.file_mime) : undefined,
    createdAt: String(r.created_at),
  }));

  const pharmacyStock: PharmacyStockItem[] = batch[6].rows.map((r) => ({
    id: String(r.id),
    nameFr: String(r.name_fr),
    nameAr: String(r.name_ar),
    categoryFr: String(r.category_fr),
    categoryAr: String(r.category_ar),
    quantity: Number(r.quantity || 0),
    unit: String(r.unit),
    minThreshold: Number(r.min_threshold || 0),
    expiry: String(r.expiry),
    status: String(r.status) as PharmacyStockItem["status"],
  }));

  const interFloorAlerts: InterFloorAlert[] = batch[7].rows.map((r) => ({
    id: String(r.id),
    timestamp: String(r.timestamp),
    fromFloor: String(r.from_floor),
    toFloor: String(r.to_floor),
    titleFr: String(r.title_fr),
    titleAr: String(r.title_ar),
    detailFr: String(r.detail_fr),
    detailAr: String(r.detail_ar),
    severity: String(r.severity) as InterFloorAlert["severity"],
    acknowledged: Number(r.acknowledged || 0) === 1,
    acknowledgedBy: r.acknowledged_by ? String(r.acknowledged_by) : undefined,
  }));

  const quotesDevis: HospitalQuoteDevis[] = batch[8].rows.map((r) => {
    let items: QuoteLineItem[] = [];
    try {
      items = JSON.parse(String(r.items_json || "[]")) as QuoteLineItem[];
    } catch {
      items = [];
    }
    return {
      id: String(r.id),
      reference: String(r.reference),
      patientName: String(r.patient_name),
      patientPhone: String(r.patient_phone),
      poleFr: String(r.pole_fr),
      poleAr: String(r.pole_ar),
      items,
      totalDzd: Number(r.total_dzd || 0),
      status: String(r.status) as HospitalQuoteDevis["status"],
      createdBy: String(r.created_by),
      createdAt: String(r.created_at),
    };
  });

  const staffAccounts: StaffAccount[] = batch[9].rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    nameFr: String(r.name_fr),
    nameAr: String(r.name_ar),
    titleFr: String(r.title_fr),
    titleAr: String(r.title_ar),
    role: String(r.role) as AdminRole,
    specialtyId: r.specialty_id
      ? (String(r.specialty_id) as StaffAccount["specialtyId"])
      : undefined,
    doctorProfileId: r.doctor_profile_id ? String(r.doctor_profile_id) : undefined,
    floorFr: String(r.floor_fr),
    floorAr: String(r.floor_ar),
    avatar: String(r.avatar),
    active: Number(r.active || 0) === 1,
    lastLogin: String(r.last_login || ""),
  }));

  const fallbackCms = buildInitialSnapshot().cmsSettings;
  let cmsSettings: SiteCmsSettings = fallbackCms;
  if (batch[10].rows[0]?.payload_json) {
    try {
      cmsSettings = {
        ...fallbackCms,
        ...(JSON.parse(String(batch[10].rows[0].payload_json)) as Partial<SiteCmsSettings>),
      };
    } catch {
      cmsSettings = fallbackCms;
    }
  }

  const auditLogs: SecurityAuditEntry[] = batch[11].rows.map((r) => ({
    id: String(r.id),
    timestamp: String(r.timestamp),
    actorName: String(r.actor_name),
    actorRole: String(r.actor_role) as AdminRole,
    actionFr: String(r.action_fr),
    actionAr: String(r.action_ar),
    target: String(r.target),
    severity: String(r.severity) as SecurityAuditEntry["severity"],
  }));

  return {
    appointments,
    rooms,
    orSchedule,
    pmaCases,
    diagnosticReports,
    pharmacyStock,
    interFloorAlerts,
    quotesDevis,
    staffAccounts,
    cmsSettings,
    auditLogs,
    updatedAt: String(batch[10].rows[0]?.updated_at || new Date().toISOString()),
  };
}

export async function loadHospitalSnapshot(): Promise<HospitalOperationalSnapshot> {
  if (isTursoConfigured()) {
    const sqlSnap = await readSnapshotFromTurso();
    if (sqlSnap) {
      globalStore.__lbfHospitalSnapshot = sqlSnap;
      return sqlSnap;
    }
  }

  if (isR2Configured()) {
    // Ultra-fast 140-byte sync check: skip re-fetching domain files if warm cache is already up-to-date
    const remotePulse = await readR2SyncPulse();
    if (
      remotePulse &&
      globalStore.__lbfHospitalSnapshot &&
      globalStore.__lbfPulse &&
      globalStore.__lbfPulse.v === remotePulse.v
    ) {
      return globalStore.__lbfHospitalSnapshot;
    }

    const r2Loaded = await loadSnapshotFromR2Vault(buildInitialSnapshot);
    if (r2Loaded) {
      globalStore.__lbfHospitalSnapshot = r2Loaded.snapshot;
      globalStore.__lbfPulse = r2Loaded.pulse;
      return r2Loaded.snapshot;
    }
  }

  if (!globalStore.__lbfHospitalSnapshot) {
    globalStore.__lbfHospitalSnapshot = buildInitialSnapshot();
  }
  return globalStore.__lbfHospitalSnapshot;
}

export async function saveHospitalSnapshot(
  snapshot: HospitalOperationalSnapshot,
  domain: SyncDomain = "global_v"
): Promise<void> {
  const now = new Date().toISOString();
  snapshot.updatedAt = now;
  globalStore.__lbfHospitalSnapshot = snapshot;

  // Update in-memory sync version immediately
  const pulse = getMemPulse();
  pulse.v += 1;
  pulse.updatedAt = now;
  if (domain === "appointments_v") pulse.appointmentsV += 1;
  if (domain === "rooms_v") pulse.roomsV += 1;
  if (domain === "pma_v") pulse.pmaV += 1;
  if (domain === "diagnostic_v") pulse.diagnosticV += 1;
  if (domain === "alerts_v") pulse.alertsV += 1;
  if (domain === "devis_v") pulse.devisV += 1;

  if (await ensureRelationalSchema()) {
    const stmts: { sql: string; args?: (string | number | boolean | null | undefined)[] }[] = [];

    if (domain === "global_v" || domain === "appointments_v") {
      for (const a of snapshot.appointments.slice(0, 50)) {
        stmts.push({
          sql: `INSERT INTO appointments
            (id, reference, specialty_id, specialty_fr, specialty_ar, doctor_id, doctor_name, preferred_day, day_key, time_slot, specific_time, patient_name, patient_phone, notes, clinical_note, allergies, pre_anesthesia_cleared, is_urgent, status, source, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              status = excluded.status,
              specific_time = excluded.specific_time,
              clinical_note = excluded.clinical_note,
              allergies = excluded.allergies,
              pre_anesthesia_cleared = excluded.pre_anesthesia_cleared,
              is_urgent = excluded.is_urgent,
              updated_at = excluded.updated_at`,
          args: [
            a.id,
            a.reference,
            a.specialtyId,
            a.specialtyFr,
            a.specialtyAr,
            a.doctorId || null,
            a.doctorName || null,
            a.preferredDay,
            a.dayKey || null,
            a.timeSlot,
            a.specificTime || null,
            a.patientName,
            a.patientPhone,
            a.notes || null,
            a.clinicalNote || null,
            a.allergies || null,
            a.preAnesthesiaCleared ? 1 : 0,
            a.isUrgent ? 1 : 0,
            a.status,
            a.source,
            a.createdAt,
            now,
          ],
        });
        for (const soap of a.soapNotes || []) {
          stmts.push({
            sql: `INSERT OR IGNORE INTO soap_notes (id, appointment_id, author_name, motif, observations, plan, follow_up, created_at)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              soap.id,
              a.id,
              soap.authorName,
              soap.motif,
              soap.observations,
              soap.plan,
              soap.followUp,
              soap.createdAt,
            ],
          });
        }
      }
    }

    if (domain === "global_v" || domain === "rooms_v") {
      for (const r of snapshot.rooms) {
        stmts.push({
          sql: `UPDATE hospital_rooms SET status = ?, preparing_since = ?, patient_initials = ?, updated_at = ? WHERE id = ?`,
          args: [
            r.status,
            r.preparingSince || null,
            r.patientInitials || null,
            r.updatedAt,
            r.id,
          ],
        });
      }
    }

    if (domain === "global_v" || domain === "pma_v") {
      for (const p of snapshot.pmaCases) {
        stmts.push({
          sql: `UPDATE pma_cases SET stage = ?, witness_secondary = ?, witness_verified = ?, witness_verified_at = ?, updated_at = ? WHERE id = ?`,
          args: [
            p.stage,
            p.witnessSecondary,
            p.witnessVerified ? 1 : 0,
            p.witnessVerifiedAt || null,
            now,
            p.id,
          ],
        });
      }
    }

    if (domain === "global_v" || domain === "diagnostic_v") {
      for (const rep of snapshot.diagnosticReports.slice(0, 40)) {
        stmts.push({
          sql: `INSERT INTO diagnostic_reports
            (id, access_code, birth_date, patient_name, category, exam_title_fr, exam_title_ar, equipment, validated_by, summary_fr, summary_ar, status, file_key, file_name, file_size, file_mime, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              status = excluded.status,
              validated_by = excluded.validated_by,
              file_key = excluded.file_key,
              file_name = excluded.file_name,
              file_size = excluded.file_size,
              file_mime = excluded.file_mime,
              updated_at = excluded.updated_at`,
          args: [
            rep.id,
            rep.accessCode,
            rep.birthDate,
            rep.patientName,
            rep.category,
            rep.examTitleFr,
            rep.examTitleAr,
            rep.equipment,
            rep.validatedBy,
            rep.summaryFr,
            rep.summaryAr,
            rep.status,
            rep.fileKey || null,
            rep.fileName || null,
            rep.fileSize || null,
            rep.fileMime || null,
            rep.createdAt,
            now,
          ],
        });
      }
      for (const ph of snapshot.pharmacyStock) {
        stmts.push({
          sql: `UPDATE pharmacy_stock SET quantity = ?, status = ? WHERE id = ?`,
          args: [ph.quantity, ph.status, ph.id],
        });
      }
    }

    if (domain === "global_v" || domain === "alerts_v") {
      for (const al of snapshot.interFloorAlerts.slice(0, 30)) {
        stmts.push({
          sql: `INSERT INTO interfloor_alerts
            (id, timestamp, from_floor, to_floor, title_fr, title_ar, detail_fr, detail_ar, severity, acknowledged, acknowledged_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET acknowledged = excluded.acknowledged, acknowledged_by = excluded.acknowledged_by`,
          args: [
            al.id,
            al.timestamp,
            al.fromFloor,
            al.toFloor,
            al.titleFr,
            al.titleAr,
            al.detailFr,
            al.detailAr,
            al.severity,
            al.acknowledged ? 1 : 0,
            al.acknowledgedBy || null,
          ],
        });
      }
    }

    if (domain === "global_v" || domain === "devis_v") {
      for (const q of snapshot.quotesDevis.slice(0, 40)) {
        stmts.push({
          sql: `INSERT INTO quotes_devis
            (id, reference, patient_name, patient_phone, pole_fr, pole_ar, items_json, total_dzd, status, created_by, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET status = excluded.status`,
          args: [
            q.id,
            q.reference,
            q.patientName,
            q.patientPhone,
            q.poleFr,
            q.poleAr,
            JSON.stringify(q.items),
            q.totalDzd,
            q.status,
            q.createdBy,
            q.createdAt,
          ],
        });
      }
    }

    if (domain === "global_v") {
      stmts.push({
        sql: `INSERT INTO cms_settings (id, payload_json, updated_at) VALUES (1, ?, ?)
              ON CONFLICT(id) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at`,
        args: [JSON.stringify(snapshot.cmsSettings), now],
      });
      for (const u of snapshot.staffAccounts) {
        stmts.push({
          sql: `UPDATE staff_users SET active = ?, updated_at = ? WHERE id = ?`,
          args: [u.active ? 1 : 0, now, u.id],
        });
      }
    }

    // Always append latest audit log entries (INSERT OR IGNORE keeps writes minimal!)
    for (const aud of snapshot.auditLogs.slice(0, 3)) {
      stmts.push({
        sql: `INSERT OR IGNORE INTO audit_logs (id, timestamp, actor_name, actor_role, action_fr, action_ar, target, severity)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          aud.id,
          aud.timestamp,
          aud.actorName,
          aud.actorRole,
          aud.actionFr,
          aud.actionAr,
          aud.target,
          aud.severity,
        ],
      });
    }

    if (stmts.length > 0) {
      await tursoBatch(stmts);
    }
    await bumpSyncVersion(domain);
  } else if (isR2Configured()) {
    const nextR2Pulse = await saveSnapshotToR2Vault(snapshot, domain);
    if (nextR2Pulse) {
      globalStore.__lbfPulse = nextR2Pulse;
    }
  }

  // Optional zero-CPU Pusher fan-out (no-op unless PUSHER_* vars are configured)
  await triggerClinicRealtime(domain, getMemPulse().v);
}

export async function getSyncPulse(): Promise<SyncPulseState> {
  if (await ensureRelationalSchema()) {
    const q = await tursoQuery(
      "SELECT global_v, appointments_v, rooms_v, pma_v, diagnostic_v, alerts_v, devis_v, updated_at, last_backup_at, last_backup_key FROM sync_versions WHERE id = 1 LIMIT 1"
    );
    const r = q?.rows?.[0];
    if (r) {
      return {
        v: Number(r.global_v || 1),
        appointmentsV: Number(r.appointments_v || 1),
        roomsV: Number(r.rooms_v || 1),
        pmaV: Number(r.pma_v || 1),
        diagnosticV: Number(r.diagnostic_v || 1),
        alertsV: Number(r.alerts_v || 1),
        devisV: Number(r.devis_v || 1),
        updatedAt: String(r.updated_at || new Date().toISOString()),
        lastBackupAt: r.last_backup_at ? String(r.last_backup_at) : undefined,
        lastBackupKey: r.last_backup_key ? String(r.last_backup_key) : undefined,
      };
    }
  } else if (isR2Configured()) {
    const r2Pulse = await readR2SyncPulse();
    if (r2Pulse) {
      return r2Pulse;
    }
  }
  return getMemPulse();
}

export async function recordBackupMetadata(backupKey: string): Promise<void> {
  const now = new Date().toISOString();
  const mem = getMemPulse();
  mem.lastBackupAt = now;
  mem.lastBackupKey = backupKey;

  if (await ensureRelationalSchema()) {
    await tursoBatch([
      {
        sql: `INSERT INTO sync_versions (id, global_v, appointments_v, rooms_v, pma_v, diagnostic_v, alerts_v, devis_v, updated_at, last_backup_at, last_backup_key)
              VALUES (1, 1, 1, 1, 1, 1, 1, 1, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET last_backup_at = excluded.last_backup_at, last_backup_key = excluded.last_backup_key`,
        args: [now, now, backupKey],
      },
    ]);
  } else if (isR2Configured()) {
    const cur = (await readR2SyncPulse()) || mem;
    const updated: SyncPulseState = {
      ...cur,
      lastBackupAt: now,
      lastBackupKey: backupKey,
    };
    globalStore.__lbfPulse = updated;
    await writeR2SyncPulse(updated);
  }
}

export async function getHospitalHealthMetrics(): Promise<HospitalHealthMetrics> {
  const snap = await loadHospitalSnapshot();
  const pulse = await getSyncPulse();
  let totalRows =
    snap.appointments.length +
    snap.rooms.length +
    snap.pmaCases.length +
    snap.diagnosticReports.length +
    snap.pharmacyStock.length +
    snap.interFloorAlerts.length +
    snap.quotesDevis.length +
    snap.staffAccounts.length +
    snap.auditLogs.length;

  if (await ensureRelationalSchema()) {
    const counts = await tursoBatch([
      { sql: "SELECT COUNT(*) AS c FROM appointments" },
      { sql: "SELECT COUNT(*) AS c FROM soap_notes" },
      { sql: "SELECT COUNT(*) AS c FROM diagnostic_reports" },
      { sql: "SELECT COUNT(*) AS c FROM pma_cases" },
      { sql: "SELECT COUNT(*) AS c FROM quotes_devis" },
      { sql: "SELECT COUNT(*) AS c FROM audit_logs" },
    ]);
    if (counts) {
      totalRows = counts.reduce((acc, q) => acc + Number(q.rows[0]?.c || 0), 0) + 25;
    }
  }

  let r2FilesCount = 0;
  let r2BytesUsed = 0;
  const r2Connected = isR2Configured();
  if (r2Connected) {
    const objs = await listR2Objects("");
    if (objs) {
      r2FilesCount = objs.length;
      r2BytesUsed = objs.reduce((sum, o) => sum + o.size, 0);
    }
  }

  const tursoLive = isTursoConfigured();
  const persistenceEngine: HospitalHealthMetrics["persistenceEngine"] = tursoLive
    ? "turso"
    : r2Connected
    ? "r2_vault"
    : "memory";

  return {
    persistenceEngine,
    tursoConnected: tursoLive,
    r2Connected,
    pusherEnabled: isPusherConfigured(),
    totalRows,
    estimatedDbKb: Math.max(32, Math.round(totalRows * 1.4)),
    r2FilesCount,
    r2BytesUsed,
    r2QuotaBytes: 10 * 1024 * 1024 * 1024, // 10 GB Free Tier
    tursoQuotaBytes: 5 * 1024 * 1024 * 1024, // 5 GB Free Tier
    lastBackupAt: pulse.lastBackupAt,
    lastBackupKey: pulse.lastBackupKey,
    syncVersion: pulse.v,
  };
}

export async function findDiagnosticReportById(
  id: string
): Promise<DiagnosticReportRecord | null> {
  const snap = await loadHospitalSnapshot();
  return snap.diagnosticReports.find((r) => r.id === id) || null;
}

export async function findPublishedReportForPatient(
  code: string,
  birthDate: string
): Promise<{
  report: DiagnosticReportRecord;
  appointments: Pick<
    HospitalAppointment,
    "reference" | "specialtyFr" | "specialtyAr" | "doctorName" | "preferredDay" | "specificTime" | "status"
  >[];
} | null> {
  const snap = await loadHospitalSnapshot();
  const normalizedCode = code.trim().toUpperCase();
  const normalizedBirth = birthDate.trim();
  const matched = snap.diagnosticReports.find(
    (r) =>
      r.status === "published" &&
      r.accessCode.toUpperCase() === normalizedCode &&
      (!r.birthDate || !normalizedBirth || r.birthDate === normalizedBirth)
  );
  if (!matched) return null;

  // Strictly return ONLY appointments matching this specific patient name
  const tokens = matched.patientName
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 3);
  const matchingApts = snap.appointments
    .filter((a) => {
      const target = a.patientName.toLowerCase();
      return tokens.length > 0 && tokens.every((t) => target.includes(t));
    })
    .slice(0, 5)
    .map((a) => ({
      reference: a.reference,
      specialtyFr: a.specialtyFr,
      specialtyAr: a.specialtyAr,
      doctorName: a.doctorName,
      preferredDay: a.preferredDay,
      specificTime: a.specificTime,
      status: a.status,
    }));

  return { report: matched, appointments: matchingApts };
}

export function isTursoCloudConnected(): boolean {
  return isTursoConfigured();
}

/**
 * Strictly scopes the operational snapshot to the signed-in staff role (Zero-Trust RBAC enforcement).
 * Ensures unauthorized roles NEVER receive confidential PMA dossiers, private doctor SOAP notes, or audit trails.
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

  // Strip confidential clinical SOAP notes from non-clinical roles (e.g., reception)
  const privacyScopedAppointments = def.canUseClinicalScribe
    ? scopedAppointments
    : scopedAppointments.map((a) => ({
        ...a,
        soapNotes: undefined,
        clinicalNote: undefined,
      }));

  return {
    ...snapshot,
    appointments: privacyScopedAppointments,
    pmaCases: def.canViewPmaConfidential ? snapshot.pmaCases : [],
    quotesDevis:
      def.canViewFinancials || def.canCreateDevis ? snapshot.quotesDevis : [],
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

  const activeInterFloorAlerts = (snapshot.interFloorAlerts || []).filter(
    (al) => !al.acknowledged
  ).length;
  const quotesAllowed =
    ROLE_DEFINITIONS[role].canViewFinancials ||
    ROLE_DEFINITIONS[role].canCreateDevis;
  const approvedDevisTotalDzd = quotesAllowed
    ? (snapshot.quotesDevis || [])
        .filter((q) => q.status === "approved")
        .reduce((acc, q) => acc + q.totalDzd, 0)
    : undefined;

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
    activeInterFloorAlerts,
    quotesDevisCount: quotesAllowed ? (snapshot.quotesDevis || []).length : undefined,
    approvedDevisTotalDzd,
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
  await saveHospitalSnapshot(snap, "appointments_v");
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
  const nowIso = new Date().toISOString();
  room.preparingSince = status === "preparing" ? nowIso : undefined;
  room.updatedAt = nowIso;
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
