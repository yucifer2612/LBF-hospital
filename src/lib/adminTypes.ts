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
  | "analytics"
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
  canViewFinancials: boolean;
  canCreateDevis: boolean;
  canUseClinicalScribe: boolean;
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
      "Contrôle intégral : utilisateurs, sécurité, audit, analytics, devis, CMS et tous les pôles cliniques.",
    descriptionAr:
      "تحكّم كامل في الحسابات، الصلاحيات، التحليلات والفوترة، سجل التدقيق الأمني وجميع الأقطاب الطبية.",
    defaultModule: "overview",
    modules: [
      "overview",
      "analytics",
      "appointments",
      "beds",
      "pma",
      "diagnostic",
      "schedule",
      "cms",
      "security",
    ],
    canViewPmaConfidential: true,
    canViewFinancials: true,
    canCreateDevis: true,
    canUseClinicalScribe: true,
    canEditSchedule: true,
    canManageAppointments: true,
    canManageBeds: true,
    canPublishReports: true,
    canEditCms: true,
    canManageUsers: true,
    aiCapabilitiesFr: [
      "Briefing exécutif complet des 7 étages",
      "Confirmation RDV, Devis PDF & Suites VIP",
      "Ambient AI Scribe SOAP & publication résultats",
      "Supervision alertes inter-étages & journal d'audit",
    ],
    aiCapabilitiesAr: [
      "ملخص تنفيذي شامل للطوابق الـ 7",
      "تأكيد المواعيد وعروض الأسعار والأجنحة VIP",
      "الإملاء الطبي الذكي SOAP ونشر النتائج",
      "إشراف كامل على تنبيهات الطوابق وسجل الأمان",
    ],
  },
  cofounder: {
    role: "cofounder",
    labelFr: "Co-Fondateurs & Direction",
    labelAr: "المؤسسون والإدارة العليا",
    shortFr: "Direction",
    shortAr: "الإدارة العليا",
    descriptionFr:
      "Pilotage stratégique des 7 étages, analytics & revenus DZD, occupation VIP, blocs ALVO et Centre PMA.",
    descriptionAr:
      "قيادة استراتيجية للطوابق الـ 7، التحليلات والفوترة، إشغال VIP، عمليات ALVO ومركز PMA السري.",
    defaultModule: "overview",
    modules: [
      "overview",
      "analytics",
      "appointments",
      "beds",
      "pma",
      "diagnostic",
      "schedule",
      "cms",
      "security",
    ],
    canViewPmaConfidential: true,
    canViewFinancials: true,
    canCreateDevis: true,
    canUseClinicalScribe: true,
    canEditSchedule: true,
    canManageAppointments: true,
    canManageBeds: true,
    canPublishReports: false,
    canEditCms: true,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Briefing matinal exécutif (voix & chat)",
      "Analytics par pôle, revenus DZD & Devis PDF",
      "Suivi confidentiel Centre PMA & Cryo-Bank",
      "Arbitrage rapide Suites VIP, Blocs & alertes",
    ],
    aiCapabilitiesAr: [
      "ملخص الصباح التنفيذي بالصوت والكتابة",
      "تحليلات الأقطاب والفوترة بالدينار وعروض الأسعار",
      "متابعة سرية لمركز PMA وبنك التجميد",
      "إشراف فوري على الأجنحة VIP وقاعات العمليات",
    ],
  },
  doctor: {
    role: "doctor",
    labelFr: "Médecin Spécialiste",
    labelAr: "طبيب أخصائي",
    shortFr: "Médecin",
    shortAr: "طبيب",
    descriptionFr:
      "File personnelle de consultations, Dossiers Patients 360°, Ambient AI Scribe SOAP et bilans diagnostic.",
    descriptionAr:
      "قائمة الاستشارات الشخصية، ملفات المرضى 360°، الإملاء الطبي الذكي SOAP ونتائج السكانير والمخبر.",
    defaultModule: "appointments",
    modules: ["appointments", "schedule", "beds", "diagnostic"],
    canViewPmaConfidential: false,
    canViewFinancials: false,
    canCreateDevis: false,
    canUseClinicalScribe: true,
    canEditSchedule: true,
    canManageAppointments: true,
    canManageBeds: false,
    canPublishReports: false,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Préparation de vos consultations & Dossiers 360°",
      "Ambient AI Scribe : dictée vocale → fiche SOAP PDF",
      "Vérification accord pré-anesthésie & bilans labo",
      "Gestion rapide de votre planning",
    ],
    aiCapabilitiesAr: [
      "تحضير قائمة مرضاك وملفاتهم 360°",
      "الإملاء الطبي الذكي: صوتك ← بطاقة SOAP PDF",
      "مراجعة موافقة التخدير ونتائج المخبر والسكانير",
      "تعديل سريع لمواعيد استشاراتك",
    ],
  },
  pma_lab: {
    role: "pma_lab",
    labelFr: "Centre PMA & Embryologie",
    labelAr: "مركز PMA وعلم الأجنة",
    shortFr: "Centre PMA",
    shortAr: "مركز PMA",
    descriptionFr:
      "Espace isolé haute confidentialité (Étage 2) : cycles FIV/ICSI, Double-Witness et Cryo-Bank.",
    descriptionAr:
      "مساحة معزولة عالية السرية (الطابق 2): دورات FIV/ICSI، التحقق المزدوج وبنك التجميد.",
    defaultModule: "pma",
    modules: ["pma", "appointments", "diagnostic"],
    canViewPmaConfidential: true,
    canViewFinancials: false,
    canCreateDevis: false,
    canUseClinicalScribe: true,
    canEditSchedule: false,
    canManageAppointments: true,
    canManageBeds: false,
    canPublishReports: false,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Suivi confidentiel cycles hormonaux PMA-26-XXX",
      "Vérification Double-Witness & inventaire Cryo-Bank",
      "Synthèse rapide des bilans hormonaux & embryologie",
    ],
    aiCapabilitiesAr: [
      "متابعة سرية للدورات الهرمونية PMA-26-XXX",
      "التحقق المزدوج وجرد خزانات التجميد Cryo-Bank",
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
      "Réception LBF Care 24/7, Check-in, génération Devis PDF, turnover Suites VIP et alertes inter-étages.",
    descriptionAr:
      "استقبال حجوزات LBF Care، تسجيل الوصول، إصدار عروض الأسعار Devis، تجهيز الغرف وتنبيهات الطوابق.",
    defaultModule: "appointments",
    modules: ["appointments", "analytics", "beds", "schedule"],
    canViewPmaConfidential: false,
    canViewFinancials: false,
    canCreateDevis: true,
    canUseClinicalScribe: false,
    canEditSchedule: false,
    canManageAppointments: true,
    canManageBeds: true,
    canPublishReports: false,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Recherche & confirmation instantanée des RDV",
      "Génération de Devis LBF PDF & WhatsApp",
      "Suivi turnover des chambres & Suites VIP",
      "Envoi d'alertes urgentes vers Blocs & Scanner",
    ],
    aiCapabilitiesAr: [
      "بحث وتأكيد فوري لطلبات المواعيد",
      "إصدار عروض أسعار رسمية Devis PDF وواتساب",
      "متابعة مؤقّت تجهيز الغرف والأجنحة VIP",
      "إرسال تنبيهات مستعجلة للعمليات والسكانير",
    ],
  },
  diagnostic: {
    role: "diagnostic",
    labelFr: "Plateau Diagnostic & Pharmacie",
    labelAr: "المخبر والأشعة والصيدلية",
    shortFr: "Labo • Radio",
    shortAr: "مخبر • أشعة",
    descriptionFr:
      "Publication des bilans & Scanners Siemens vers l'Espace Patient, alertes biologiques et pharmacie.",
    descriptionAr:
      "نشر تقارير المخبر والسكانير Siemens لفضاء المريض، تنبيهات النتائج الحرجة ومخزون الصيدلية.",
    defaultModule: "diagnostic",
    modules: ["diagnostic", "appointments"],
    canViewPmaConfidential: false,
    canViewFinancials: false,
    canCreateDevis: false,
    canUseClinicalScribe: false,
    canEditSchedule: false,
    canManageAppointments: false,
    canManageBeds: false,
    canPublishReports: true,
    canEditCms: false,
    canManageUsers: false,
    aiCapabilitiesFr: [
      "Validation & publication vers Espace Patient",
      "Alerte critique vers le médecin prescripteur",
      "Contrôle stock pharmacie & péremptions",
    ],
    aiCapabilitiesAr: [
      "اعتماد ونشر نتيجة تحليل نحو فضاء المريض",
      "تنبيه فوري للطبيب عند رصد نتيجة حرجة",
      "مراقبة مخزون الصيدلية وتواريخ الصلاحية",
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

export interface SoapClinicalNote {
  id: string;
  createdAt: string;
  authorName: string;
  motif: string;
  observations: string;
  plan: string;
  followUp: string;
}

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
  allergies?: string;
  preAnesthesiaCleared?: boolean;
  soapNotes?: SoapClinicalNote[];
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
  preparingSince?: string;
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

export interface PmaCryoLocation {
  tank: string;
  cane: string;
  straws: number;
  consentValidUntil: string;
}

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
  cycleDay: number;
  amh: string;
  estradiol: string;
  folliclesCount: number;
  witnessPrimary: string;
  witnessSecondary: string;
  witnessVerified: boolean;
  witnessVerifiedAt?: string;
  cryoLocation?: PmaCryoLocation;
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
  fileKey?: string;
  fileName?: string;
  fileSize?: number;
  fileMime?: string;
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

export interface InterFloorAlert {
  id: string;
  timestamp: string;
  fromFloor: string;
  toFloor: string;
  titleFr: string;
  titleAr: string;
  detailFr: string;
  detailAr: string;
  severity: "urgent" | "clinical" | "vip";
  acknowledged: boolean;
  acknowledgedBy?: string;
}

export interface QuoteLineItem {
  labelFr: string;
  labelAr: string;
  amountDzd: number;
}

export interface HospitalQuoteDevis {
  id: string;
  reference: string;
  patientName: string;
  patientPhone: string;
  poleFr: string;
  poleAr: string;
  items: QuoteLineItem[];
  totalDzd: number;
  status: "draft" | "sent" | "approved";
  createdBy: string;
  createdAt: string;
}

export interface ScheduleSlotOverride {
  hoursFr?: string;
  hoursAr?: string;
  active?: boolean;
  noteFr?: string;
  noteAr?: string;
}

export interface HeroCmsOverride {
  eyebrowFr?: string;
  eyebrowAr?: string;
  titleLine1Fr?: string;
  titleLine1Ar?: string;
  titleLine2Fr?: string;
  titleLine2Ar?: string;
  subtitleFr?: string;
  subtitleAr?: string;
  posterUrl?: string;
}

export interface ContactCmsOverride {
  phoneMobileDisplay?: string;
  phoneLandlineDisplay?: string;
  email?: string;
  addressFr?: string;
  addressAr?: string;
  instagramHandle?: string;
  mapsUrl?: string;
}

export interface PmaCmsOverride {
  titleFr?: string;
  titleAr?: string;
  descriptionFr?: string;
  descriptionAr?: string;
  mainImageUrl?: string;
  labImageUrl?: string;
}

export interface GalleryItemOverride {
  imageUrl?: string;
  titleFr?: string;
  titleAr?: string;
  hidden?: boolean;
}

export interface CustomGalleryPhoto {
  id: string;
  category: "architecture" | "imagerie" | "blocs" | "hebergement";
  titleFr: string;
  titleAr: string;
  captionFr: string;
  captionAr: string;
  tagFr: string;
  tagAr: string;
  imageUrl: string;
}

export interface DoctorContentOverride {
  nameFr?: string;
  nameAr?: string;
  roleFr?: string;
  roleAr?: string;
  bioFr?: string;
  bioAr?: string;
  imageUrl?: string;
  hidden?: boolean;
}

export interface CustomTestimonialItem {
  id: string;
  authorFr: string;
  authorAr: string;
  departmentFr: string;
  departmentAr: string;
  quoteFr: string;
  quoteAr: string;
  sourceMetaFr: string;
  sourceMetaAr: string;
}

export interface SiteCmsSettings {
  announcementEnabled: boolean;
  announcementFr: string;
  announcementAr: string;
  emergencyStatusFr: string;
  emergencyStatusAr: string;
  hematologyNoteFr: string;
  hematologyNoteAr: string;
  scheduleOverrides?: Record<string, ScheduleSlotOverride>;
  hero?: HeroCmsOverride;
  contact?: ContactCmsOverride;
  pmaSection?: PmaCmsOverride;
  galleryImageOverrides?: Record<string, GalleryItemOverride>;
  customGalleryPhotos?: CustomGalleryPhoto[];
  doctorOverrides?: Record<string, DoctorContentOverride>;
  customTestimonials?: CustomTestimonialItem[];
  hiddenTestimonialIds?: string[];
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

export interface SyncPulseState {
  v: number;
  appointmentsV: number;
  roomsV: number;
  pmaV: number;
  diagnosticV: number;
  alertsV: number;
  devisV: number;
  updatedAt: string;
  lastBackupAt?: string;
  lastBackupKey?: string;
}

export interface HospitalHealthMetrics {
  persistenceEngine: "turso" | "r2_vault" | "memory";
  tursoConnected: boolean;
  r2Connected: boolean;
  pusherEnabled: boolean;
  totalRows: number;
  estimatedDbKb: number;
  r2FilesCount: number;
  r2BytesUsed: number;
  r2QuotaBytes: number;
  tursoQuotaBytes: number;
  lastBackupAt?: string;
  lastBackupKey?: string;
  syncVersion: number;
}

export interface HospitalOperationalSnapshot {
  appointments: HospitalAppointment[];
  rooms: HospitalRoom[];
  orSchedule: OperatingBlockCase[];
  pmaCases: PmaConfidentialCase[];
  diagnosticReports: DiagnosticReportRecord[];
  pharmacyStock: PharmacyStockItem[];
  interFloorAlerts: InterFloorAlert[];
  quotesDevis: HospitalQuoteDevis[];
  staffAccounts: StaffAccount[];
  cmsSettings: SiteCmsSettings;
  auditLogs: SecurityAuditEntry[];
  updatedAt: string;
}
