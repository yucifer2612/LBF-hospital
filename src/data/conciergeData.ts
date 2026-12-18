import type { BilingualText } from "@/context/LanguageContext";
import type { SpecialtyId } from "./hospitalData";

export interface CarePathway {
  id: string;
  label: BilingualText;
  shortLabel: BilingualText;
  subtitle: BilingualText;
  specialtyId: SpecialtyId;
  recommendedDoctorId?: string;
  recommendedDoctorName: BilingualText;
  recommendedDoctorRole: BilingualText;
  recommendedDoctorImage: string;
  recommendedDoctorPos?: string;
  floor: BilingualText;
  prepSummary: BilingualText;
  nextStepNote: BilingualText;
  checklistId?: string;
}

export const CARE_PATHWAYS: CarePathway[] = [
  {
    id: "path-pma",
    label: { fr: "Projet parental & Fertilité (PMA)", ar: "مشروع إنجاب ومساعدة طبية (PMA)" },
    shortLabel: { fr: "PMA & Fertilité", ar: "PMA والخصوبة" },
    subtitle: {
      fr: "Bilan fertilité du couple, FIV, ICSI, vitrification",
      ar: "تقييم الخصوبة للزوجين، أطفال الأنابيب والحقن المجهري",
    },
    specialtyId: "pma",
    recommendedDoctorId: "dr-djaffar-lemdani",
    recommendedDoctorName: { fr: "Dr. Djaffar Lemdani & Dr. Awatef Chebila", ar: "د. جعفر لمداني و د. عواطف شبيلة" },
    recommendedDoctorRole: {
      fr: "Direction Médicale PMA • Laboratoire Dr. Saboundji Sabrina",
      ar: "الإشراف الطبي PMA • مخبر الأجنة د. صابونجي صبرينة",
    },
    recommendedDoctorImage: "/images/dr-lemdani-djaffar.jpg",
    recommendedDoctorPos: "30% center",
    floor: { fr: "Étage 2 — Unité PMA Confidentielle", ar: "الطابق 2 — وحدة PMA السرية" },
    prepSummary: {
      fr: "Apportez vos bilans hormonaux, échographies ou spermogrammes antérieurs si vous en disposez. Premier entretien en couple recommandé.",
      ar: "يُفضّل إحضار التحاليل الهرمونية السابقة أو تقارير الفحوصات إن وُجدت، وحضور الزوجين معاً في الاستشارة الأولى.",
    },
    nextStepNote: {
      fr: "Consultations du Dimanche au Jeudi (08h30 – 16h30)",
      ar: "الاستشارات من الأحد إلى الخميس (08:30 – 16:30)",
    },
    checklistId: "prep-pma",
  },
  {
    id: "path-maternity",
    label: { fr: "Grossesse, Écho 3D/4D & Accouchement sans douleur", ar: "متابعة حمل، إيكوغرافي 3D/4D وولادة بدون ألم" },
    shortLabel: { fr: "Maternité 3D", ar: "الحمل والولادة" },
    subtitle: {
      fr: "Suivi obstétrical, péridurale, suites maternité VIP",
      ar: "متابعة الحمل، إبرة الظهر للولادة بدون ألم وأجنحة الولادة VIP",
    },
    specialtyId: "gynecologie",
    recommendedDoctorId: "dr-hamidaoui-souheila",
    recommendedDoctorName: { fr: "Dr. Hamidaoui Souheila", ar: "د. حميداوي سهيلة" },
    recommendedDoctorRole: {
      fr: "Spécialiste Gynécologie-Obstétrique • Équipe Anesthésie Dr. Chellali & Dr. Khamis",
      ar: "أخصائية طب النساء والتوليد • مع فريق التخدير د. شلالي و د. خميس",
    },
    recommendedDoctorImage: "/images/dr-hamidaoui-souheila.jpg",
    recommendedDoctorPos: "center 18%",
    floor: { fr: "Étage 1 (Maternité) & Suites VIP", ar: "الطابق 1 (الولادة) وأجنحة VIP" },
    prepSummary: {
      fr: "Pensez à votre carnet de grossesse, groupe sanguin et bilans récents. Possibilité d'organiser votre consultation pré-anesthésie péridurale sur place.",
      ar: "أحضري دفتر متابعة الحمل وفصيلة الدم وآخر التحاليل، مع إمكانية برمجة استشارة التخدير للولادة بدون ألم في نفس العيادة.",
    },
    nextStepNote: {
      fr: "Consultations quotidiennes & Garde Maternité 24/24h",
      ar: "استشارات يومية ومداومة ولادة 24/24 سا",
    },
    checklistId: "prep-maternity",
  },
  {
    id: "path-gastro",
    label: { fr: "Troubles digestifs, Fibroscopie, Coloscopie & CPRE", ar: "آلام هضمية، تنظير المعدة والقولون أو CPRE" },
    shortLabel: { fr: "Gastro & Endo", ar: "الهضم والتنظير" },
    subtitle: {
      fr: "Endoscopie Fujifilm sous anesthésie générale, proctologie",
      ar: "تنظير هضمي بجهاز Fujifilm تحت التخدير العام",
    },
    specialtyId: "gastrologie",
    recommendedDoctorId: "dr-belghanem-farid",
    recommendedDoctorName: { fr: "Dr. Belghanem Farid", ar: "د. بلغانم فريد" },
    recommendedDoctorRole: {
      fr: "Spécialiste Gastro-Entérologie & Endoscopie Interventionnelle",
      ar: "أخصائي أمراض الجهاز الهضمي والتنظير التداخلي",
    },
    recommendedDoctorImage: "/images/dr-belghanem-farid.jpg",
    recommendedDoctorPos: "center 15%",
    floor: { fr: "Rez-de-chaussée (0) — Unité Endoscopie", ar: "الطابق الأرضي (0) — وحدة التنظير" },
    prepSummary: {
      fr: "Jeûne strict de 6 à 8h requis pour toute fibroscopie. Pour une coloscopie sous AG, une préparation colique dédiée vous est remise en consultation.",
      ar: "يشترط الصيام التام لمدة 6 إلى 8 ساعات لتنظير المعدة، وتُسلم وصفة تحضير مخصصة قبل تنظير القولون تحت التخدير العام.",
    },
    nextStepNote: {
      fr: "Dimanche, Mardi & Jeudi (08h30 – 15h30)",
      ar: "الأحد، الثلاثاء والخميس (08:30 – 15:30)",
    },
    checklistId: "prep-endoscopie",
  },
  {
    id: "path-surgery",
    label: { fr: "Chirurgie cœlioscopique, Laser, Hernie & Endométriose", ar: "جراحة بالمنظار، الليزر، الفتق أو بطانة الرحم" },
    shortLabel: { fr: "Chirurgie", ar: "الجراحة" },
    subtitle: {
      fr: "Chirurgie viscérale, gynécologique, infantile et mini-invasive",
      ar: "الجراحة العامة، الجراحة النسائية، جراحة الأطفال والتدخل المحدود",
    },
    specialtyId: "chirurgie",
    recommendedDoctorId: "dr-bouasria-islam",
    recommendedDoctorName: { fr: "Dr. Bouasria Mohamed Islam", ar: "د. بوعسرية محمد إسلام" },
    recommendedDoctorRole: {
      fr: "Spécialiste en Chirurgie Générale & Mini-Invasive",
      ar: "أخصائي في الجراحة العامة وجراحة المنظار والليزر",
    },
    recommendedDoctorImage: "/images/dr-bouasria-islam.jpg",
    recommendedDoctorPos: "center 15%",
    floor: { fr: "RDC (Consultations) & Étage 1 (Blocs ALVO)", ar: "الطابق الأرضي (الفحص) والطابق 1 (العمليات)" },
    prepSummary: {
      fr: "Apportez vos comptes-rendus d'imagerie (échographie ou scanner). Bilan pré-opératoire et consultation d'anesthésie réalisables sur place le même jour.",
      ar: "يرجى إحضار تقارير الأشعة أو السكانير، ويمكن إنجاز التحاليل المخبرية واستشارة التخدير في نفس اليوم بالعيادة.",
    },
    nextStepNote: {
      fr: "Dimanche au Jeudi • Urgences chirurgicales 24/7",
      ar: "من الأحد إلى الخميس • الاستعجالات الجراحية 24/24",
    },
    checklistId: "prep-anesthesie",
  },
  {
    id: "path-imaging",
    label: { fr: "Scanner Siemens, Mammographie, Radio & Laboratoire", ar: "سكانير Siemens، ماموغراف، أشعة وتحاليل مخبرية" },
    shortLabel: { fr: "Scanner & Labo", ar: "السكانير والمخبر" },
    subtitle: {
      fr: "Examens rapides 7j/7 et résultats en ligne sécurisés",
      ar: "فحوصات دقيقة 7 أيام/7 مع نتائج رقمية آمنة",
    },
    specialtyId: "radiologie",
    recommendedDoctorName: { fr: "Plateau Technique Niveau -1", ar: "قطب الأشعة والمخبر — الطابق (-1)" },
    recommendedDoctorRole: {
      fr: "Siemens SOMATOM go. • MULTIX Impact E • Biologie Clinique",
      ar: "سكانير Siemens SOMATOM go. • ماموغراف • مخبر البيولوجيا",
    },
    recommendedDoctorImage: "/images/scanner-radiologie.jpg",
    recommendedDoctorPos: "center 55%",
    floor: { fr: "Niveau -1 — Imagerie & Biologie", ar: "الطابق (-1) — الأشعة والمخبر" },
    prepSummary: {
      fr: "Ordonnance médicale + créatininémie récente si scanner avec injection. Prélèvements biologiques à jeun dès 07h30 tous les jours.",
      ar: "الوصفة الطبية + تحليل الكرياتينين في حال السكانير بالحقن. أخذ عينات التحاليل صائماً ابتداءً من 07:30 يومياً.",
    },
    nextStepNote: {
      fr: "Ouvert 7j/7 • Urgences Scanner & Labo 24/24h",
      ar: "مفتوح 7 أيام/7 • استعجالات السكانير والمخبر 24/24",
    },
    checklistId: "prep-scanner",
  },
  {
    id: "path-pediatrics",
    label: { fr: "Nouveau-né, Suivi Pédiatrique & Urgences Enfants", ar: "حديثي الولادة، طب الأطفال واستعجالات الأطفال" },
    shortLabel: { fr: "Pédiatrie", ar: "طب الأطفال" },
    subtitle: {
      fr: "Croissance, néonatologie, consultations et garde 24/7",
      ar: "متابعة النمو، رعاية المواليد والمداومة الاستعجالية",
    },
    specialtyId: "pediatrie",
    recommendedDoctorId: "dr-sebak-ahlem",
    recommendedDoctorName: { fr: "Dr. Sebak Ahlem", ar: "د. سباك أحلام" },
    recommendedDoctorRole: {
      fr: "Spécialiste en Pédiatrie & Néonatologie",
      ar: "طبيبة أخصائية في طب الأطفال وحديثي الولادة",
    },
    recommendedDoctorImage: "/images/dr-sebak-ahlem.jpg",
    recommendedDoctorPos: "center 15%",
    floor: { fr: "RDC (0) & Unité Néonatologie", ar: "الطابق الأرضي (0) ووحدة حديثي الولادة" },
    prepSummary: {
      fr: "Munissez-vous du carnet de santé / vaccination de l'enfant et de la liste des traitements en cours.",
      ar: "يرجى إحضار الدفتر الصحي وجدول التلقيحات وقائمة الأدوية التي يتناولها الطفل حالياً.",
    },
    nextStepNote: {
      fr: "7j/7 • Urgences néonatales & pédiatriques 24/24h",
      ar: "7 أيام/7 • استعجالات حديثي الولادة والأطفال 24/24",
    },
  },
];

export interface PrepChecklist {
  id: string;
  title: BilingualText;
  tag: BilingualText;
  durationHint: BilingualText;
  items: BilingualText[];
  tip: BilingualText;
}

export const PREP_CHECKLISTS: PrepChecklist[] = [
  {
    id: "prep-scanner",
    title: { fr: "Scanner Siemens (TDM)", ar: "التحضير للسكانير (Scanner)" },
    tag: { fr: "Niveau -1 • Imagerie", ar: "الطابق -1 • الأشعة" },
    durationHint: { fr: "Examen : 10 à 20 min", ar: "مدة الفحص: 10 إلى 20 دقيقة" },
    items: [
      {
        fr: "Apporter l'ordonnance médicale détaillée et vos anciens clichés / comptes-rendus",
        ar: "إحضار الوصفة الطبية المفصّلة وصور الأشعة أو التقارير السابقة",
      },
      {
        fr: "Si injection de produit de contraste : bilan de créatinine récent (< 3 mois)",
        ar: "في حال السكانير بالحقن: إحضار تحليل الكرياتينين حديث (أقل من 3 أشهر)",
      },
      {
        fr: "Jeûne léger de 4 heures en cas d'injection (hydratation à l'eau autorisée)",
        ar: "صيام خفيف لمدة 4 ساعات في حالة الحقن (يُسمح بشرب الماء)",
      },
      {
        fr: "Signaler toute allergie connue, asthme, traitement antidiabétique ou grossesse",
        ar: "إبلاغ الطاقم عن أي حساسية، ربو، أدوية السكري أو احتمال وجود حمل",
      },
    ],
    tip: {
      fr: "Notre laboratoire au Niveau -1 peut réaliser votre dosage de créatinine rapidement sur place si besoin.",
      ar: "يمكن لمخبر البيولوجيا في نفس الطابق (-1) إنجاز تحليل الكرياتينين بسرعة في عين المكان عند الحاجة.",
    },
  },
  {
    id: "prep-endoscopie",
    title: { fr: "Fibroscopie / Coloscopie", ar: "التحضير للتنظير الهضمي" },
    tag: { fr: "RDC (0) • Dr. Belghanem", ar: "الطابق 0 • د. بلغانم" },
    durationHint: { fr: "Sous sédation / AG possible", ar: "تحت تخدير مريح عند الحاجة" },
    items: [
      {
        fr: "Être strictement à jeun (ni alimentation, ni boisson, ni tabac) depuis au moins 6 à 8 heures",
        ar: "الصيام التام (بدون أكل أو شرب أو تدخين) لمدة 6 إلى 8 ساعات على الأقل قبل الفحص",
      },
      {
        fr: "Pour une coloscopie : suivre rigoureusement le régime sans résidus et la préparation prescrite",
        ar: "لتنظير القولون: الالتزام الدقيق بالحمية الغذائية ومحلول التحضير الموصوف مسبقاً",
      },
      {
        fr: "Venir accompagné d'un proche si l'examen est réalisé sous anesthésie générale (ne pas conduire)",
        ar: "الحضور مع مرافق في حال إجراء التنظير تحت التخدير العام (يُمنع القيادة بعد الفحص)",
      },
      {
        fr: "Apporter la liste de vos médicaments (anticoagulants, antiagrégants) et vos analyses",
        ar: "إحضار قائمة الأدوية المستعملة (خاصة مميعات الدم) والتحاليل المخبرية",
      },
    ],
    tip: {
      fr: "Les examens sont réalisés dans notre unité dédiée Fujifilm avec accompagnement anesthésique sécurisé.",
      ar: "تُجرى الفحوصات في وحدة التنظير الحديثة Fujifilm بإشراف ومرافقة طبية وتخديرية آمنة.",
    },
  },
  {
    id: "prep-pma",
    title: { fr: "1ère Consultation PMA", ar: "ملف أول استشارة PMA" },
    tag: { fr: "Étage 2 • Centre PMA", ar: "الطابق 2 • مركز PMA" },
    durationHint: { fr: "Entretien confidentiel", ar: "لقاء سري ومخصّص" },
    items: [
      {
        fr: "Présence souhaitée des deux conjoints pour un bilan complet dès le premier rendez-vous",
        ar: "يُفضّل حضور الزوجين معاً لإجراء تقييم شامل ودقيق منذ اللقاء الأول",
      },
      {
        fr: "Dossier médical antérieur : bilans hormonaux (AMH, FSH, LH, TSH), échographies pelviennes",
        ar: "إحضار التحاليل الهرمونية السابقة (AMH, FSH, LH, TSH) وتقارير الإيكوغرافي",
      },
      {
        fr: "Spermogramme récent ou comptes-rendus de protocoles antérieurs (IIU / FIV / ICSI)",
        ar: "تحليل السائل المنوي السابق أو تقارير أي محاولات سابقة إن وُجدت",
      },
      {
        fr: "Pièces d'identité et livret de famille",
        ar: "بطاقات الهوية والدفتر العائلي",
      },
    ],
    tip: {
      fr: "L'ensemble des bilans complémentaires peut être réalisé directement au Laboratoire du Niveau -1.",
      ar: "يمكن إنجاز كافة التحاليل التكميلية مباشرة في مخبر التحاليل بالطابق (-1) دون التنقل خارج العيادة.",
    },
  },
  {
    id: "prep-maternity",
    title: { fr: "Séjour Maternité VIP", ar: "حقيبة الولادة VIP" },
    tag: { fr: "Étage 1 & Suites VIP", ar: "الطابق 1 وأجنحة VIP" },
    durationHint: { fr: "Accueil 24/24h", ar: "استقبال 24/24 سا" },
    items: [
      {
        fr: "Dossier complet de grossesse : carte de groupe sanguin, dernières échographies et sérologies",
        ar: "ملف الحمل الكامل: بطاقة فصيلة الدم، آخر صور الإيكوغرافي والتحاليل",
      },
      {
        fr: "Compte-rendu de la consultation pré-anesthésie (indispensable pour la péridurale sans douleur)",
        ar: "تقرير استشارة ما قبل التخدير (ضروري لخيار الولادة بدون ألم)",
      },
      {
        fr: "Trousseau maman & premier trousseau bébé (pyjamas en coton, bonnets, bodies, couverture)",
        ar: "مستلزمات الأم وأول ملابس للمولود (ملابس قطنية، قبعة، غطاء ناعم)",
      },
      {
        fr: "Pièce d'identité et livret de famille pour les formalités administratives",
        ar: "بطاقة الهوية والدفتر العائلي لإتمام الإجراءات الإدارية بسهولة",
      },
    ],
    tip: {
      fr: "Nos suites maternité VIP disposent d'un berceau néonatal, lit Hillrom, TV, fauteuil accompagnant et salle de bain en travertin.",
      ar: "أجنحة الولادة VIP مجهزة بمهد مولود، سرير Hillrom، تلفاز، مقعد للمرافق وحمام رخامي خاص.",
    },
  },
  {
    id: "prep-anesthesie",
    title: { fr: "Pré-Anesthésie & Chirurgie", ar: "ما قبل التخدير والجراحة" },
    tag: { fr: "Dr. Chellali & Dr. Khamis", ar: "د. شلالي و د. خميس" },
    durationHint: { fr: "48h à 15j avant l'acte", ar: "قبل العملية بـ 48 سا إلى 15 يوماً" },
    items: [
      {
        fr: "Bilan pré-opératoire complet (NFS, hémostase TP/TCK, glycémie, ionogramme, groupe sanguin)",
        ar: "التحاليل المخبرية قبل الجراحة (الدم، التخثر، السكر، وظائف الكلى، فصيلة الدم)",
      },
      {
        fr: "Électrocardiogramme (ECG) ou avis cardiologique si prescrit",
        ar: "تخطيط القلب (ECG) أو استشارة قلبية إذا طلبها الطبيب",
      },
      {
        fr: "Liste exacte de tous les traitements quotidiens et antécédents chirurgicaux ou allergiques",
        ar: "قائمة دقيقة بجميع الأدوية اليومية والسوابق الجراحية أو التحسسية",
      },
      {
        fr: "Respect strict du jeûne pré-opératoire le jour de l'intervention",
        ar: "الالتزام التام بساعات الصيام المحددة يوم العملية الجراحية",
      },
    ],
    tip: {
      fr: "Notre équipe pratique le TAP Block échoguidé et l'analgésie multimodale pour un réveil serein et confortable.",
      ar: "يعتمد فريقنا تقنية TAP Block والتسكين الحديث لضمان إفاقة مريحة وألم أقل بعد العملية.",
    },
  },
];

export interface CheckupPackage {
  id: string;
  badge: BilingualText;
  title: BilingualText;
  subtitle: BilingualText;
  specialtyId: SpecialtyId;
  recommendedDoctorId?: string;
  includes: BilingualText[];
  idealFor: BilingualText;
}

export const CHECKUP_PACKAGES: CheckupPackage[] = [
  {
    id: "pkg-fertility",
    badge: { fr: "Centre PMA • Étage 2", ar: "مركز PMA • الطابق 2" },
    title: { fr: "Bilan Fertilité Couple", ar: "باقة تقييم خصوبة الزوجين" },
    subtitle: {
      fr: "Une évaluation complète, coordonnée et strictement confidentielle pour bâtir votre protocole.",
      ar: "تقييم طبي ومخبري شامل ومنسّق بسرية تامة لوضع خطة علاجية واضحة.",
    },
    specialtyId: "pma",
    recommendedDoctorId: "dr-djaffar-lemdani",
    includes: [
      { fr: "Consultation spécialisée PMA en couple", ar: "استشارة طبية متخصصة للزوجين في مركز PMA" },
      { fr: "Échographie pelvienne de réserve ovarienne", ar: "فحص بالموجات فوق الصوتية لمخزون المبيض" },
      { fr: "Bilan hormonal complet au Laboratoire -1", ar: "التحاليل الهرمونية الشاملة في مخبر الطابق -1" },
      { fr: "Orientation embryologique personnalisée", ar: "توجيه مخبري مخصّص من فريق علم الأجنة" },
    ],
    idealFor: { fr: "Couples en projet parental", ar: "الأزواج الراغبون في تقييم دقيق للخصوبة" },
  },
  {
    id: "pkg-woman",
    badge: { fr: "Pôle Femme & Imagerie", ar: "قطب المرأة والأشعة" },
    title: { fr: "Bilan Santé Femme & Dépistage", ar: "باقة صحة المرأة والكشف المبكر" },
    subtitle: {
      fr: "Prévention gynécologique et sénologique réunie en un seul rendez-vous apaisant.",
      ar: "فحص نسائي ووقائي للثدي في زيارة واحدة هادئة ومنظمة.",
    },
    specialtyId: "gynecologie",
    recommendedDoctorId: "dr-hamidaoui-souheila",
    includes: [
      { fr: "Consultation gynécologique complète", ar: "استشارة شاملة لطب النساء" },
      { fr: "Échographie pelvienne 3D/4D Doppler", ar: "إيكوغرافي الحوض ثلاثي/رباعي الأبعاد" },
      { fr: "Mammographie numérique Siemens (Niveau -1)", ar: "فحص الماموغراف الرقمي Siemens (الطابق -1)" },
      { fr: "Bilan biologique & thyroïdien de prévention", ar: "تحاليل بيولوجية ووقائية للدم والغدة الدرقية" },
    ],
    idealFor: { fr: "Suivi annuel & prévention dès 35–40 ans", ar: "المتابعة السنوية والوقاية المبكرة" },
  },
  {
    id: "pkg-digestive",
    badge: { fr: "Endoscopie Fujifilm • RDC", ar: "وحدة التنظير Fujifilm" },
    title: { fr: "Bilan Digestif & Endoscopique", ar: "باقة الفحص الهضمي والتنظير" },
    subtitle: {
      fr: "Diagnostic expert des douleurs gastriques, biliaires ou coliques avec confort maximal.",
      ar: "تشخيص متخصص لمشاكل المعدة والقولون والمرارة بأقصى درجات الراحة.",
    },
    specialtyId: "gastrologie",
    recommendedDoctorId: "dr-belghanem-farid",
    includes: [
      { fr: "Consultation Gastro-Entérologie (Dr. Belghanem)", ar: "استشارة طب الجهاز الهضمي (د. بلغانم فريد)" },
      { fr: "Bilan biologique hépatique et inflammatoire", ar: "تحاليل وظائف الكبد والالتهاب بالمخبر" },
      { fr: "Échographie abdominale ou Scanner Siemens si indiqué", ar: "إيكوغرافي البطن أو سكانير Siemens عند الحاجة" },
      { fr: "Planification Fibroscopie / Coloscopie sous AG", ar: "برمجة تنظير المعدة أو القولون تحت التخدير" },
    ],
    idealFor: { fr: "Reflux, troubles digestifs & dépistage", ar: "الآلام الهضمية، الارتجاع والكشف الوقائي" },
  },
  {
    id: "pkg-preop",
    badge: { fr: "Parcours Express 1 Jour", ar: "مسار سريع في يوم واحد" },
    title: { fr: "Parcours Pré-Opératoire Intégré", ar: "باقة التحضير الجراحي في يوم واحد" },
    subtitle: {
      fr: "Regroupez tous vos examens avant chirurgie sur un seul site, sans déplacements multiples.",
      ar: "أنجز جميع فحوصات ما قبل العملية في مكان واحد دون تنقلات متعبة.",
    },
    specialtyId: "anesthesie",
    recommendedDoctorId: "dr-chellali",
    includes: [
      { fr: "Bilan biologique pré-opératoire complet (-1)", ar: "تحاليل الدم والتخثر الكاملة في المخبر (-1)" },
      { fr: "Imagerie thoracique numérique Siemens MULTIX", ar: "الأشعة الرقمية للصدر Siemens MULTIX" },
      { fr: "Consultation Pré-Anesthésie (Dr. Chellali / Dr. Khamis)", ar: "استشارة التخدير (د. شلالي / د. خميس)" },
      { fr: "Réservation anticipée de votre chambre ou suite VIP", ar: "حجز مسبق لغرفة الاستشفاء أو الجناح VIP" },
    ],
    idealFor: { fr: "Chirurgie programmée & césarienne", ar: "العمليات المبرمجة والولادة القيصرية" },
  },
];

export interface HospitalityTier {
  id: string;
  name: BilingualText;
  floor: BilingualText;
  image: string;
  objectPosition?: string;
  highlight?: boolean;
  description: BilingualText;
  amenities: BilingualText[];
}

export const HOSPITALITY_TIERS: HospitalityTier[] = [
  {
    id: "tier-indiv",
    name: { fr: "Chambre Individuelle", ar: "غرفة استشفاء فردية" },
    floor: { fr: "Étages 2 & 3 • 201–312", ar: "الطابقان 2 و 3 • غرف 201–312" },
    image: "/images/chambre-individuelle.jpg",
    objectPosition: "center 52%",
    description: {
      fr: "Intimité, calme et lumière naturelle pour une récupération post-opératoire sereine.",
      ar: "خصوصية وهدوء وإضاءة طبيعية لنقاهة مريحة بعد العلاج أو الجراحة.",
    },
    amenities: [
      { fr: "Lit médicalisé électrique Hillrom", ar: "سرير طبي كهربائي Hillrom" },
      { fr: "Fauteuil confort pour accompagnant", ar: "مقعد مريح للمرافق" },
      { fr: "Fluides médicaux & appel infirmier 24/7", ar: "نداء تمريضي ومراقبة على مدار الساعة" },
      { fr: "Salle d'eau privative & climatisation", ar: "حمام خاص وتكييف مركزي هادئ" },
    ],
  },
  {
    id: "tier-vip",
    name: { fr: "Suite Privée VIP", ar: "جناح خاص VIP" },
    floor: { fr: "Étages 3 & 4 • Finitions Hôtelières", ar: "الطابقان 3 و 4 • تجهيزات فندقية" },
    image: "/images/suite-salle-bain.jpg",
    objectPosition: "center",
    highlight: true,
    description: {
      fr: "Le confort d'une suite hôtelière 5 étoiles allié à la surveillance hospitalière continue.",
      ar: "راحة الأجنحة الفندقية الراقية مع رعاية طبية وتمريضية متواصلة.",
    },
    amenities: [
      { fr: "Grand espace privé, boiseries noyer & TV écran plat", ar: "مساحة واسعة، لمسات خشب الجوز وشاشة تلفاز" },
      { fr: "Salle de bain en travertin avec miroir LBF rétro-éclairé", ar: "حمام فاخر من حجر الترافرتين بمرآة LBF مضاءة" },
      { fr: "Banquette salon et espace repos famille", ar: "مقعد استراحة ومساحة استقبال عائلية" },
      { fr: "Linge brodé LBF & restauration adaptée", ar: "بياضات مطرزة بشعار LBF وتغذية استشفائية مخصّصة" },
    ],
  },
  {
    id: "tier-maternity",
    name: { fr: "Suite Maternité & Bébé", ar: "جناح الولادة والطفل VIP" },
    floor: { fr: "Proximité Bloc & Néonatologie", ar: "بجوار قسم الولادة وحديثي الولادة" },
    image: "/images/suite-vip-wide.jpg",
    objectPosition: "center",
    description: {
      fr: "Un cocon lumineux conçu pour accueillir vos premiers instants avec votre nouveau-né.",
      ar: "فضاء دافئ ومضيء صُمم لاستقبال أجمل لحظاتكم الأولى مع المولود الجديد.",
    },
    amenities: [
      { fr: "Lit Hillrom maman + berceau néonatal dédié", ar: "سرير Hillrom للأم + مهد مخصّص للمولود" },
      { fr: "Passages quotidiens pédiatre (Dr. Sebak) & gynécologue", ar: "متابعة يومية من طبيبة الأطفال وطبيب التوليد" },
      { fr: "Espace accompagnant, TV & dressing privé", ar: "مساحة مريحة للمرافق، تلفاز وخزانة خاصة" },
      { fr: "Accompagnement allaitement & soins du nouveau-né", ar: "مرافقة الرضاعة الطبيعية والعناية بالمولود" },
    ],
  },
];

export type FaqCategoryId = "urgences" | "pma" | "maternite" | "diagnostic";

export interface FaqItem {
  id: string;
  category: FaqCategoryId;
  question: BilingualText;
  answer: BilingualText;
}

export const FAQ_CATEGORIES: { id: FaqCategoryId; label: BilingualText }[] = [
  { id: "urgences", label: { fr: "Urgences & Accès", ar: "الاستعجالات والوصول" } },
  { id: "pma", label: { fr: "Centre PMA", ar: "مركز PMA" } },
  { id: "maternite", label: { fr: "Maternité & Anesthésie", ar: "الولادة والتخدير" } },
  { id: "diagnostic", label: { fr: "Scanner, Labo & Endoscopie", ar: "السكانير، المخبر والتنظير" } },
];

export const MEDICAL_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "urgences",
    question: {
      fr: "Les urgences sont-elles ouvertes la nuit, le vendredi et les jours fériés ?",
      ar: "هل قسم الاستعجالات مفتوح ليلاً وأيام الجمعة والعطل الرسمية؟",
    },
    answer: {
      fr: "Oui. Le service d'Urgences Médico-Chirurgicales au rez-de-chaussée (Niveau 0) est ouvert 24h/24 et 7j/7 sans rendez-vous, avec accès immédiat au Scanner Siemens, au Laboratoire d'analyses et au bloc opératoire. Ligne directe : 0550 87 42 42 / 020 87 42 42.",
      ar: "نعم، قسم الاستعجالات الطبية والجراحية في الطابق الأرضي (0) مفتوح 24 ساعة / 24 و7 أيام / 7 دون موعد مسبق، مع ولوج فوري لجهاز السكانير ومخبر التحاليل وقاعة العمليات. الأرقام المباشرة: 0550 87 42 42 / 020 87 42 42.",
    },
  },
  {
    id: "faq-2",
    category: "urgences",
    question: {
      fr: "Où se situe exactement LBF Private Hospital à Tipaza ?",
      ar: "أين يقع المستشفى الخاص LBF بالضبط في تيبازة؟",
    },
    answer: {
      fr: "LBF Private Hospital est situé à l'Ilot n° 264, Lot n° 10, Tipaza 42000, avec parking et accès dépose-minute direct devant l'entrée principale. Vous pouvez lancer l'itinéraire GPS directement depuis la section Localisation du site.",
      ar: "يقع المستشفى في الجزيرة رقم 264، القطعة رقم 10، تيبازة 42000، مع موقف سيارات ومدخل مباشر أمام الواجهة الرئيسية. يمكنكم تشغيل التوجيه عبر GPS مباشرة من قسم الخريطة أسفل الموقع.",
    },
  },
  {
    id: "faq-3",
    category: "pma",
    question: {
      fr: "Comment se déroule la première consultation au Centre PMA ?",
      ar: "كيف تجري أول استشارة في مركز المساعدة الطبية على الإنجاب (PMA)؟",
    },
    answer: {
      fr: "Situé au 2e étage dans un espace discret, le Centre PMA (dirigé par le Dr. Djaffar Lemdani avec le Dr. Awatef Chebila et le laboratoire d'embryologie du Dr. Saboundji Sabrina) débute par un entretien confidentiel en couple, l'étude de vos examens antérieurs et la définition d'un protocole personnalisé (IIU, FIV ou ICSI).",
      ar: "يقع مركز PMA في الطابق الثاني ضمن فضاء هادئ وسري تحت إشراف د. جعفر لمداني ود. عواطف شبيلة ومخبر الأجنة برئاسة د. صابونجي صبرينة. تبدأ الزيارة بلقاء سري للزوجين ودراسة الملف الطبي ثم وضع بروتوكول علاجي مخصّص (IIU أو FIV أو ICSI).",
    },
  },
  {
    id: "faq-4",
    category: "pma",
    question: {
      fr: "Les couples venant d'autres wilayas ou de l'étranger peuvent-ils organiser leur suivi à distance ?",
      ar: "هل يمكن للأزواج القادمين من ولايات أخرى أو من الخارج تنظيم مواعيدهم مسبقاً؟",
    },
    answer: {
      fr: "Tout à fait. Notre accueil coordonne vos consultations, bilans biologiques et échographies afin de réduire vos déplacements, avec prise de contact préalable par téléphone ou WhatsApp au 0550 87 42 42.",
      ar: "نعم بالتأكيد، يقوم فريق الاستقبال بتنسيق مواعيد الاستشارة والتحاليل والأشعة لتقليص عدد التنقلات، مع إمكانية التواصل المسبق عبر الهاتف أو واتساب على الرقم 0550 87 42 42.",
    },
  },
  {
    id: "faq-5",
    category: "maternite",
    question: {
      fr: "L'accouchement sans douleur (péridurale) est-il disponible à la maternité LBF ?",
      ar: "هل تتوفر الولادة بدون ألم (إبرة الظهر) في قسم الولادة بعيادة LBF؟",
    },
    answer: {
      fr: "Oui. Nos médecins anesthésistes-réanimateurs (Dr. Chellali Mohamed Reda et Dr. Khamis Abdelhakim) assurent l'analgésie péridurale pour un accouchement sans douleur, ainsi que le TAP Block post-césarienne pour un confort optimal dès les premières heures avec votre bébé.",
      ar: "نعم، يؤمّن أطباء التخدير والإنعاش (د. شلالي محمد رضا ود. خميس عبد الحكيم) الولادة بدون ألم (إبرة الظهر) وكذلك تقنية TAP Block لتسكين الألم بعد الولادة القيصرية لضمان أقصى راحة للأم.",
    },
  },
  {
    id: "faq-6",
    category: "maternite",
    question: {
      fr: "Un pédiatre est-il présent dès la naissance du bébé ?",
      ar: "هل يتواجد طبيب أطفال وحديثي الولادة منذ لحظة الولادة؟",
    },
    answer: {
      fr: "Oui, le pôle Pédiatrie & Néonatologie (Dr. Sebak Ahlem et l'équipe de garde) assure la prise en charge immédiate des nouveau-nés dès la salle de naissance ainsi que les urgences pédiatriques et néonatales 24h/24.",
      ar: "نعم، يتولى قطب طب الأطفال وحديثي الولادة (د. سباك أحلام وطاقم المداومة) فحص ورعاية المولود فور الولادة مع توفر استعجالات حديثي الولادة والأطفال 24/24 سا.",
    },
  },
  {
    id: "faq-7",
    category: "diagnostic",
    question: {
      fr: "Quand ont lieu les consultations d'Hématologie ?",
      ar: "متى تُجرى استشارات طب أمراض الدم (Hématologie)؟",
    },
    answer: {
      fr: "La consultation d'Hématologie est assurée tous les jeudis à partir de 08h00 au rez-de-chaussée, en liaison directe avec notre laboratoire d'analyses médicales situé au Niveau -1.",
      ar: "تُجرى استشارات طب أمراض الدم كل يوم خميس ابتداءً من الساعة 08:00 صباحاً في الطابق الأرضي، بالتنسيق المباشر مع مخبر التحاليل الطبية في الطابق (-1).",
    },
  },
  {
    id: "faq-8",
    category: "diagnostic",
    question: {
      fr: "Peut-on faire une fibroscopie ou une coloscopie sous anesthésie générale ?",
      ar: "هل يمكن إجراء تنظير المعدة أو القولون تحت التخدير العام؟",
    },
    answer: {
      fr: "Oui. Le Dr. Belghanem Farid réalise la fibroscopie, la coloscopie et la CPRE dans notre unité d'endoscopie Fujifilm au RDC, avec possibilité de sédation ou d'anesthésie générale encadrée par notre équipe d'anesthésie.",
      ar: "نعم، يُجري الدكتور بلغانم فريد تنظير المعدة والقولون وتنظير القنوات الصفراوية (CPRE) في وحدة Fujifilm بالطابق الأرضي، مع إمكانية التخدير العام المريح بإشراف فريق التخدير.",
    },
  },
];
