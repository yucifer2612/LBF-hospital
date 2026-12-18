import type { DayKey, SpecialtyId } from "@/data/hospitalData";

export type AdminRole =
  | "superadmin"
  | "cofounder"
  | "doctor"
  | "pma_lab"
  | "reception"
  | "diagnostic";

export type AdminModuleId =
  | "overview"
  | "appointments"
  | "schedule"
  | "beds"
  | "pma"
  | "diagnostic"
  | "cms"
  | "security";

export interface StaffAccount {
  id: string;
  email: string;
  nameFr: string;
  nameAr: string;
  titleFr: string;
  titleAr: string;
  role: AdminRole;
  specialtyId?: SpecialtyId;
  doctorProfileId?: string;
  floorFr: string;
  floorAr: string;
  avatar: string;
  active: boolean;
  lastLogin: string;
}

export interface RoleDefinition {
  role: AdminRole;
  labelFr: string;
  labelAr: string;
  shortFr: string;
  shortAr: string;
  descriptionFr: string;
  descriptionAr: string;
  defaultModule: AdminModuleId;
  modules: AdminModuleId[];
  canViewPmaConfidential: boolean;
  canEditSchedule: boolean;
  canManageAppointments: boolean;
  canManageBeds: boolean;
  canPublishReports: boolean;
  canEditCms: boolean;
  canManageUsers: boolean;
  aiCapabilitiesFr: string[];
  aiCapabilitiesAr: string[];
}

export const ROLE_DEFINITIONS: Record<AdminRole, RoleDefinition> = {
  superadmin: {
    role: "superadmin",
    labelFr: "Super Administrateur",
    labelAr: "المدير الأعلى للنظام",
    shortFr: "Super Admin",
    shortAr: "مدير أعلى",
    descriptionFr:
      "Contrôle intégral : utilisateurs, sécurité, audit, CMS du site, tous les pôles et supervision IA.",
    descriptionAr:
      "تحكّم كامل في الحسابات، الصلاحيات، سجل التدقيق الأمني، محتوى الموقع، جميع الأقطاب وإدارة الذكاء الاصطناعي.",
    defaultModule: "overview",
    modules: [
      "overview",
      "appointments",
      "schedule",
      "beds",
      "pma",
      "diagnostic",
      "cms",
      "security",
    ],
    canViewPmaConfidential: true,
    canEditSchedule: true,
    canManageAppointments: true,
    canManageBeds: true,
    canPublishReports: true,
    canEditCms: true,
    canManageUsers: true,
    aiCapabilitiesFr: [
      "Briefing exécutif complet des 7 étages",
      "Confirmation & création de rendez-vous en direct",
      "Gestion chambres VIP, planning et publication résultats",
      "Inspection du journal d'audit sécurité",
    ],
    aiCapabilitiesAr: [
      "ملخص تنفيذي شامل للطوابق الـ 7",
      "تأكيد وإنشاء المواعيد مباشرة",
      "إدارة الأجنحة VIP والجدول ونشر النتائج",
      "فحص سجل التدقيق الأمني والصلاحيات",
    ],
  },
  cofounder: {
    role: "cofounder",
    labelFr: "Co-Fondateurs & Direction",
    labelAr: "المؤسسون والإدارة العليا",
    shortFr: "Direction",
    shortAr: "الإدارة العليا",
    descriptionFr:
      "Pilotage stratégique des 7 étages, occupation VIP, blocs ALVO, pipeline PMA confidentiel et réputation.",
    descriptionAr:
      "قيادة استراتيجية للطوابق الـ 7، إشغال الأجنحة VIP، قاعات العمليات ALVO، مسار PMA السري ورضا المرضى.",
    defaultModule: "overview",
    modules: [
      "overview",
      "appointments",
      "schedule",
      "beds",
      "pma",
      "diagnostic",
      "cms",
      "security",
    ],
    canViewPmaConfidential: true,
    canEditSchedule: true,
    canManageAppointments: true,
    canManageBeds: true,
    canPublishReports: false,
    canEditCms: true,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Briefing matinal exécutif (voix & chat)",
      "Analyse occupation Suites VIP & Blocs ALVO",
      "Suivi confidentiel Centre PMA & satisfaction patients",
      "Arbitrage rapide sur les créneaux & urgences",
    ],
    aiCapabilitiesAr: [
      "ملخص الصباح التنفيذي بالصوت والكتابة",
      "تحليل إشغال الأجنحة VIP وقاعات العمليات ALVO",
      "متابعة سرية لمركز PMA وتقييمات المرضى",
      "إشراف فوري على المواعيد والحالات المستعجلة",
    ],
  },
  doctor: {
    role: "doctor",
    labelFr: "Médecin Spécialiste",
    labelAr: "طبيب أخصائي",
    shortFr: "Médecin",
    shortAr: "طبيب",
    descriptionFr:
      "File personnelle de consultations, dossiers patients, bilans labo/scanner et dictée de notes cliniques.",
    descriptionAr:
      "قائمة الاستشارات الشخصية، ملفات المرضى، نتائج المخبر والسكانير وإملاء الملاحظات الطبية بالصوت.",
    defaultModule: "appointments",
    modules: ["appointments", "schedule", "beds", "diagnostic"],
    canViewPmaConfidential: false,
    canEditSchedule: true,
    canManageAppointments: true,
    canManageBeds: false,
    canPublishReports: false,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Préparation de vos consultations du jour",
      "Dictée vocale structurée de notes de suivi",
      "Vérification des résultats Scanner & Labo de vos patients",
      "Ajustement rapide de vos créneaux de consultation",
    ],
    aiCapabilitiesAr: [
      "تحضير قائمة مرضاك ومواعيد اليوم",
      "إملاء صوتي منظّم لملاحظات الفحص والمتابعة",
      "مراجعة نتائج السكانير والمخبر الخاصة بمرضاك",
      "تعديل سريع لمواعيد استشاراتك وإجازاتك",
    ],
  },
  pma_lab: {
    role: "pma_lab",
    labelFr: "Centre PMA & Embryologie",
    labelAr: "مركز PMA وعلم الأجنة",
    shortFr: "Centre PMA",
    shortAr: "مركز PMA",
    descriptionFr:
      "Espace isolé haute confidentialité (Étage 2) : parcours couples 4 étapes, FIV/ICSI, vitrification et cryo.",
    descriptionAr:
      "مساحة معزولة عالية السرية (الطابق 2): تتبّع مسار الأزواج عبر 4 مراحل، FIV/ICSI والتزجيج وحفظ الأجنة.",
    defaultModule: "pma",
    modules: ["pma", "appointments", "diagnostic"],
    canViewPmaConfidential: true,
    canEditSchedule: false,
    canManageAppointments: true,
    canManageBeds: false,
    canPublishReports: false,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Suivi confidentiel des dossiers PMA-26-XXX",
      "Rappels de ponctions, transferts & cryo-conservation",
      "Synthèse rapide des bilans hormonaux & embryologie",
    ],
    aiCapabilitiesAr: [
      "متابعة سرية لملفات PMA-26-XXX",
      "تذكيرات السحب والنقل وحفظ الأجنة",
      "ملخص سريع للتحاليل الهرمونية ومخبر الأجنة",
    ],
  },
  reception: {
    role: "reception",
    labelFr: "Accueil & Coordination 24/7",
    labelAr: "الاستقبال والتنسيق 24/24",
    shortFr: "Accueil 24/7",
    shortAr: "الاستقبال",
    descriptionFr:
      "Réception en temps réel des demandes LBF Care & site web, confirmation WhatsApp, check-in et chambres.",
    descriptionAr:
      "استقبال حجوزات الموقع ومساعد LBF لحظياً، التأكيد عبر واتساب، تسجيل الوصول وتجهيز الغرف.",
    defaultModule: "appointments",
    modules: ["appointments", "schedule", "beds"],
    canViewPmaConfidential: false,
    canEditSchedule: false,
    canManageAppointments: true,
    canManageBeds: true,
    canPublishReports: false,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Recherche & confirmation instantanée des RDV",
      "Création rapide d'un passage sans RDV ou urgence",
      "Vérification des chambres & suites disponibles",
      "Préparation des messages de confirmation WhatsApp",
    ],
    aiCapabilitiesAr: [
      "بحث وتأكيد فوري لطلبات المواعيد",
      "تسجيل سريع لحالة مستعجلة أو مراجع مباشر",
      "معرفة الغرف والأجنحة الشاغرة لحظياً",
      "تجهيز رسائل التأكيد عبر واتساب",
    ],
  },
  diagnostic: {
    role: "diagnostic",
    labelFr: "Plateau Diagnostic & Pharmacie",
    labelAr: "المخبر والأشعة والصيدلية",
    shortFr: "Labo • Radio",
    shortAr: "مخبر • أشعة",
    descriptionFr:
      "Publication sécurisée des bilans & comptes-rendus Scanner Siemens vers l'Espace Patient + pharmacie hospitalière.",
    descriptionAr:
      "اعتماد ونشر تقارير المخبر والسكانير Siemens مباشرة نحو فضاء المريض + متابعة مخزون الصيدلية الاستشفائية.",
    defaultModule: "diagnostic",
    modules: ["diagnostic", "appointments"],
    canViewPmaConfidential: false,
    canEditSchedule: false,
    canManageAppointments: false,
    canManageBeds: false,
    canPublishReports: true,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Validation & publication d'un bilan vers Espace Patient",
      "Priorisation des examens Scanner & Labo urgents",
      "Contrôle du stock pharmacie & alertes péremption",
    ],
    aiCapabilitiesAr: [
      "اعتماد ونشر نتيجة تحليل نحو فضاء المريض",
      "ترتيب أولويات فحوصات السكانير والمخبر المستعجلة",
      "مراقبة مخزون الصيدلية وتنبيهات انتهاء الصلاحية",
    ],
  },
};

export const INITIAL_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: "staff-superadmin",
    email: "admin@lebeaufraisier.dz",
    nameFr: "Administration Système LBF",
    nameAr: "إدارة النظام — LBF",
    titleFr: "Super Administrateur & Direction Digitale",
    titleAr: "المدير الأعلى للنظام والتحوّل الرقمي",
    role: "superadmin",
    floorFr: "Étage 4 — Administration",
    floorAr: "الطابق 4 — الإدارة",
    avatar: "/images/lbf-reception-modern.jpg",
    active: true,
    lastLogin: "Aujourd'hui • 08:12",
  },
  {
    id: "staff-chebila",
    email: "dr.chebila@lebeaufraisier.dz",
    nameFr: "Dr. Awatef Chebila (épse Lemdani)",
    nameAr: "د. عواطف شبيلة (حرم لمداني)",
    titleFr: "Co-Fondatrice & CEO — Gynécologie & PMA",
    titleAr: "المؤسِّسة المشاركة والمديرة العامة (CEO)",
    role: "cofounder",
    specialtyId: "gynecologie",
    doctorProfileId: "dr-awatef-chebila",
    floorFr: "Étage 4 — Direction & Étage 2 PMA",
    floorAr: "الطابق 4 — الإدارة والطابق 2 PMA",
    avatar: "/images/dr-chebila-scrub.jpg",
    active: true,
    lastLogin: "Aujourd'hui • 08:40",
  },
  {
    id: "staff-lemdani",
    email: "dr.lemdani@lebeaufraisier.dz",
    nameFr: "Dr. Djaffar Lemdani",
    nameAr: "د. جعفر لمداني",
    titleFr: "Co-Fondateur & Directeur Médical (CMO)",
    titleAr: "المؤسِّس المشارك والمدير الطبي (CMO)",
    role: "cofounder",
    specialtyId: "pma",
    doctorProfileId: "dr-djaffar-lemdani",
    floorFr: "Étage 2 — Centre PMA & Direction Médicale",
    floorAr: "الطابق 2 — مركز PMA والإدارة الطبية",
    avatar: "/images/dr-djaffar-lemdani.jpg",
    active: true,
    lastLogin: "Aujourd'hui • 08:55",
  },
  {
    id: "staff-belghanem",
    email: "dr.belghanem@lebeaufraisier.dz",
    nameFr: "Dr. Belghanem Farid",
    nameAr: "د. بلغانم فريد",
    titleFr: "Gastro-Entérologue & Endoscopie Interventionnelle",
    titleAr: "أخصائي أمراض الجهاز الهضمي والتنظير",
    role: "doctor",
    specialtyId: "gastrologie",
    doctorProfileId: "dr-belghanem-farid",
    floorFr: "RDC (0) — Unité d'Endoscopie Fujifilm",
    floorAr: "الطابق الأرضي (0) — وحدة التنظير Fujifilm",
    avatar: "/images/dr-belghanem-farid.jpg",
    active: true,
    lastLogin: "Aujourd'hui • 09:05",
  },
  {
    id: "staff-saboundji",
    email: "dr.saboundji@lebeaufraisier.dz",
    nameFr: "Dr. Saboundji Sabrina",
    nameAr: "د. صابونجي صبرينة",
    titleFr: "Chef de Département — Laboratoire PMA & Embryologie",
    titleAr: "رئيسة مخبر المساعدة على الإنجاب وعلم الأجنة",
    role: "pma_lab",
    specialtyId: "pma",
    doctorProfileId: "dr-saboundji-sabrina",
    floorFr: "Étage 2 — Laboratoire PMA (Accès Confidentiel)",
    floorAr: "الطابق 2 — مخبر PMA (دخول سري)",
    avatar: "/images/dr-saboundji-sabrina.jpg",
    active: true,
    lastLogin: "Aujourd'hui • 08:30",
  },
  {
    id: "staff-reception",
    email: "accueil@lebeaufraisier.dz",
    nameFr: "Coordination Accueil & Admissions 24/7",
    nameAr: "فريق الاستقبال والتنسيق 24/24",
    titleFr: "Service Accueil, Admissions & Urgences RDC",
    titleAr: "مصلحة الاستقبال والقبول والاستعجالات",
    role: "reception",
    floorFr: "RDC (0) — Accueil Principal & Urgences",
    floorAr: "الطابق الأرضي (0) — الاستقبال الرئيسي",
    avatar: "/images/reception-lobby.jpg",
    active: true,
    lastLogin: "En service • 24/7",
  },
  {
    id: "staff-diagnostic",
    email: "labo.radio@lebeaufraisier.dz",
    nameFr: "Dr. Essaheli Yasmine & Plateau Technique (-1)",
    nameAr: "د. الساحلي ياسمين والقطب التشخيصي (-1)",
    titleFr: "Biologie, Radiologie Siemens & Pharmacie Hospitalière",
    titleAr: "المخبر، الأشعة Siemens والصيدلية الاستشفائية",
    role: "diagnostic",
    specialtyId: "radiologie",
    doctorProfileId: "dr-essaheli-yasmine",
    floorFr: "Niveau -1 — Scanner Siemens & Laboratoire",
    floorAr: "الطابق (-1) — السكانير Siemens والمخبر",
    avatar: "/images/dr-essaheli-yasmine.jpg",
    active: true,
    lastLogin: "Aujourd'hui • 07:45",
  },
];

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "cancelled";

export type AppointmentSource =
  | "website_modal"
  | "lbf_care_chat"
  | "lbf_care_voice"
  | "reception_desk";

export interface HospitalAppointment {
  id: string;
  reference: string;
  specialtyId: SpecialtyId;
  specialtyFr: string;
  specialtyAr: string;
  doctorId?: string;
  doctorName?: string;
  preferredDay: string;
  dayKey?: DayKey;
  timeSlot: "morning" | "afternoon";
  specificTime?: string;
  patientName: string;
  patientPhone: string;
  notes?: string;
  clinicalNote?: string;
  isUrgent: boolean;
  status: AppointmentStatus;
  source: AppointmentSource;
  createdAt: string;
}

export type RoomStatus = "available" | "occupied" | "preparing" | "reserved";

export interface HospitalRoom {
  id: string;
  number: string;
  floor: 2 | 3 | 4;
  tier: "standard" | "maternity" | "vip_suite";
  labelFr: string;
  labelAr: string;
  status: RoomStatus;
  patientInitials?: string;
  attendingDoctor?: string;
  serviceFr?: string;
  serviceAr?: string;
  updatedAt: string;
}

export interface OperatingBlockCase {
  id: string;
  blockNameFr: string;
  blockNameAr: string;
  time: string;
  procedureFr: string;
  procedureAr: string;
  surgeon: string;
  anesthetist: string;
  patientCode: string;
  status: "scheduled" | "in_progress" | "recovery" | "completed";
}

export type PmaStage =
  | "bilan_initial"
  | "protocole"
  | "embryologie"
  | "suivi_grossesse";

export interface PmaConfidentialCase {
  id: string;
  code: string;
  coupleInitials: string;
  leadDoctor: string;
  embryologist: string;
  protocolFr: string;
  protocolAr: string;
  stage: PmaStage;
  nextMilestoneFr: string;
  nextMilestoneAr: string;
  cryoStored: boolean;
  priority: "standard" | "monitoring_today";
}

export type DiagnosticStatus = "draft" | "validated" | "published";

export interface DiagnosticReportRecord {
  id: string;
  accessCode: string;
  birthDate: string;
  patientName: string;
  category: "lab" | "radiology";
  examTitleFr: string;
  examTitleAr: string;
  equipment: string;
  validatedBy: string;
  summaryFr: string;
  summaryAr: string;
  status: DiagnosticStatus;
  createdAt: string;
}

export interface PharmacyStockItem {
  id: string;
  nameFr: string;
  nameAr: string;
  categoryFr: string;
  categoryAr: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  expiry: string;
  status: "optimal" | "low" | "critical";
}

export interface SiteCmsSettings {
  announcementEnabled: boolean;
  announcementFr: string;
  announcementAr: string;
  emergencyStatusFr: string;
  emergencyStatusAr: string;
  hematologyNoteFr: string;
  hematologyNoteAr: string;
}

export interface SecurityAuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: AdminRole;
  actionFr: string;
  actionAr: string;
  target: string;
  severity: "info" | "sensitive" | "critical";
}

export interface HospitalOperationalSnapshot {
  appointments: HospitalAppointment[];
  rooms: HospitalRoom[];
  orSchedule: OperatingBlockCase[];
  pmaCases: PmaConfidentialCase[];
  diagnosticReports: DiagnosticReportRecord[];
  pharmacyStock: PharmacyStockItem[];
  staffAccounts: StaffAccount[];
  cmsSettings: SiteCmsSettings;
  auditLogs: SecurityAuditEntry[];
  updatedAt: string;
}
