import type { BilingualText } from "@/context/LanguageContext";

export const HOSPITAL_INFO = {
  brandShort: "LBF Private Hospital",
  brandFull: {
    fr: "LBF Private Hospital — Le Beau Fraisier",
    ar: "المؤسسة الاستشفائية الخاصة LBF — لو بو فريزيي",
  },
  brandSubtitle: {
    fr: "Clinique Médico-Chirurgicale",
    ar: "عيادة طبية وجراحية خاصة",
  },
  addressStreet: {
    fr: "Ilot n° 264, Lot n° 10 — Tipaza 42000",
    ar: "الجزيرة رقم 264، القطعة رقم 10 — تيبازة 42000",
  },
  location: {
    fr: "Ilot n° 264, Lot n° 10, Tipaza 42000, Algérie",
    ar: "الجزيرة رقم 264، القطعة رقم 10، تيبازة 42000، الجزائر",
  },
  locationShort: {
    fr: "Tipaza 42000, Algérie",
    ar: "تيبازة 42000، الجزائر",
  },
  mapsUrl: "https://maps.app.goo.gl/3BV1e4T5LHGiBTEu8?g_st=ac",
  mapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=LBF+Private+Hospital,+Ilot+264,+Lot+10,+Tipaza+42000",
  mapsPlaceQuery: "LBF+Private+Hospital,+Ilot+264,+Lot+10,+Tipaza+42000",
  phoneMobileDisplay: "0550 87 42 42",
  phoneMobileHref: "tel:+213550874242",
  whatsappNumber: "213550874242",
  phoneLandlineDisplay: "020 87 42 42",
  phoneLandlineHref: "tel:+21320874242",
  email: "contact@lebeaufraisier.dz",
  instagramHandle: "@lbf_privatehospital",
  instagramUrl: "https://www.instagram.com/lbf_privatehospital",
  emergencyHours: {
    fr: "Urgences 24/24h • 7/7j",
    ar: "الاستعجالات 24/24 سا • 7/7 أيام",
  },
  testimonialSlogan: {
    fr: "Vos témoignages, notre plus belle récompense",
    ar: "شهاداتكم، أجمل مكافأة لنا",
  },
} as const;

export function getGoogleMapsEmbedUrl(
  lang: "fr" | "ar",
  mode: "plan" | "satellite"
): string {
  const mapType = mode === "satellite" ? "h" : "m";
  const zoom = mode === "satellite" ? 17 : 16;
  return `https://maps.google.com/maps?q=${HOSPITAL_INFO.mapsPlaceQuery}&t=${mapType}&hl=${lang}&z=${zoom}&ie=UTF8&iwloc=B&output=embed`;
}

export interface SignaturePillar {
  id: string;
  eyebrow: BilingualText;
  title: BilingualText;
  description: BilingualText;
  image: string;
  objectPosition?: string;
  metric: BilingualText;
}

export const SIGNATURE_PILLARS: SignaturePillar[] = [
  {
    id: "pillar-architecture",
    eyebrow: { fr: "Architecture & Sérénité", ar: "الهندسة والسكينة" },
    title: {
      fr: "Un écrin lumineux pensé pour apaiser",
      ar: "فضاء استشفائي هادئ بمواصفات راقية",
    },
    description: {
      fr: "Atrium double hauteur, boiseries en noyer rétro-éclairées et organisation claire sur 7 niveaux médicaux dédiés.",
      ar: "بهو زجاجي واسع غني بالإضاءة الطبيعية وتنظيم دقيق عبر 7 طوابق طبية متخصصة لتوجيه مريح وهادئ.",
    },
    image: "/images/atrium-directory.jpg",
    objectPosition: "center",
    metric: { fr: "7 Niveaux Dédiés", ar: "7 طوابق متخصصة" },
  },
  {
    id: "pillar-surgery",
    eyebrow: { fr: "Excellence Clinique", ar: "التميّز الجراحي والطبي" },
    title: {
      fr: "Équipes spécialisées & blocs de pointe",
      ar: "كفاءات جراحية وقاعات عمليات حديثة",
    },
    description: {
      fr: "Blocs ALVO Serenada, imagerie Siemens Healthineers, endoscopie Fujifilm et laboratoire d'embryologie Olympus IX73.",
      ar: "قاعات عمليات ALVO، تصوير طبي Siemens Healthineers، وحدة تنظير Fujifilm ومخبر أجنة Olympus IX73.",
    },
    image: "/images/equipe-chirurgie.jpg",
    objectPosition: "center 22%",
    metric: { fr: "Plateau Intégré 24/7", ar: "تجهيزات متكاملة 24/24" },
  },
  {
    id: "pillar-hospitality",
    eyebrow: { fr: "Hospitalité Hôtelière", ar: "الضيافة الفندقية الاستشفائية" },
    title: {
      fr: "Suites privées & raffinement de chaque détail",
      ar: "أجنحة خاصة وعناية فائقة بأدق التفاصيل",
    },
    description: {
      fr: "Lits électriques Hillrom, salles de bain en travertin avec miroir LBF rétro-éclairé et confort pensé pour les familles.",
      ar: "أسرّة Hillrom الكهربائية، حمامات رخامية فاخرة بمرايا LBF المضيئة ومساحات مريحة للمرضى ومرافقيهم.",
    },
    image: "/images/suite-salle-bain.jpg",
    objectPosition: "center",
    metric: { fr: "Suites VIP & Maternité", ar: "أجنحة VIP والولادة" },
  },
];

export type SpecialtyId =
  | "gynecologie"
  | "pma"
  | "pediatrie"
  | "chirurgie"
  | "anesthesie"
  | "gastrologie"
  | "hematologie"
  | "radiologie"
  | "biologie"
  | "urgences";

export type PoleId =
  | "mere-enfant"
  | "chirurgie-critiques"
  | "medecine-specialites"
  | "diagnostic"
  | "urgences-pole";

export interface SpecialtyItem {
  id: SpecialtyId;
  poleId: PoleId;
  name: BilingualText;
  shortDesc: BilingualText;
  fullDesc: BilingualText;
  floor: BilingualText;
  flagship?: boolean;
  highlightNote?: BilingualText;
  consultationDays: BilingualText;
  procedures: BilingualText[];
  equipment: BilingualText[];
  image: string;
  objectPosition?: string;
}

export interface MedicalPole {
  id: PoleId;
  name: BilingualText;
  subtitle: BilingualText;
  floorTag: BilingualText;
  previewImage: string;
  accent?: "wood" | "emergency" | "default";
  specialtyIds: SpecialtyId[];
}

export const MEDICAL_POLES: MedicalPole[] = [
  {
    id: "mere-enfant",
    name: {
      fr: "Pôle Mère, Enfant & Fertilité",
      ar: "قطب الأم والطفل والخصوبة",
    },
    subtitle: {
      fr: "Accompagnement complet du désir d'enfant jusqu'aux soins pédiatriques et néonataux.",
      ar: "مرافقة طبية شاملة من رغبة الإنجاب إلى الولادة ورعاية حديثي الولادة والأطفال.",
    },
    floorTag: {
      fr: "Étages 1 & 2",
      ar: "الطابقان 1 و 2",
    },
    previewImage: "/images/pma-care.jpg",
    accent: "wood",
    specialtyIds: ["pma", "gynecologie", "pediatrie"],
  },
  {
    id: "chirurgie-critiques",
    name: {
      fr: "Pôle Chirurgie & Soins Critiques",
      ar: "قطب الجراحة والتخدير والإنعاش",
    },
    subtitle: {
      fr: "Blocs opératoires modernes équipés ALVO, sécurité anesthésique et surveillance post-opératoire continue.",
      ar: "قاعات عمليات عصرية مجهزة بتقنيات ALVO، مع مرافقة دقيقة للتخدير والإنعاش.",
    },
    floorTag: {
      fr: "Étage 1",
      ar: "الطابق 1",
    },
    previewImage: "/images/equipe-chirurgie.jpg",
    specialtyIds: ["chirurgie", "anesthesie"],
  },
  {
    id: "medecine-specialites",
    name: {
      fr: "Pôle Médecine & Spécialités",
      ar: "قطب الطب الباطني والتخصصات",
    },
    subtitle: {
      fr: "Consultations spécialisées, unité d'endoscopie digestive Fujifilm dédiée et suivi hématologique expert.",
      ar: "استشارات متخصصة، وحدة تنظير هضمي متكاملة Fujifilm ومتابعة دقيقة لأمراض الدم.",
    },
    floorTag: {
      fr: "Rez-de-chaussée (0)",
      ar: "الطابق الأرضي (0)",
    },
    previewImage: "/images/unite-endoscopie.jpg",
    specialtyIds: ["gastrologie", "hematologie"],
  },
  {
    id: "diagnostic",
    name: {
      fr: "Pôle Diagnostic & Plateau Technique",
      ar: "قطب التشخيص والمخابر",
    },
    subtitle: {
      fr: "Imagerie Siemens Healthineers (Scanner SOMATOM, Radio numérique, Mammographie) et laboratoire de biologie clinique.",
      ar: "تصوير طبي بأجهزة Siemens Healthineers (سكانير، أشعة رقمية، ماموغراف) ومخبر تحاليل طبية.",
    },
    floorTag: {
      fr: "Niveau -1",
      ar: "الطابق تحت الأرضي (-1)",
    },
    previewImage: "/images/labo-biologie.jpg",
    specialtyIds: ["radiologie", "biologie"],
  },
  {
    id: "urgences-pole",
    name: {
      fr: "Urgences Médico-Chirurgicales 24/7",
      ar: "الاستعجالات الطبية والجراحية 24/24",
    },
    subtitle: {
      fr: "Accueil immédiat jour et nuit, garde médicale permanente, accès direct au scanner et au laboratoire.",
      ar: "استقبال فوري ليلاً ونهاراً، مداومة طبية دائمة وولوج مباشر للسكانير والمخبر.",
    },
    floorTag: {
      fr: "RDC (0) • Accès Direct",
      ar: "الطابق الأرضي (0) • مدخل مباشر",
    },
    previewImage: "/images/facade-entrance.jpg",
    accent: "emergency",
    specialtyIds: ["urgences"],
  },
];

export const SPECIALTIES: Record<SpecialtyId, SpecialtyItem> = {
  pma: {
    id: "pma",
    poleId: "mere-enfant",
    flagship: true,
    name: {
      fr: "PMA — Procréation Médicalement Assistée",
      ar: "المساعدة الطبية على الإنجاب (PMA)",
    },
    shortDesc: {
      fr: "Centre dédié en toute confidentialité : FIV, ICSI, bilan d'infertilité et laboratoire d'embryologie de haute précision.",
      ar: "مركز متخصص بسرية تامة: التلقيح المجهري، أطفال الأنابيب، فحوصات الخصوبة ومخبر أجنة عالي الدقة.",
    },
    fullDesc: {
      fr: "Spécialité phare de LBF Private Hospital, notre Centre PMA réunit gynécologues spécialistes en fertilité et biologistes de la reproduction dans une unité dédiée au 2e étage. Équipé de micromanipulateurs Olympus IX73 / RI Integra 3 et de hottes stériles IVFTech Sterica, le centre offre un accompagnement humain, rigoureux et strictement confidentiel.",
      ar: "يُعد مركز المساعدة الطبية على الإنجاب التخصص الرائد في المؤسسة الاستشفائية الخاصة LBF بالطابق الثاني. يجمع بين أطباء مختصين في الخصوبة وبيولوجيي التكاثر ضمن مخبر مجهز بأحدث أنظمة Olympus IX73 و RI Integra 3 و IVFTech Sterica لضمان مرافقة طبية دقيقة وإنسانية بسرية تامة.",
    },
    floor: { fr: "Étage 2 — Unité PMA", ar: "الطابق 2 — وحدة المساعدة على الإنجاب" },
    highlightNote: {
      fr: "Spécialité Phare • Parcours Confidentiel",
      ar: "تخصص رائد • مسار سري ومخصّص",
    },
    consultationDays: {
      fr: "Dimanche, Lundi, Mardi, Mercredi & Jeudi (08h30 – 16h30)",
      ar: "الأحد، الإثنين، الثلاثاء، الأربعاء والخميس (08:30 – 16:30)",
    },
    procedures: [
      {
        fr: "Bilan complet de fertilité féminine et masculine",
        ar: "تقييم شامل للخصوبة لدى الزوجين",
      },
      {
        fr: "Fécondation In Vitro (FIV) & Micro-injection (ICSI)",
        ar: "التلقيح الاصطناعي (FIV) والحقن المجهري (ICSI)",
      },
      {
        fr: "Insémination Intra-Utérine (IIU) et monitorage folliculaire",
        ar: "التلقيح داخل الرحم ومراقبة الإباضة بالموجات فوق الصوتية",
      },
      {
        fr: "Cryoconservation et vitrification ovocytaire / embryonnaire",
        ar: "تجميد وحفظ البويضات والأجنة بتقنية التزجيج",
      },
    ],
    equipment: [
      {
        fr: "Micromanipulateur Olympus IX73 & RI Integra 3",
        ar: "جهاز الحقن المجهري Olympus IX73 و RI Integra 3",
      },
      {
        fr: "Hotte à flux laminaire IVFTech Sterica",
        ar: "مقصورة التدفق الطبقي المعقّم IVFTech Sterica",
      },
      {
        fr: "Incubateurs de culture embryonnaire haute stabilité",
        ar: "حاضنات زراعة الأجنة عالية الثبات الحراري",
      },
    ],
    image: "/images/pma-care.jpg",
  },
  gynecologie: {
    id: "gynecologie",
    poleId: "mere-enfant",
    name: {
      fr: "Gynécologie & Maternité",
      ar: "طب النساء والتوليد",
    },
    shortDesc: {
      fr: "Suivi de grossesse, échographie obstétricale, accouchement sécurisé et chirurgie gynécologique.",
      ar: "متابعة الحمل، التصوير بالموجات فوق الصوتية، الولادة الآمنة وجراحة أمراض النساء.",
    },
    fullDesc: {
      fr: "Notre service de Gynécologie-Obstétrique assure un suivi personnalisé de la santé de la femme, des grossesses normales ou à haut risque, et des accouchements dans une salle de naissance moderne adossée au bloc opératoire et aux suites maternité VIP.",
      ar: "يؤمّن قسم طب النساء والتوليد متابعة دقيقة لصحة المرأة، مراقبة الحمل الطبيعي وعالي الخطورة، وإجراء الولادات الطبيعية والقيصرية في قاعات مجهزة بالكامل وبجوار أجنحة ولادة مريحة وهادئة.",
    },
    floor: { fr: "Étages 1 & 2", ar: "الطابقان 1 و 2" },
    consultationDays: {
      fr: "Tous les jours — Consultations programmées & garde 24/7",
      ar: "يومياً — استشارات مبرمجة ومداومة 24/24",
    },
    procedures: [
      {
        fr: "Suivi de grossesse & échographie 3D/4D Doppler",
        ar: "متابعة الحمل والتصوير ثلاثي ورباعي الأبعاد 3D/4D Doppler",
      },
      {
        fr: "Accouchement sécurisé & césarienne (avec option sans douleur)",
        ar: "الولادة الطبيعية الآمنة والقيصرية مع خيار الولادة بدون ألم",
      },
      {
        fr: "Chirurgie gynécologique & colposcopie",
        ar: "الجراحة النسائية وتنظير عنق الرحم (Colposcopie)",
      },
      {
        fr: "Pathologie mammaire & dépistage sénologique (Mammographie Siemens)",
        ar: "أمراض الثدي والكشف المبكر بالتنسيق مع قسم الماموغراف Siemens",
      },
    ],
    equipment: [
      {
        fr: "Salle de naissance et table ALVO Preludium",
        ar: "قاعة ولادة وطاولة ALVO Preludium الحديثة",
      },
      {
        fr: "Échographe haute résolution dédié",
        ar: "جهاز تصوير بالموجات فوق الصوتية عالي الدقة",
      },
      {
        fr: "Monitoring fœtal continu et suites maternité VIP",
        ar: "مراقبة مستمرة لنبض الجنين وأجنحة ولادة خاصة",
      },
    ],
    image: "/images/salle-accouchement.jpg",
  },
  pediatrie: {
    id: "pediatrie",
    poleId: "mere-enfant",
    name: {
      fr: "Pédiatrie & Néonatologie",
      ar: "طب الأطفال وحديثي الولادة",
    },
    shortDesc: {
      fr: "Soins du nouveau-né dès la naissance, consultations pédiatriques, vaccination et urgences infantiles.",
      ar: "رعاية المواليد الجدد فور الولادة، استشارات طب الأطفال، متابعة النمو والاستعجالات.",
    },
    fullDesc: {
      fr: "En liaison directe avec notre maternité, l'équipe de pédiatrie et néonatologie veille sur chaque nouveau-né dès ses premiers instants et accompagne la santé des nourrissons et enfants avec douceur, disponibilité et expertise.",
      ar: "بالتنسيق المباشر مع قسم الولادة، يسهر فريق طب الأطفال وحديثي الولادة على صحة كل مولود منذ لحظاته الأولى، ويرافق الأطفال والرضع برعاية حانية وخبرة طبية عالية.",
    },
    floor: { fr: "Étages 0 & 1", ar: "الطابقان 0 و 1" },
    consultationDays: {
      fr: "Dimanche au Samedi — Garde pédiatrique assurée",
      ar: "من الأحد إلى السبت — مع متابعة مستمرة",
    },
    procedures: [
      {
        fr: "Accueil néonatal et surveillance des nouveau-nés",
        ar: "استقبال ومراقبة حديثي الولادة",
      },
      {
        fr: "Consultations pédiatriques et suivi staturo-pondéral",
        ar: "استشارات طب الأطفال ومتابعة النمو والتغذية",
      },
      {
        fr: "Prise en charge des infections respiratoires et urgences infantiles",
        ar: "التكفل بالالتهابات التنفسية واستعجالات الأطفال",
      },
    ],
    equipment: [
      {
        fr: "Tables de réanimation néonatale et berceaux dédiés en suite",
        ar: "طاولات إنعاش حديثي الولادة وأسرّة مواليد داخل الأجنحة",
      },
      {
        fr: "Moniteurs pédiatriques multiparamétriques",
        ar: "أجهزة مراقبة العلامات الحيوية للأطفال",
      },
    ],
    image: "/images/suite-vip-wide.jpg",
  },
  chirurgie: {
    id: "chirurgie",
    poleId: "chirurgie-critiques",
    name: {
      fr: "Chirurgie Générale",
      ar: "الجراحة العامة",
    },
    shortDesc: {
      fr: "Chirurgie viscérale, cœlioscopique et programmée au sein de blocs opératoires de dernière génération.",
      ar: "الجراحة العامة وجراحة المنظار ضمن قاعات عمليات حديثة وفق أعلى معايير التعقيم.",
    },
    fullDesc: {
      fr: "Nos chirurgiens pratiquent la chirurgie viscérale, digestive et pariétale — en chirurgie conventionnelle ou mini-invasive (cœlioscopie) — dans des salles opératoires aux normes internationales équipées d'amplificateurs de brillance C-Arm et d'éclairage scialytique ALVO Vela.",
      ar: "يُجري جراحونا العمليات الجراحية العامة والهضمية وجراحة المنظار داخل قاعات عمليات مطابقة للمعايير الدولية، مجهزة بطاولات ALVO Serenada وإضاءة جراحية متطورة وأجهزة تصوير أثناء العملية.",
    },
    floor: { fr: "Étage 1 — Bloc Opératoire", ar: "الطابق 1 — قسم العمليات" },
    consultationDays: {
      fr: "Dimanche, Lundi, Mardi, Mercredi & Jeudi",
      ar: "الأحد، الإثنين، الثلاثاء، الأربعاء والخميس",
    },
    procedures: [
      {
        fr: "Chirurgie cœlioscopique, cancérologique & gynécologique (endométriose, hystérectomie)",
        ar: "الجراحة بالمنظار، جراحة الأورام والجراحة النسائية (بطانة الرحم المهاجرة)",
      },
      {
        fr: "Prise en charge des hernies, éventrations & goitre",
        ar: "جراحة الفتق، الفتق الجراحي والغدة الدرقية",
      },
      {
        fr: "Chirurgie infantile, proctologique & techniques modernes au laser",
        ar: "جراحة الأطفال، جراحة الشرج والتقنيات الحديثة بالليزر والتدخل المحدود",
      },
      {
        fr: "Urgences chirurgicales 24h/24 & circoncisions",
        ar: "الاستعجالات الجراحية 24/24 سا والختان الطبي الآمن",
      },
    ],
    equipment: [
      {
        fr: "Tables chirurgicales électro-hydrauliques ALVO Serenada",
        ar: "طاولات جراحية كهربائية ALVO Serenada",
      },
      {
        fr: "Éclairages LED chirurgicaux ALVO Vela & colonne vidéo HD",
        ar: "إضاءة جراحية LED من ALVO Vela وعمود تنظير عالي الدقة",
      },
      {
        fr: "Amplificateur de brillance (arceau chirurgical C-Arm)",
        ar: "جهاز التصوير الشعاعي الجراحي المتحرك C-Arm",
      },
    ],
    image: "/images/bloc-operatoire.jpg",
  },
  anesthesie: {
    id: "anesthesie",
    poleId: "chirurgie-critiques",
    name: {
      fr: "Anesthésie & Réanimation",
      ar: "طب التخدير والإنعاش",
    },
    shortDesc: {
      fr: "Consultations pré-anesthésiques, anesthésie loco-régionale, analgésie obstétricale et réanimation.",
      ar: "الاستشارات قبل التخدير، التخدير الموضعي والعام، التسكين أثناء الولادة والإنعاش الطبي.",
    },
    fullDesc: {
      fr: "Les médecins anesthésistes-réanimateurs sécurisent chaque intervention chirurgicale et chaque accouchement, depuis l'évaluation pré-opératoire jusqu'au réveil et à la gestion optimale de la douleur post-opératoire.",
      ar: "يضمن أطباء التخدير والإنعاش سلامة كل تدخل جراحي وكل ولادة، بدءاً من التقييم الدقيق قبل العملية مروراً بالتخدير الآمن وصولاً إلى الإفاقة وتسكين الألم بعد الجراحة.",
    },
    floor: { fr: "Étage 1 — Bloc & Réveil", ar: "الطابق 1 — العمليات والإفاقة" },
    consultationDays: {
      fr: "Dimanche au Jeudi (Consultations pré-anesthésiques) • Garde 24/7",
      ar: "من الأحد إلى الخميس (استشارات ما قبل التخدير) • مداومة 24/24",
    },
    procedures: [
      {
        fr: "Consultation pré-anesthésique & anesthésie pédiatrique",
        ar: "فحص ما قبل التخدير وتخدير الأطفال المتخصص",
      },
      {
        fr: "Accouchement sans douleur (péridurale) & anesthésie loco-régionale",
        ar: "الولادة بدون ألم (إبرة الظهر) والتخدير الموضعي والعام",
      },
      {
        fr: "Analgésie post-opératoire avancée (TAP Block) & réanimation",
        ar: "تسكين الألم المتقدم بعد الجراحة (TAP Block) والإنعاش الطبي",
      },
    ],
    equipment: [
      {
        fr: "Stations d'anesthésie ventilatoire haute précision",
        ar: "محطات تخدير وتنفس اصطناعي عالية الدقة",
      },
      {
        fr: "Monitorage hémodynamique avancé",
        ar: "أجهزة مراقبة متقدمة لوظائف القلب والتنفس",
      },
    ],
    image: "/images/equipe-chirurgie.jpg",
    objectPosition: "center 20%",
  },
  gastrologie: {
    id: "gastrologie",
    poleId: "medecine-specialites",
    name: {
      fr: "Gastrologie & Endoscopie",
      ar: "طب الجهاز الهضمي والتنظير",
    },
    shortDesc: {
      fr: "Consultations d'hépato-gastro-entérologie et explorations endoscopiques (fibroscopie, coloscopie) sur plateforme Fujifilm.",
      ar: "استشارات أمراض الجهاز الهضمي والكبد، والتنظير التشخيصي والعلاجي للمعدة والقولون بمنظومة Fujifilm.",
    },
    fullDesc: {
      fr: "Doté d'un service d'endoscopie dédié au rez-de-chaussée équipé d'une colonne vidéo Fujifilm, d'un brancard Hill-Rom et d'une station d'anesthésie intégrée, le pôle Gastrologie assure vos explorations digestives avec un confort optimal et sous sédation encadrée.",
      ar: "يضم الطابق الأرضي وحدة متكاملة للتنظير الهضمي مجهزة بعمود فيديو Fujifilm وسرير Hill-Rom ومحطة تخدير لتشخيص وعلاج أمراض المعدة والقولون والكبد بأقصى درجات الراحة والأمان.",
    },
    floor: { fr: "Rez-de-chaussée (0) — Endoscopie", ar: "الطابق الأرضي (0) — قسم التنظير" },
    consultationDays: {
      fr: "Dimanche, Mardi & Jeudi",
      ar: "الأحد، الثلاثاء والخميس",
    },
    procedures: [
      {
        fr: "Endoscopie interventionnelle & thérapeutique (CPRE, prothèses biliaires & digestives)",
        ar: "التنظير التداخلي والعلاجي (CPRE وتركيب الدعامات الصفراوية والهضمية)",
      },
      {
        fr: "Coloscopie & fibroscopie digestive sous anesthésie générale",
        ar: "تنظير القولون والمعدة تحت تخدير عام لراحة تامة",
      },
      {
        fr: "Suivi complet des pathologies digestives & proctologie médicale",
        ar: "متابعة شاملة لأمراض الجهاز الهضمي والكبد وأمراض الشرج الطبية",
      },
    ],
    equipment: [
      {
        fr: "Colonne vidéo-endoscopique haute définition Fujifilm",
        ar: "نظام تنظير فيديو عالي الدقة من Fujifilm",
      },
      {
        fr: "Armoire de stockage stérile et lit interventionnel Hill-Rom",
        ar: "خزانة حفظ معقّمة للمناظير وسرير Hill-Rom للتدخلات",
      },
    ],
    image: "/images/unite-endoscopie.jpg",
  },
  hematologie: {
    id: "hematologie",
    poleId: "medecine-specialites",
    name: {
      fr: "Hématologie",
      ar: "أمراض الدم",
    },
    shortDesc: {
      fr: "Diagnostic et suivi spécialisé des maladies du sang, troubles de la coagulation et anémies. Tous les jeudis dès 08h00.",
      ar: "تشخيص ومتابعة دقيقة لأمراض الدم، اضطرابات التخثر وفقر الدم. متوفر كل يوم خميس ابتداءً من الساعة 08:00 صباحاً.",
    },
    fullDesc: {
      fr: "La consultation spécialisée d'Hématologie est assurée chaque jeudi à partir de 08h00 en étroite collaboration avec notre laboratoire de biologie clinique intégré, permettant une orientation rapide et un suivi biologique rigoureux.",
      ar: "تُجرى استشارات طب أمراض الدم كل يوم خميس ابتداءً من الساعة 08:00 صباحاً، بالتنسيق المباشر مع مخبر البيولوجيا الطبية المدمج في العيادة لتسريع التشخيص وتأمين متابعة مخبرية دقيقة.",
    },
    floor: { fr: "Rez-de-chaussée (0) — Consultations", ar: "الطابق الأرضي (0) — الفحص الطبي" },
    highlightNote: {
      fr: "Disponible tous les jeudis à partir de 08h00",
      ar: "متوفر كل يوم خميس ابتداءً من الساعة 08:00",
    },
    consultationDays: {
      fr: "Tous les Jeudis à partir de 08h00",
      ar: "كل يوم خميس ابتداءً من الساعة 08:00 صباحاً",
    },
    procedures: [
      {
        fr: "Exploration des anémies et cytopénies",
        ar: "تشخيص وعلاج حالات فقر الدم واضطرابات الكريات",
      },
      {
        fr: "Troubles de l'hémostase et de la coagulation",
        ar: "متابعة اضطرابات التخثر وتجلط الدم",
      },
      {
        fr: "Suivi spécialisé et interprétation de frottis sanguins",
        ar: "متابعة الحالات المزمنة وقراءة التحاليل المخبرية المتقدمة",
      },
    ],
    equipment: [
      {
        fr: "Liaison directe avec le Laboratoire d'Analyses Médicales (Niveau -1)",
        ar: "ربط مباشر مع مخبر التحاليل الطبية (الطابق -1)",
      },
    ],
    image: "/images/labo-biologie.jpg",
  },
  radiologie: {
    id: "radiologie",
    poleId: "diagnostic",
    name: {
      fr: "Radiologie / Imagerie Médicale",
      ar: "الأشعة والتصوير الطبي",
    },
    shortDesc: {
      fr: "Scanner (TDM) Siemens SOMATOM go., Radiographie numérique MULTIX, Mammographie Siemens et Échographie Doppler.",
      ar: "سكانير Siemens SOMATOM go.، أشعة رقمية MULTIX، ماموغراف Siemens وتصوير بالموجات فوق الصوتية.",
    },
    fullDesc: {
      fr: "Situé au niveau -1, le pôle Imagerie Médicale de LBF est équipé d'une plateforme Siemens Healthineers de dernière génération offrant des examens à faible dose d'irradiation, d'une grande précision diagnostique et validés rapidement par nos radiologues.",
      ar: "يقع قسم الأشعة والتصوير الطبي في الطابق (-1)، وهو مجهز بأحدث منظومات Siemens Healthineers لتوفير فحوصات عالية الدقة بجرعة إشعاع منخفضة، مع تقارير طبية معتمدة بسرعة من طرف أطباء الأشعة.",
    },
    floor: { fr: "Niveau -1 — Imagerie Médicale", ar: "الطابق (-1) — قسم الأشعة" },
    highlightNote: {
      fr: "Siemens Healthineers • Scanner, Radio, Mammo, Écho",
      ar: "تجهيزات Siemens Healthineers • سكانير، ماموغراف وأشعة",
    },
    consultationDays: {
      fr: "7j/7 — Examens programmés & urgences scanner",
      ar: "7 أيام / 7 — فحوصات مبرمجة واستعجالات السكانير",
    },
    procedures: [
      {
        fr: "Scanner (TDM) multicoupes basse dose avec ou sans injection",
        ar: "التصوير الطبقي المحوري (سكانير) بحقن أو بدون حقن",
      },
      {
        fr: "Radiographie numérique osseuse et thoracique",
        ar: "التصوير الشعاعي الرقمي للصدر والعظام",
      },
      {
        fr: "Mammographie de dépistage et diagnostique",
        ar: "التصوير الشعاعي للثدي (الماموغراف)",
      },
      {
        fr: "Échographie générale, obstétricale et écho-Doppler",
        ar: "التصوير بالموجات فوق الصوتية والدوبلر",
      },
    ],
    equipment: [
      {
        fr: "Scanner Siemens Healthineers SOMATOM go.",
        ar: "جهاز السكانير Siemens Healthineers SOMATOM go.",
      },
      {
        fr: "Table de radiographie numérique Siemens MULTIX Impact E",
        ar: "جهاز الأشعة الرقمية Siemens MULTIX Impact E",
      },
      {
        fr: "Mammographe numérique Siemens & échographes HD",
        ar: "جهاز ماموغراف رقمي Siemens وأجهزة إيكوغرافي عالية الدقة",
      },
    ],
    image: "/images/scanner-radiologie.jpg",
  },
  biologie: {
    id: "biologie",
    poleId: "diagnostic",
    name: {
      fr: "Biologie / Laboratoire d'Analyses",
      ar: "مخبر التحاليل الطبية",
    },
    shortDesc: {
      fr: "Bilans biologiques complets, hormonologie PMA, hématologie, biochimie et résultats numériques sécurisés.",
      ar: "تحاليل بيولوجية شاملة، هرمونات الخصوبة، أمراض الدم، الكيمياء الحيوية مع نتائج رقمية آمنة.",
    },
    fullDesc: {
      fr: "Notre laboratoire de biologie clinique intégré réalise l'ensemble des analyses de routine et spécialisées (bilan pré-opératoire, hormonologie de fertilité, hématologie, sérologie) avec des délais courts et un accès en ligne à vos résultats.",
      ar: "ينجز مخبر البيولوجيا الطبية المدمج كافة التحاليل الروتينية والمتخصصة (التحاليل قبل الجراحة، هرمونات الخصوبة، أمراض الدم والكيمياء الحيوية) بدقة عالية وفي آجال وجيزة مع إمكانية الاطلاع على النتائج رقمياً.",
    },
    floor: { fr: "Niveau -1 — Laboratoire", ar: "الطابق (-1) — مخبر البيولوجيا" },
    consultationDays: {
      fr: "7j/7 — Prélèvements dès 07h30 & bilans d'urgence 24/24",
      ar: "7 أيام / 7 — أخذ العينات ابتداءً من 07:30 وتحاليل الاستعجالات 24/24",
    },
    procedures: [
      {
        fr: "Biochimie clinique, bilan lipidique, glycémique et rénal",
        ar: "الكيمياء الحيوية، السكري، الدهون ووظائف الكلى والكبد",
      },
      {
        fr: "Hématologie, hémostase et bilans pré-opératoires",
        ar: "تحاليل الدم والتخثر وفحوصات ما قبل العمليات",
      },
      {
        fr: "Hormonologie complète et marqueurs de fertilité (AMH, FSH, LH)",
        ar: "التحاليل الهرمونية الشاملة ومؤشرات الخصوبة",
      },
      {
        fr: "Microbiologie, sérologie et bactériologie",
        ar: "الميكروبيولوجيا والأمصال والتحاليل الجرثومية",
      },
    ],
    equipment: [
      {
        fr: "Automates d'analyses biochimie & hématologie à contrôle qualité continu",
        ar: "أجهزة تحليل آلية للكيمياء الحيوية والدم خاضعة لمراقبة جودة مستمرة",
      },
      {
        fr: "Incubateurs Biobase, microscopie optique et chaîne sécurisée",
        ar: "حاضنات Biobase، مجاهر طبية وسلسلة تحاليل آمنة",
      },
    ],
    image: "/images/labo-biologie.jpg",
  },
  urgences: {
    id: "urgences",
    poleId: "urgences-pole",
    name: {
      fr: "Urgences Médico-Chirurgicales 24/7",
      ar: "الاستعجالات الطبية والجراحية 24/24",
    },
    shortDesc: {
      fr: "Prise en charge immédiate 24h/24 et 7j/7, médecins de garde, gestes d'urgence, scanner et biologie sur place.",
      ar: "تكفل فوري على مدار 24 ساعة و7 أيام، أطباء مداومون، إسعافات أولية وولوج مباشر للسكانير والمخبر.",
    },
    fullDesc: {
      fr: "Accessible directement au rez-de-chaussée sans rendez-vous, notre service d'urgences accueille adultes, femmes enceintes et enfants 24h/24 et 7j/7. Une équipe médico-chirurgicale est prête à intervenir immédiatement avec appui complet du scanner, du laboratoire et du bloc opératoire.",
      ar: "يستقبل قسم الاستعجالات بالطابق الأرضي بدون موعد مسبق كافة الحالات الطارئة للبالغين والنساء الحوامل والأطفال طوال 24 ساعة و7 أيام، بدعم فوري من السكانير والمخبر وقاعة العمليات.",
    },
    floor: { fr: "Rez-de-chaussée (0) — Urgences", ar: "الطابق الأرضي (0) — الاستعجالات" },
    highlightNote: {
      fr: "Ouvert 24/24h • 7/7j • Sans Rendez-vous",
      ar: "مفتوح 24/24 سا • 7/7 أيام • بدون موعد",
    },
    consultationDays: {
      fr: "Continu — 24h/24 et 7j/7",
      ar: "مستمر — 24 ساعة / 24 و 7 أيام / 7",
    },
    procedures: [
      {
        fr: "Triage immédiat et stabilisation des urgences vitales",
        ar: "الفرز الفوري وتثبيت الحالات الاستعجالية",
      },
      {
        fr: "Urgences chirurgicales, traumatologiques et sutures",
        ar: "الاستعجالات الجراحية، الكسور وتقطيب الجروح",
      },
      {
        fr: "Urgences gynéco-obstétricales et pédiatriques",
        ar: "استعجالات النساء والتوليد واستعجالات الأطفال",
      },
    ],
    equipment: [
      {
        fr: "Salle de déchoquage et monitoring cardiaque",
        ar: "قاعة إنعاش ومراقبة قلبية مستمرة",
      },
      {
        fr: "Accès prioritaire au Scanner Siemens & Laboratoire -1",
        ar: "أولوية الولوج إلى السكانير والمخبر في الطابق -1",
      },
    ],
    image: "/images/facade-entrance.jpg",
    objectPosition: "center 55%",
  },
};

export interface FloorDirectoryItem {
  level: string;
  services: BilingualText;
}

export const FLOOR_DIRECTORY: FloorDirectoryItem[] = [
  {
    level: "5",
    services: { fr: "Résidence du Corps Médical", ar: "إقامة الطاقم الطبي" },
  },
  {
    level: "4",
    services: { fr: "Administration & Suites Privées", ar: "خاص وإدارة" },
  },
  {
    level: "3",
    services: { fr: "Hospitalisation — Chambres 301 à 312", ar: "قسم الاستشفاء — غرف 301 إلى 312" },
  },
  {
    level: "2",
    services: {
      fr: "Centre PMA (Procréation Médicalement Assistée) & Hospitalisation 201 à 206",
      ar: "التلقيح والمساعدة على الإنجاب وقسم الاستشفاء 201 إلى 206",
    },
  },
  {
    level: "1",
    services: {
      fr: "Blocs Opératoires & Service Maternité / Accouchement",
      ar: "قسم العمليات وقسم الولادة",
    },
  },
  {
    level: "0",
    services: {
      fr: "Accueil & Orientation, Consultations, Urgences 24/7, Endoscopie",
      ar: "الاستقبال والتوجيه، الفحص الطبي، الاستعجالات وقسم التنظير",
    },
  },
  {
    level: "-1",
    services: {
      fr: "Radiologie (Scanner, Mammographie, Échographie) & Laboratoire de Biologie",
      ar: "قسم الأشعة (سكانير، ماموغراف، إيكوغرافي) ومخبر البيولوجيا",
    },
  },
];

export interface PmaStep {
  stepNumber: string;
  title: BilingualText;
  description: BilingualText;
}

export const PMA_JOURNEY_STEPS: PmaStep[] = [
  {
    stepNumber: "01",
    title: {
      fr: "Consultation Initiale & Bilan",
      ar: "الاستشارة الأولى والتقييم الشامل",
    },
    description: {
      fr: "Entretien confidentiel avec notre spécialiste en fertilité, bilan hormonal complet et exploration échographique sur place.",
      ar: "لقاء سري مع طبيب مختص في الخصوبة، فحوصات هرمونية شاملة وتقييم دقيق بالموجات فوق الصوتية في نفس المكان.",
    },
  },
  {
    stepNumber: "02",
    title: {
      fr: "Protocole Personnalisé",
      ar: "بروتوكول علاجي مخصّص",
    },
    description: {
      fr: "Élaboration d'une stratégie sur mesure (stimulation, IIU, FIV ou ICSI) adaptée au profil médical unique de chaque couple.",
      ar: "وضع خطة علاجية فردية (تنشيط، تلقيح داخل الرحم، أطفال الأنابيب أو الحقن المجهري) تناسب الحالة الخاصة بكل زوجين.",
    },
  },
  {
    stepNumber: "03",
    title: {
      fr: "Suivi Biologique & Imagerie",
      ar: "المتابعة البيولوجية والمخبرية",
    },
    description: {
      fr: "Monitorage de précision au laboratoire d'embryologie (Olympus IX73 / IVFTech Sterica) et suivi biologique intégré au niveau -1.",
      ar: "متابعة دقيقة داخل مخبر الأجنة المجهز بأحدث التقنيات (Olympus IX73 و IVFTech Sterica) وبالتكامل مع مخبر التحاليل.",
    },
  },
  {
    stepNumber: "04",
    title: {
      fr: "Accompagnement Maternité & Néonatologie",
      ar: "مرافقة الحمل، الولادة وحديثي الولادة",
    },
    description: {
      fr: "Une continuité de soins sereine de la confirmation de grossesse jusqu'à l'accouchement et l'accueil pédiatrique de votre bébé.",
      ar: "استمرارية طبية هادئة من لحظة تأكيد الحمل إلى غاية الولادة الآمنة ورعاية المولود في قسم حديثي الولادة.",
    },
  },
];

export type DayKey =
  | "dimanche"
  | "lundi"
  | "mardi"
  | "mercredi"
  | "jeudi"
  | "vendredi"
  | "samedi";

export interface DayOption {
  key: DayKey;
  label: BilingualText;
  shortLabel: BilingualText;
}

export const DAYS_OF_WEEK: DayOption[] = [
  { key: "dimanche", label: { fr: "Dimanche", ar: "الأحد" }, shortLabel: { fr: "Dim", ar: "أحد" } },
  { key: "lundi", label: { fr: "Lundi", ar: "الإثنين" }, shortLabel: { fr: "Lun", ar: "إثنين" } },
  { key: "mardi", label: { fr: "Mardi", ar: "الثلاثاء" }, shortLabel: { fr: "Mar", ar: "ثلاثاء" } },
  { key: "mercredi", label: { fr: "Mercredi", ar: "الأربعاء" }, shortLabel: { fr: "Mer", ar: "أربعاء" } },
  { key: "jeudi", label: { fr: "Jeudi", ar: "الخميس" }, shortLabel: { fr: "Jeu", ar: "خميس" } },
  { key: "vendredi", label: { fr: "Vendredi", ar: "الجمعة" }, shortLabel: { fr: "Ven", ar: "جمعة" } },
  { key: "samedi", label: { fr: "Samedi", ar: "السبت" }, shortLabel: { fr: "Sam", ar: "سبت" } },
];

export interface ScheduleSlot {
  id: string;
  day: DayKey;
  specialtyId: SpecialtyId;
  serviceTitle: BilingualText;
  hours: BilingualText;
  location: BilingualText;
  note?: BilingualText;
  featured?: boolean;
  continuous?: boolean;
}

export const WEEKLY_SCHEDULE: ScheduleSlot[] = [
  // JEUDI (Default — All 9 verified LBF Thursday departments)
  {
    id: "jeu-hemato",
    day: "jeudi",
    specialtyId: "hematologie",
    serviceTitle: { fr: "Hématologie", ar: "أمراض الدم" },
    hours: { fr: "À partir de 08h00", ar: "ابتداءً من 08:00 صباحاً" },
    location: { fr: "RDC (0) — Consultations", ar: "الطابق الأرضي (0) — الفحص الطبي" },
    note: { fr: "Journée dédiée chaque jeudi", ar: "استشارة مخصّصة كل يوم خميس" },
    featured: true,
  },
  {
    id: "jeu-pma",
    day: "jeudi",
    specialtyId: "pma",
    serviceTitle: { fr: "Consultations PMA", ar: "استشارات المساعدة الطبية على الإنجاب (PMA)" },
    hours: { fr: "08h30 – 16h30", ar: "08:30 – 16:30" },
    location: { fr: "Étage 2 — Centre PMA", ar: "الطابق 2 — مركز PMA" },
    note: { fr: "Sur rendez-vous confidentiel", ar: "بموعد مسبق وسرية تامة" },
    featured: true,
  },
  {
    id: "jeu-gastro",
    day: "jeudi",
    specialtyId: "gastrologie",
    serviceTitle: { fr: "Gastrologie & Endoscopie", ar: "طب الجهاز الهضمي والتنظير" },
    hours: { fr: "08h30 – 15h30", ar: "08:30 – 15:30" },
    location: { fr: "RDC (0) — Unité d'Endoscopie", ar: "الطابق الأرضي (0) — قسم التنظير" },
    note: { fr: "Consultations & fibroscopies", ar: "استشارات وتنظير هضمي" },
  },
  {
    id: "jeu-gyneco",
    day: "jeudi",
    specialtyId: "gynecologie",
    serviceTitle: { fr: "Gynécologie & Maternité", ar: "طب النساء والتوليد" },
    hours: { fr: "08h30 – 17h00", ar: "08:30 – 17:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
    note: { fr: "Suivi grossesse & garde 24/7", ar: "متابعة الحمل ومداومة 24/24" },
  },
  {
    id: "jeu-pediatrie",
    day: "jeudi",
    specialtyId: "pediatrie",
    serviceTitle: { fr: "Pédiatrie & Néonatologie", ar: "طب الأطفال وحديثي الولادة" },
    hours: { fr: "09h00 – 17h00", ar: "09:00 – 17:00" },
    location: { fr: "RDC (0) & Néonatologie", ar: "الطابق الأرضي (0) وحديثي الولادة" },
  },
  {
    id: "jeu-chirurgie",
    day: "jeudi",
    specialtyId: "chirurgie",
    serviceTitle: { fr: "Chirurgie Générale", ar: "الجراحة العامة" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "RDC (0) & Étage 1 (Bloc)", ar: "الطابق الأرضي (0) والطابق 1" },
  },
  {
    id: "jeu-anesthesie",
    day: "jeudi",
    specialtyId: "anesthesie",
    serviceTitle: { fr: "Anesthésie / Réanimation", ar: "طب التخدير والإنعاش" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "Étage 1 — Pré-anesthésie", ar: "الطابق 1 — استشارات التخدير" },
    note: { fr: "Bilan pré-opératoire & garde 24/7", ar: "تقييم قبل العملية ومداومة 24/24" },
  },
  {
    id: "jeu-radio",
    day: "jeudi",
    specialtyId: "radiologie",
    serviceTitle: { fr: "Radiologie (Scanner / Échographie)", ar: "الأشعة (سكانير / إيكوغرافي / ماموغراف)" },
    hours: { fr: "08h00 – 20h00 • Urgences 24/7", ar: "08:00 – 20:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1 — Imagerie Siemens", ar: "الطابق (-1) — قسم الأشعة" },
    continuous: true,
  },
  {
    id: "jeu-labo",
    day: "jeudi",
    specialtyId: "biologie",
    serviceTitle: { fr: "Laboratoire d'Analyses Médicales", ar: "مخبر التحاليل الطبية" },
    hours: { fr: "07h30 – 19h00 • Urgences 24/7", ar: "07:30 – 19:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1 — Biologie Clinique", ar: "الطابق (-1) — مخبر البيولوجيا" },
    continuous: true,
  },

  // DIMANCHE
  {
    id: "dim-pma",
    day: "dimanche",
    specialtyId: "pma",
    serviceTitle: { fr: "Consultations PMA", ar: "استشارات المساعدة الطبية على الإنجاب (PMA)" },
    hours: { fr: "08h30 – 16h30", ar: "08:30 – 16:30" },
    location: { fr: "Étage 2 — Centre PMA", ar: "الطابق 2 — مركز PMA" },
    featured: true,
  },
  {
    id: "dim-gyneco",
    day: "dimanche",
    specialtyId: "gynecologie",
    serviceTitle: { fr: "Gynécologie & Maternité", ar: "طب النساء والتوليد" },
    hours: { fr: "08h30 – 17h00", ar: "08:30 – 17:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "dim-gastro",
    day: "dimanche",
    specialtyId: "gastrologie",
    serviceTitle: { fr: "Gastrologie & Endoscopie", ar: "طب الجهاز الهضمي والتنظير" },
    hours: { fr: "08h30 – 15h30", ar: "08:30 – 15:30" },
    location: { fr: "RDC (0) — Endoscopie", ar: "الطابق الأرضي (0) — التنظير" },
  },
  {
    id: "dim-chir",
    day: "dimanche",
    specialtyId: "chirurgie",
    serviceTitle: { fr: "Chirurgie Générale", ar: "الجراحة العامة" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "RDC (0) & Bloc Opératoire", ar: "الطابق الأرضي (0) وقاعة العمليات" },
  },
  {
    id: "dim-ped",
    day: "dimanche",
    specialtyId: "pediatrie",
    serviceTitle: { fr: "Pédiatrie & Néonatologie", ar: "طب الأطفال وحديثي الولادة" },
    hours: { fr: "09h00 – 17h00", ar: "09:00 – 17:00" },
    location: { fr: "RDC (0)", ar: "الطابق الأرضي (0)" },
  },
  {
    id: "dim-anest",
    day: "dimanche",
    specialtyId: "anesthesie",
    serviceTitle: { fr: "Anesthésie / Réanimation", ar: "طب التخدير والإنعاش" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "Étage 1", ar: "الطابق 1" },
  },
  {
    id: "dim-radio",
    day: "dimanche",
    specialtyId: "radiologie",
    serviceTitle: { fr: "Radiologie (Scanner / Échographie)", ar: "الأشعة (سكانير / إيكوغرافي)" },
    hours: { fr: "08h00 – 20h00 • Urgences 24/7", ar: "08:00 – 20:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },
  {
    id: "dim-labo",
    day: "dimanche",
    specialtyId: "biologie",
    serviceTitle: { fr: "Laboratoire d'Analyses Médicales", ar: "مخبر التحاليل الطبية" },
    hours: { fr: "07h30 – 19h00 • Urgences 24/7", ar: "07:30 – 19:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },

  // LUNDI
  {
    id: "lun-pma",
    day: "lundi",
    specialtyId: "pma",
    serviceTitle: { fr: "Consultations PMA & Suivi FIV", ar: "استشارات PMA ومتابعة التلقيح" },
    hours: { fr: "08h30 – 16h30", ar: "08:30 – 16:30" },
    location: { fr: "Étage 2 — Centre PMA", ar: "الطابق 2 — مركز PMA" },
    featured: true,
  },
  {
    id: "lun-gyneco",
    day: "lundi",
    specialtyId: "gynecologie",
    serviceTitle: { fr: "Gynécologie & Maternité", ar: "طب النساء والتوليد" },
    hours: { fr: "08h30 – 17h00", ar: "08:30 – 17:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "lun-chir",
    day: "lundi",
    specialtyId: "chirurgie",
    serviceTitle: { fr: "Chirurgie Générale", ar: "الجراحة العامة" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "lun-anest",
    day: "lundi",
    specialtyId: "anesthesie",
    serviceTitle: { fr: "Anesthésie / Réanimation", ar: "طب التخدير والإنعاش" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "Étage 1", ar: "الطابق 1" },
  },
  {
    id: "lun-ped",
    day: "lundi",
    specialtyId: "pediatrie",
    serviceTitle: { fr: "Pédiatrie & Néonatologie", ar: "طب الأطفال وحديثي الولادة" },
    hours: { fr: "09h00 – 17h00", ar: "09:00 – 17:00" },
    location: { fr: "RDC (0)", ar: "الطابق الأرضي (0)" },
  },
  {
    id: "lun-radio",
    day: "lundi",
    specialtyId: "radiologie",
    serviceTitle: { fr: "Radiologie (Scanner / Échographie)", ar: "الأشعة (سكانير / إيكوغرافي)" },
    hours: { fr: "08h00 – 20h00 • Urgences 24/7", ar: "08:00 – 20:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },
  {
    id: "lun-labo",
    day: "lundi",
    specialtyId: "biologie",
    serviceTitle: { fr: "Laboratoire d'Analyses Médicales", ar: "مخبر التحاليل الطبية" },
    hours: { fr: "07h30 – 19h00 • Urgences 24/7", ar: "07:30 – 19:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },

  // MARDI
  {
    id: "mar-pma",
    day: "mardi",
    specialtyId: "pma",
    serviceTitle: { fr: "Consultations PMA", ar: "استشارات المساعدة الطبية على الإنجاب (PMA)" },
    hours: { fr: "08h30 – 16h30", ar: "08:30 – 16:30" },
    location: { fr: "Étage 2 — Centre PMA", ar: "الطابق 2 — مركز PMA" },
    featured: true,
  },
  {
    id: "mar-gastro",
    day: "mardi",
    specialtyId: "gastrologie",
    serviceTitle: { fr: "Gastrologie & Endoscopie", ar: "طب الجهاز الهضمي والتنظير" },
    hours: { fr: "08h30 – 15h30", ar: "08:30 – 15:30" },
    location: { fr: "RDC (0) — Endoscopie", ar: "الطابق الأرضي (0) — التنظير" },
  },
  {
    id: "mar-gyneco",
    day: "mardi",
    specialtyId: "gynecologie",
    serviceTitle: { fr: "Gynécologie & Maternité", ar: "طب النساء والتوليد" },
    hours: { fr: "08h30 – 17h00", ar: "08:30 – 17:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "mar-chir",
    day: "mardi",
    specialtyId: "chirurgie",
    serviceTitle: { fr: "Chirurgie Générale", ar: "الجراحة العامة" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "mar-ped",
    day: "mardi",
    specialtyId: "pediatrie",
    serviceTitle: { fr: "Pédiatrie & Néonatologie", ar: "طب الأطفال وحديثي الولادة" },
    hours: { fr: "09h00 – 17h00", ar: "09:00 – 17:00" },
    location: { fr: "RDC (0)", ar: "الطابق الأرضي (0)" },
  },
  {
    id: "mar-radio",
    day: "mardi",
    specialtyId: "radiologie",
    serviceTitle: { fr: "Radiologie (Scanner / Échographie)", ar: "الأشعة (سكانير / إيكوغرافي)" },
    hours: { fr: "08h00 – 20h00 • Urgences 24/7", ar: "08:00 – 20:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },
  {
    id: "mar-labo",
    day: "mardi",
    specialtyId: "biologie",
    serviceTitle: { fr: "Laboratoire d'Analyses Médicales", ar: "مخبر التحاليل الطبية" },
    hours: { fr: "07h30 – 19h00 • Urgences 24/7", ar: "07:30 – 19:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },

  // MERCREDI
  {
    id: "mer-pma",
    day: "mercredi",
    specialtyId: "pma",
    serviceTitle: { fr: "Consultations PMA & Ponctions", ar: "استشارات ومتابعة مركز PMA" },
    hours: { fr: "08h30 – 16h30", ar: "08:30 – 16:30" },
    location: { fr: "Étage 2 — Centre PMA", ar: "الطابق 2 — مركز PMA" },
    featured: true,
  },
  {
    id: "mer-gyneco",
    day: "mercredi",
    specialtyId: "gynecologie",
    serviceTitle: { fr: "Gynécologie & Maternité", ar: "طب النساء والتوليد" },
    hours: { fr: "08h30 – 17h00", ar: "08:30 – 17:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "mer-chir",
    day: "mercredi",
    specialtyId: "chirurgie",
    serviceTitle: { fr: "Chirurgie Générale", ar: "الجراحة العامة" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "mer-anest",
    day: "mercredi",
    specialtyId: "anesthesie",
    serviceTitle: { fr: "Anesthésie / Réanimation", ar: "طب التخدير والإنعاش" },
    hours: { fr: "08h30 – 16h00", ar: "08:30 – 16:00" },
    location: { fr: "Étage 1", ar: "الطابق 1" },
  },
  {
    id: "mer-ped",
    day: "mercredi",
    specialtyId: "pediatrie",
    serviceTitle: { fr: "Pédiatrie & Néonatologie", ar: "طب الأطفال وحديثي الولادة" },
    hours: { fr: "09h00 – 17h00", ar: "09:00 – 17:00" },
    location: { fr: "RDC (0)", ar: "الطابق الأرضي (0)" },
  },
  {
    id: "mer-radio",
    day: "mercredi",
    specialtyId: "radiologie",
    serviceTitle: { fr: "Radiologie (Scanner / Échographie)", ar: "الأشعة (سكانير / إيكوغرافي)" },
    hours: { fr: "08h00 – 20h00 • Urgences 24/7", ar: "08:00 – 20:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },
  {
    id: "mer-labo",
    day: "mercredi",
    specialtyId: "biologie",
    serviceTitle: { fr: "Laboratoire d'Analyses Médicales", ar: "مخبر التحاليل الطبية" },
    hours: { fr: "07h30 – 19h00 • Urgences 24/7", ar: "07:30 – 19:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },

  // VENDREDI
  {
    id: "ven-urgences",
    day: "vendredi",
    specialtyId: "urgences",
    serviceTitle: { fr: "Urgences Médico-Chirurgicales 24/7", ar: "الاستعجالات الطبية والجراحية 24/24" },
    hours: { fr: "24h/24 — Garde complète", ar: "24/24 سا — مداومة كاملة" },
    location: { fr: "RDC (0) — Accès Urgences", ar: "الطابق الأرضي (0) — الاستعجالات" },
    featured: true,
    continuous: true,
  },
  {
    id: "ven-gyneco",
    day: "vendredi",
    specialtyId: "gynecologie",
    serviceTitle: { fr: "Gynécologie & Maternité (Garde)", ar: "طب النساء والتوليد (مداومة)" },
    hours: { fr: "24h/24 — Accouchements & Urgences", ar: "24/24 سا — ولادات واستعجالات" },
    location: { fr: "Étage 1 — Maternité", ar: "الطابق 1 — قسم الولادة" },
    continuous: true,
  },
  {
    id: "ven-ped",
    day: "vendredi",
    specialtyId: "pediatrie",
    serviceTitle: { fr: "Pédiatrie & Néonatologie", ar: "طب الأطفال وحديثي الولادة" },
    hours: { fr: "09h00 – 17h00 • Garde 24/7", ar: "09:00 – 17:00 • مداومة 24/24" },
    location: { fr: "RDC (0) & Néonatologie", ar: "الطابق الأرضي (0)" },
  },
  {
    id: "ven-radio",
    day: "vendredi",
    specialtyId: "radiologie",
    serviceTitle: { fr: "Radiologie & Scanner (Garde)", ar: "الأشعة والسكانير (مداومة)" },
    hours: { fr: "08h30 – 18h00 • Urgences 24/7", ar: "08:30 – 18:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },
  {
    id: "ven-labo",
    day: "vendredi",
    specialtyId: "biologie",
    serviceTitle: { fr: "Laboratoire d'Analyses (Garde)", ar: "مخبر التحاليل الطبية (مداومة)" },
    hours: { fr: "08h00 – 18h00 • Urgences 24/7", ar: "08:00 – 18:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },

  // SAMEDI
  {
    id: "sam-urgences",
    day: "samedi",
    specialtyId: "urgences",
    serviceTitle: { fr: "Urgences Médico-Chirurgicales 24/7", ar: "الاستعجالات الطبية والجراحية 24/24" },
    hours: { fr: "24h/24", ar: "24/24 سا" },
    location: { fr: "RDC (0)", ar: "الطابق الأرضي (0)" },
    continuous: true,
  },
  {
    id: "sam-gyneco",
    day: "samedi",
    specialtyId: "gynecologie",
    serviceTitle: { fr: "Gynécologie & Maternité", ar: "طب النساء والتوليد" },
    hours: { fr: "08h30 – 16h30 • Garde 24/7", ar: "08:30 – 16:30 • مداومة 24/24" },
    location: { fr: "Étage 1 & RDC", ar: "الطابق 1 والطابق الأرضي" },
  },
  {
    id: "sam-ped",
    day: "samedi",
    specialtyId: "pediatrie",
    serviceTitle: { fr: "Pédiatrie & Néonatologie", ar: "طب الأطفال وحديثي الولادة" },
    hours: { fr: "09h00 – 16h30", ar: "09:00 – 16:30" },
    location: { fr: "RDC (0)", ar: "الطابق الأرضي (0)" },
  },
  {
    id: "sam-radio",
    day: "samedi",
    specialtyId: "radiologie",
    serviceTitle: { fr: "Radiologie (Scanner / Échographie)", ar: "الأشعة (سكانير / إيكوغرافي)" },
    hours: { fr: "08h00 – 19h00 • Urgences 24/7", ar: "08:00 – 19:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },
  {
    id: "sam-labo",
    day: "samedi",
    specialtyId: "biologie",
    serviceTitle: { fr: "Laboratoire d'Analyses Médicales", ar: "مخبر التحاليل الطبية" },
    hours: { fr: "07h30 – 18h00 • Urgences 24/7", ar: "07:30 – 18:00 • استعجالات 24/24" },
    location: { fr: "Niveau -1", ar: "الطابق (-1)" },
    continuous: true,
  },
];

// Demo Patient Portal Record
export const DEMO_PATIENT_ACCESS = {
  code: "LBF-2026-842",
  birthDate: "1991-05-14",
  patientName: { fr: "Amine B. (Dossier Démo)", ar: "أمين ب. (ملف تجريبي)" },
  dossierDate: { fr: "15 Décembre 2026", ar: "15 ديسمبر 2026" },
  prescribingDoctor: { fr: "Dr. Belghanem Farid — Gastro-entérologie", ar: "د. بلغانم فريد — طب الجهاز الهضمي" },
  labReport: {
    id: "BIO-2026-0842",
    title: {
      fr: "Bilan Biologique Complet (Hématologie & Biochimie)",
      ar: "التحليل البيولوجي الشامل (أمراض الدم والكيمياء الحيوية)",
    },
    status: { fr: "Disponible", ar: "متوفر" },
    validatedBy: {
      fr: "Dr. K. Benali — Biologiste Responsable",
      ar: "د. ك. بن علي — طبيب بيولوجي مسؤول",
    },
    date: { fr: "15/12/2026 à 11h20", ar: "2026/12/15 على الساعة 11:20" },
    rows: [
      {
        parameter: { fr: "Hémoglobine (Hb)", ar: "الهيموغلوبين (Hb)" },
        value: "14.2",
        unit: "g/dL",
        reference: "13.0 – 17.0",
        flag: "normal" as const,
      },
      {
        parameter: { fr: "Leucocytes (GB)", ar: "كريات الدم البيضاء (GB)" },
        value: "6.4",
        unit: "G/L",
        reference: "4.0 – 10.0",
        flag: "normal" as const,
      },
      {
        parameter: { fr: "Plaquettes", ar: "الصفائح الدموية" },
        value: "248",
        unit: "G/L",
        reference: "150 – 400",
        flag: "normal" as const,
      },
      {
        parameter: { fr: "Glycémie à jeun", ar: "نسبة السكر في الدم صائماً" },
        value: "0.92",
        unit: "g/L",
        reference: "0.70 – 1.10",
        flag: "normal" as const,
      },
      {
        parameter: { fr: "CRP (Protéine C-Réactive)", ar: "البروتين المتفاعل (CRP)" },
        value: "< 3.0",
        unit: "mg/L",
        reference: "< 5.0",
        flag: "normal" as const,
      },
      {
        parameter: { fr: "TSH Ultrasensible", ar: "هرمون الغدة الدرقية (TSH)" },
        value: "1.84",
        unit: "mUI/L",
        reference: "0.40 – 4.00",
        flag: "normal" as const,
      },
    ],
    conclusion: {
      fr: "Bilan hématologique, glycémique, inflammatoire et thyroïdien entièrement dans les valeurs usuelles de référence.",
      ar: "جميع نتائج تحاليل الدم والسكر والالتهاب والغدة الدرقية ضمن القيم المرجعية الطبيعية.",
    },
  },
  radiologyReport: {
    id: "RAD-2026-1194",
    title: {
      fr: "Compte-rendu Scanner Abdomino-Pelvien — Siemens SOMATOM go.",
      ar: "تقرير السكانير للبطن والحوض — جهاز Siemens SOMATOM go.",
    },
    status: { fr: "Validé par Radiologue", ar: "معتمد من طبيب الأشعة" },
    validatedBy: {
      fr: "Dr. S. Mansouri — Médecin Radiologue",
      ar: "د. س. منصوري — طبيب أخصائي في الأشعة",
    },
    date: { fr: "15/12/2026 à 14h05", ar: "2026/12/15 على الساعة 14:05" },
    technique: {
      fr: "Acquisition hélicoïdale basse dose réalisée sur scanner Siemens Healthineers SOMATOM go., coupes fines millimétriques avec reconstructions multiplanaires.",
      ar: "فحص حلزوني منخفض الإشعاع أُجري على جهاز Siemens Healthineers SOMATOM go. بمقاطع دقيقة وإعادة بناء متعددة المستويات.",
    },
    findings: [
      {
        fr: "Foie de taille et de morphologie normales, contours réguliers, sans lésion focale décelable.",
        ar: "الكبد بحجم وشكل طبيعيين وبحواف منتظمة دون أي آفة بؤرية.",
      },
      {
        fr: "Vésicule biliaire alithiasique à paroi fine ; voies biliaires intra et extra-hépatiques non dilatées.",
        ar: "المرارة خالية من الحصوات وذات جدار رقيق، والقنوات الصفراوية غير متوسعة.",
      },
      {
        fr: "Rate, pancréas et reins d'aspect normal, sans dilatation des cavités pyélocalicielles.",
        ar: "الطحال والبنكرياس والكليتان بمظهر طبيعي دون أي توسع في المسالك البولية.",
      },
    ],
    conclusion: {
      fr: "Examen tomodensitométrique abdomino-pelvien sans anomalie évolutive décelable ce jour.",
      ar: "فحص السكانير للبطن والحوض طبيعي تماماً ولا يظهر أي خلل مرضي.",
    },
  },
};

export type GalleryCategoryId = "architecture" | "imagerie" | "blocs" | "hebergement";

export interface GalleryItem {
  id: string;
  category: GalleryCategoryId;
  title: BilingualText;
  caption: BilingualText;
  tag: BilingualText;
  image: string;
  objectPosition?: string;
  featured?: boolean;
}

export const GALLERY_TABS: { id: GalleryCategoryId; label: BilingualText }[] = [
  { id: "architecture", label: { fr: "Architecture & Accueil", ar: "الهندسة والاستقبال" } },
  { id: "imagerie", label: { fr: "Imagerie & Laboratoire", ar: "الأشعة والمخبر" } },
  { id: "blocs", label: { fr: "Blocs & Endoscopie", ar: "قاعات العمليات والتنظير" } },
  { id: "hebergement", label: { fr: "Chambres & Suites VIP", ar: "الغرف والأجنحة VIP" } },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  // 1. Architecture & Accueil (5 curated architectural shots — featured 2-col hero + 4 balanced cards)
  {
    id: "gal-hero-accueil",
    category: "architecture",
    featured: true,
    title: {
      fr: "Hall d'Accueil & Monogramme 3D LBF",
      ar: "بهو الاستقبال الرئيسي وشعار LBF ثلاثي الأبعاد",
    },
    caption: {
      fr: "Comptoir sculptural rétro-éclairé, boiseries de noyer et orientation immédiate dès votre entrée au rez-de-chaussée.",
      ar: "مكتب استقبال منحوت بإضاءة دافئة وخشب الجوز مع استقبال فندقي وتوجيه فوري في الطابق الأرضي.",
    },
    tag: { fr: "RDC (0) • Accueil", ar: "الطابق الأرضي • الاستقبال" },
    image: "/images/hero-accueil.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-facade-entrance",
    category: "architecture",
    title: {
      fr: "Entrée Principale — LBF Tipaza",
      ar: "المدخل الرئيسي — تيبازة",
    },
    caption: {
      fr: "Portail monumental anthracite et verre avec enseigne bilingue illuminée, Ilot 264, Lot 10 à Tipaza.",
      ar: "واجهة عصرية بالرمادي الداكن والزجاج مع لافتة المؤسسة المضيئة في الجزيرة 264، القطعة 10 تيبازة.",
    },
    tag: { fr: "Entrée Principale", ar: "المدخل الرئيسي" },
    image: "/images/facade-entrance.jpg",
    objectPosition: "center 55%",
  },
  {
    id: "gal-atrium-dir",
    category: "architecture",
    title: {
      fr: "Atrium Vitré & Signalétique des Étages",
      ar: "البهو الزجاجي ودليل الطوابق",
    },
    caption: {
      fr: "Double hauteur vitrée baignée de lumière naturelle et répertoire officiel des 7 niveaux de soins.",
      ar: "مساحة زجاجية عالية غنية بالضوء الطبيعي مع لوحة توجيه واضحة لجميع الطوابق السبعة.",
    },
    tag: { fr: "Niveaux -1 à 5", ar: "الطوابق -1 إلى 5" },
    image: "/images/atrium-directory.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-reception-lounge",
    category: "architecture",
    title: {
      fr: "Salon d'Attente Végétalisé",
      ar: "فضاء الانتظار الهادئ",
    },
    caption: {
      fr: "Espace lounge apaisant orné de plantes naturelles et ouvert sur la lumière méditerranéenne de Tipaza.",
      ar: "مقاعد مريحة ونباتات طبيعية ضمن أجواء مشمسة وهادئة تبعث على الطمأنينة قبل الاستشارة.",
    },
    tag: { fr: "Salon Patient", ar: "قاعة الانتظار" },
    image: "/images/reception-lounge.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-facade-sunburst",
    category: "architecture",
    title: {
      fr: "Architecture Contemporaine — 7 Niveaux",
      ar: "الهندسة المعمارية — 7 طوابق",
    },
    caption: {
      fr: "Volumes épurés en anthracite et blanc abritant l'ensemble des pôles médicaux, chirurgicaux et PMA.",
      ar: "تصميم معماري عصري يجمع كافة الأقطاب الطبية والجراحية ومركز المساعدة على الإنجاب في مبنى واحد.",
    },
    tag: { fr: "Façade Extérieure", ar: "الواجهة الخارجية" },
    image: "/images/facade-sunburst.jpg",
    objectPosition: "center 40%",
  },

  // 2. Imagerie & Laboratoire (5 curated shots — featured 2-col wide lab + 4 machines)
  {
    id: "gal-labo-bio",
    category: "imagerie",
    featured: true,
    title: {
      fr: "Laboratoire de Biologie Clinique Intégré",
      ar: "مخبر البيولوجيا والتحاليل الطبية المدمج",
    },
    caption: {
      fr: "Chaîne d'automates d'analyses (biochimie, hématologie, hormonologie PMA) et microscopie optique pour des résultats rapides.",
      ar: "منصة متكاملة من أجهزة التحاليل الآلية والمجهر الطبي لإنجاز كافة التحاليل بدقة وسرعة 7 أيام/7.",
    },
    tag: { fr: "Niveau -1 • Biologie", ar: "الطابق -1 • المخبر" },
    image: "/images/labo-biologie.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-scanner",
    category: "imagerie",
    title: {
      fr: "Scanner Siemens SOMATOM go.",
      ar: "سكانير Siemens SOMATOM go.",
    },
    caption: {
      fr: "Tomodensitométrie multicoupes basse dose dernière génération avec comptes-rendus rapides.",
      ar: "تصوير طبقي محوري حديث بجرعة إشعاع منخفضة ودقة تشخيصية فائقة.",
    },
    tag: { fr: "Niveau -1 • Scanner", ar: "الطابق -1 • سكانير" },
    image: "/images/scanner-radiologie.jpg",
    objectPosition: "center 58%",
  },
  {
    id: "gal-xray",
    category: "imagerie",
    title: {
      fr: "Radiologie Siemens MULTIX Impact E",
      ar: "الأشعة الرقمية Siemens MULTIX",
    },
    caption: {
      fr: "Radiographie numérique osseuse et thoracique haute définition disponible 7j/7.",
      ar: "تصوير شعاعي رقمي عالي الدقة للصدر والعظام متوفر طوال الأسبوع.",
    },
    tag: { fr: "Niveau -1 • Radio", ar: "الطابق -1 • الأشعة" },
    image: "/images/radiologie-xray.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-mammo",
    category: "imagerie",
    title: {
      fr: "Mammographie Numérique Siemens",
      ar: "الماموغراف الرقمي Siemens",
    },
    caption: {
      fr: "Dépistage sénologique de haute précision dans une salle calme et respectueuse de l'intimité.",
      ar: "فحص وتشخيص مبكر لأمراض الثدي بدقة عالية في فضاء يحفظ خصوصية المريضة.",
    },
    tag: { fr: "Niveau -1 • Mammo", ar: "الطابق -1 • الماموغراف" },
    image: "/images/mammographie-siemens.jpg",
    objectPosition: "center 35%",
  },
  {
    id: "gal-icsi",
    category: "imagerie",
    title: {
      fr: "Station ICSI — Olympus IX73 & Sterica",
      ar: "محطة الحقن المجهري — Olympus IX73",
    },
    caption: {
      fr: "Micromanipulation cellulaire RI Integra 3 en salle blanche dédiée aux protocoles FIV et ICSI.",
      ar: "منظومة حقن مجهري عالية الدقة في غرفة معقّمة خاصة ببروتوكولات أطفال الأنابيب.",
    },
    tag: { fr: "Étage 2 • PMA", ar: "الطابق 2 • PMA" },
    image: "/images/pma-care.jpg",
    objectPosition: "center 55%",
  },

  // 3. Blocs & Endoscopie (5 curated shots — featured surgical team in action!)
  {
    id: "gal-team-or",
    category: "blocs",
    featured: true,
    title: {
      fr: "Équipe Chirurgicale LBF en Intervention",
      ar: "الفريق الجراحي للمؤسسة الاستشفائية LBF أثناء العملية",
    },
    caption: {
      fr: "Prise en charge multidisciplinaire au bloc opératoire selon les protocoles stricts d'asepsie et de sécurité anesthésique.",
      ar: "عمل جماعي دقيق داخل قاعة العمليات وفق أعلى معايير التعقيم والأمان الجراحي والتخديري.",
    },
    tag: { fr: "Étage 1 • Équipe Bloc", ar: "الطابق 1 • الفريق الجراحي" },
    image: "/images/equipe-chirurgie.jpg",
    objectPosition: "center 22%",
  },
  {
    id: "gal-bloc-1",
    category: "blocs",
    title: {
      fr: "Bloc Principal — ALVO Serenada & C-Arm",
      ar: "قاعة العمليات — ALVO Serenada و C-Arm",
    },
    caption: {
      fr: "Table chirurgicale électro-hydraulique ALVO, éclairage LED double coupole et amplificateur de brillance.",
      ar: "طاولة جراحية كهربائية ALVO، إضاءة LED مزدوجة وجهاز تصوير شعاعي جراحي متحرك.",
    },
    tag: { fr: "Étage 1 • Chirurgie", ar: "الطابق 1 • الجراحة" },
    image: "/images/bloc-operatoire.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-endoscopie",
    category: "blocs",
    title: {
      fr: "Unité d'Endoscopie — Fujifilm & Hill-Rom",
      ar: "وحدة التنظير الهضمي — Fujifilm و Hill-Rom",
    },
    caption: {
      fr: "Salle d'explorations digestives équipée d'une colonne vidéo Fujifilm, armoire stérile et station d'anesthésie.",
      ar: "قاعة مخصصة للتنظير الهضمي مجهزة بعمود Fujifilm وخزانة تعقيم ومحطة تخدير لضمان راحة المريض.",
    },
    tag: { fr: "RDC (0) • Endoscopie", ar: "الطابق الأرضي • التنظير" },
    image: "/images/unite-endoscopie.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-delivery",
    category: "blocs",
    title: {
      fr: "Salle d'Obstétrique — ALVO Preludium",
      ar: "قاعة الولادة وطب النساء — ALVO Preludium",
    },
    caption: {
      fr: "Espace maternité doté d'un échographe sur place et d'une station d'anesthésie dédiée.",
      ar: "قاعة ولادة وتدخلات نسائية مجهزة بجهاز إيكوغرافي ومحطة تخدير متكاملة.",
    },
    tag: { fr: "Étage 1 • Maternité", ar: "الطابق 1 • الولادة" },
    image: "/images/salle-accouchement.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-bloc-2",
    category: "blocs",
    title: {
      fr: "Éclairage Chirurgical ALVO Vela",
      ar: "الإضاءة الجراحية ALVO Vela",
    },
    caption: {
      fr: "Colonne technique suspendue et traitement d'air chirurgical pour une précision opératoire optimale.",
      ar: "عمود تقني معلق ومعالجة هواء جراحية فائقة التعقيم لضمان أعلى مستويات السلامة.",
    },
    tag: { fr: "Étage 1 • Bloc", ar: "الطابق 1 • العمليات" },
    image: "/images/bloc-chirurgie-2.jpg",
    objectPosition: "center 42%",
  },

  // 4. Chambres & Suites VIP (5 curated hospitality shots)
  {
    id: "gal-suite-vip-wide",
    category: "hebergement",
    featured: true,
    title: {
      fr: "Suite Maternité VIP — Lit Hillrom & Berceau",
      ar: "جناح الولادة الفاخر — سرير Hillrom ومهد المولود",
    },
    caption: {
      fr: "Chambre privative alliant literie médicalisée Hillrom, berceau néonatal, TV grand écran, boiseries et espace famille.",
      ar: "جناح خاص يجمع بين سرير Hillrom الطبي ومهد حديث الولادة وشاشة تلفاز ومساحة مريحة للعائلة.",
    },
    tag: { fr: "Suites VIP • Maternité", ar: "أجنحة VIP • الولادة" },
    image: "/images/suite-vip-wide.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-suite-bath",
    category: "hebergement",
    title: {
      fr: "Salle de Bain Privée — Travertin & Miroir LBF",
      ar: "حمام الجناح الخاص — رخام الترافرتين ومرآة LBF",
    },
    caption: {
      fr: "Finitions hôtelières 5 étoiles : pierre travertin, miroir LED gravé LBF Private Hospital et linge brodé.",
      ar: "تشطيبات فندقية فاخرة من حجر الترافرتين، مرآة LED محفورة بشعار LBF ومناشف مطرزة بعناية.",
    },
    tag: { fr: "Hospitalité VIP", ar: "ضيافة VIP" },
    image: "/images/suite-salle-bain.jpg",
    objectPosition: "center",
  },
  {
    id: "gal-suite-vip",
    category: "hebergement",
    title: {
      fr: "Suite Privée — Boiseries & Banquette",
      ar: "الجناح الخاص — لمسات الخشب والراحة",
    },
    caption: {
      fr: "Encadrement en noyer et vert profond, banquette capitonnée, dressing intégré et lumière naturelle.",
      ar: "تصميم دافئ يجمع بين خشب الجوز والأخضر الهادئ، مقعد مريح وخزانة مدمجة.",
    },
    tag: { fr: "Étages 3 & 4 • VIP", ar: "الطابقان 3 و 4 • VIP" },
    image: "/images/suite-vip.jpg",
    objectPosition: "center 45%",
  },
  {
    id: "gal-chambre-indiv",
    category: "hebergement",
    title: {
      fr: "Chambre Individuelle d'Hospitalisation",
      ar: "غرفة استشفاء فردية",
    },
    caption: {
      fr: "Lit électrique Hillrom, fluides médicaux encastrés sur panneau bois et fauteuil confort pour votre proche.",
      ar: "سرير كهربائي Hillrom، مخارج طبية مدمجة بإطار خشبي ومقعد جلدي مريح للمرافق.",
    },
    tag: { fr: "Étages 2 & 3 • 201–312", ar: "الطابقان 2 و 3 • 201–312" },
    image: "/images/chambre-individuelle.jpg",
    objectPosition: "center 50%",
  },
  {
    id: "gal-room-1",
    category: "hebergement",
    title: {
      fr: "Unité d'Hospitalisation Lumineuse",
      ar: "قسم الاستشفاء المضيء",
    },
    caption: {
      fr: "Grandes fenêtres verticales, hygiène irréprochable et équipement complet pour une récupération sereine.",
      ar: "نوافذ طويلة تسمح بدخول الإضاءة الطبيعية مع معايير نظافة فائقة لتعزيز سرعة التعافي.",
    },
    tag: { fr: "Hospitalisation", ar: "قسم الاستشفاء" },
    image: "/images/chambre-vip.jpg",
    objectPosition: "center",
  },
];

export interface FounderProfile {
  id: string;
  name: BilingualText;
  title: BilingualText;
  specialty: BilingualText;
  bio: BilingualText;
  image: string;
  objectPosition: string;
  instagramHandle: string;
  instagramUrl: string;
  specialtyId: SpecialtyId;
  badge: BilingualText;
}

export const HOSPITAL_FILM = {
  src: "/videos/lbf-film.mp4",
  bgSrc: "/videos/lbf-film-bg.mp4",
  poster: "/images/hero-accueil.jpg",
  title: {
    fr: "LBF Private Hospital — L'excellence médicale au cœur de Tipaza",
    ar: "المؤسسة الاستشفائية الخاصة LBF — التميّز الطبي في قلب تيبازة",
  },
  duration: "0:07",
} as const;

export const FOUNDERS: FounderProfile[] = [
  {
    id: "dr-awatef-chebila",
    name: {
      fr: "Dr. Awatef Chebila (épse Lemdani)",
      ar: "د. عواطف شبيلة (حرم لمداني)",
    },
    title: {
      fr: "Co-Fondatrice & Directrice Générale (CEO)",
      ar: "المؤسِّسة المشاركة والمديرة العامة (CEO)",
    },
    specialty: {
      fr: "Gynécologue-Obstétricienne • Spécialiste PMA (+35 ans d'expérience)",
      ar: "طبيبة أخصائية في أمراض النساء والتوليد والمساعدة على الإنجاب (+35 سنة خبرة)",
    },
    bio: {
      fr: "Avec plus de 35 ans d'expérience en santé reproductive, fertilité du couple, suivi de grossesse, colposcopie et chirurgie gynécologique, elle dirige LBF Private Hospital avec exigence scientifique et humanité.",
      ar: "بخبرة تفوق 35 عاماً في الصحة الإنجابية، خصوبة الزوجين، متابعة الحمل، تنظير عنق الرحم والجراحة النسائية، تقود المؤسسة الاستشفائية الخاصة LBF برؤية تجمع بين الدقة الطبية والإنسانية.",
    },
    image: "/images/dr-chebila-awatef.jpg",
    objectPosition: "36% center",
    instagramHandle: "@dr_awatefchebila",
    instagramUrl: "https://www.instagram.com/dr_awatefchebila",
    specialtyId: "gynecologie",
    badge: { fr: "Co-Fondatrice • CEO", ar: "مؤسِّسة مشاركة • CEO" },
  },
  {
    id: "dr-djaffar-lemdani",
    name: {
      fr: "Dr. Djaffar Lemdani",
      ar: "د. جعفر لمداني",
    },
    title: {
      fr: "Co-Fondateur & Directeur Médical (Chief Medical Officer)",
      ar: "المؤسِّس المشارك والمدير الطبي (Chief Medical Officer)",
    },
    specialty: {
      fr: "Gynécologue-Obstétricien Spécialiste en PMA",
      ar: "طبيب أخصائي في أمراض النساء والتوليد والمساعدة على الإنجاب (PMA)",
    },
    bio: {
      fr: "Directeur médical de l'établissement et spécialiste reconnu en Procréation Médicalement Assistée, il supervise les protocoles cliniques et le rayonnement du Centre PMA de Tipaza.",
      ar: "بصفته المدير الطبي للمؤسسة وأخصائي المساعدة الطبية على الإنجاب، يشرف على البروتوكولات السريرية وتطوير مركز PMA المرجعي في تيبازة.",
    },
    image: "/images/dr-lemdani-djaffar.jpg",
    objectPosition: "30% center",
    instagramHandle: "@dr_lemdanidjaffar",
    instagramUrl: "https://www.instagram.com/dr_lemdanidjaffar",
    specialtyId: "pma",
    badge: { fr: "Co-Fondateur • CMO", ar: "مؤسِّس مشارك • المدير الطبي" },
  },
  {
    id: "dr-mohammed-radjah",
    name: {
      fr: "Dr. Mohammed Radjah",
      ar: "د. محمد راجح",
    },
    title: {
      fr: "Co-Fondateur",
      ar: "المؤسِّس المشارك",
    },
    specialty: {
      fr: "Médecin Gynécologue-Obstétricien • Fondateur & CEO (Clinique Les Orangers)",
      ar: "طبيب أخصائي في أمراض النساء والتوليد • مؤسس ومدير عيادة Les Orangers",
    },
    bio: {
      fr: "Praticien chevronné et bâtisseur d'établissements de santé privés en Algérie, il apporte son expérience clinique et managériale au service de la qualité des soins à LBF Private Hospital.",
      ar: "طبيب أخصائي ورائد في تأسيس المؤسسات الصحية الخاصة في الجزائر، يضع خبرته الطبية والإدارية في خدمة جودة الرعاية الصحية بالمؤسسة الاستشفائية LBF.",
    },
    image: "/images/dr-radjah-mohammed.jpg",
    objectPosition: "38% center",
    instagramHandle: "@dr_radjahmohamed",
    instagramUrl: "https://www.instagram.com/dr_radjahmohamed",
    specialtyId: "gynecologie",
    badge: { fr: "Co-Fondateur", ar: "مؤسِّس مشارك" },
  },
];

export type TeamFilterId =
  | "all"
  | "pma-gyneco"
  | "chirurgie-gastro"
  | "anesthesie"
  | "pediatrie-pharmacie";

export const TEAM_FILTER_TABS: { id: TeamFilterId; label: BilingualText }[] = [
  { id: "all", label: { fr: "Toute l'équipe", ar: "جميع الأخصائيين" } },
  { id: "pma-gyneco", label: { fr: "PMA & Gynécologie", ar: "PMA وطب النساء" } },
  { id: "chirurgie-gastro", label: { fr: "Chirurgie & Gastro", ar: "الجراحة والهضم" } },
  { id: "anesthesie", label: { fr: "Anesthésie & Réa", ar: "التخدير والإنعاش" } },
  { id: "pediatrie-pharmacie", label: { fr: "Pédiatrie & Pharmacie", ar: "الأطفال والصيدلة" } },
];

export interface TeamMember {
  id: string;
  name: BilingualText;
  role: BilingualText;
  teamFilter: Exclude<TeamFilterId, "all">;
  specialtyId: SpecialtyId;
  bio: BilingualText;
  motto: BilingualText;
  expertise: BilingualText[];
  image: string;
  objectPosition?: string;
}

export const MEDICAL_TEAM: TeamMember[] = [
  {
    id: "dr-saboundji-sabrina",
    name: {
      fr: "Dr. Saboundji Sabrina",
      ar: "د. صابونجي صبرينة",
    },
    role: {
      fr: "Embryologiste — Chef de département du laboratoire PMA",
      ar: "أخصائية علم الأجنة — رئيسة مخبر المساعدة على الإنجاب (PMA)",
    },
    teamFilter: "pma-gyneco",
    specialtyId: "pma",
    bio: {
      fr: "Spécialiste en biologie de la reproduction et en assistance médicale à la procréation (AMP), responsable de la qualité embryologique au 2e étage.",
      ar: "أخصائية في بيولوجيا التكاثر والمساعدة الطبية على الإنجاب، مسؤولة عن الدقة المخبرية وجودة زراعة الأجنة في الطابق الثاني.",
    },
    motto: {
      fr: "Mettre la science et la précision au service de l'espoir des couples.",
      ar: "تسخير العلم والدقة في خدمة أمل الأزواج نحو الأبوة والأمومة.",
    },
    expertise: [
      {
        fr: "Direction du laboratoire d'embryologie et technologies de pointe en fertilité",
        ar: "الإشراف على مخبر الأجنة وتقنيات الخصوبة الحديثة",
      },
      {
        fr: "Étude, manipulation et suivi des ovocytes, spermatozoïdes et embryons",
        ar: "دراسة ومعالجة ومتابعة البويضات والنطاف والأجنة",
      },
      {
        fr: "Accompagnement biologique personnalisé au cœur du projet parental",
        ar: "مرافقة مخبرية دقيقة ومخصّصة طوال مسار الإنجاب",
      },
    ],
    image: "/images/dr-saboundji-sabrina.jpg",
    objectPosition: "center 22%",
  },
  {
    id: "chebana-chiraz",
    name: {
      fr: "Chebana Chiraz",
      ar: "شبانة شيراز",
    },
    role: {
      fr: "Embryologiste — Laboratoire PMA",
      ar: "أخصائية علم الأجنة — مخبر PMA",
    },
    teamFilter: "pma-gyneco",
    specialtyId: "pma",
    bio: {
      fr: "Embryologiste formée aux derniers protocoles de reproduction assistée, dédiée à la précision cellulaire en laboratoire PMA.",
      ar: "أخصائية علم أجنة متكوّنة على أحدث بروتوكولات وتقنيات المساعدة الطبية على الإنجاب داخل مخبر LBF.",
    },
    motto: {
      fr: "Transformer la science en espoir et accompagner chaque couple vers la parentalité.",
      ar: "تحويل الدقة العلمية إلى أمل ومرافقة الأزواج نحو حلم الوالدية.",
    },
    expertise: [
      {
        fr: "Fécondation In Vitro (FIV) et micro-injection (ICSI)",
        ar: "التلقيح الاصطناعي (FIV) والحقن المجهري (ICSI)",
      },
      {
        fr: "Vitrification et dévitrification des embryons",
        ar: "تجميد وإذابة الأجنة بتقنية التزجيج الدقيقة",
      },
      {
        fr: "Congélation et préservation du sperme",
        ar: "تجميد وحفظ السائل المنوي وفق المعايير المخبرية",
      },
    ],
    image: "/images/chebana-chiraz.jpg",
    objectPosition: "center 22%",
  },
  {
    id: "dr-hamidaoui-souheila",
    name: {
      fr: "Dr. Hamidaoui Souheila",
      ar: "د. حميداوي سهيلة",
    },
    role: {
      fr: "Spécialiste en Gynécologie-Obstétrique",
      ar: "طبيبة أخصائية في أمراض النساء والتوليد",
    },
    teamFilter: "pma-gyneco",
    specialtyId: "gynecologie",
    bio: {
      fr: "Accompagnement attentif de la femme à chaque étape : suivi de grossesse, échographie avancée 3D/4D, accouchement sécurisé et chirurgie gynécologique.",
      ar: "مرافقة طبية واثقة للمرأة في كل مرحلة: متابعة الحمل، التصوير 3D/4D، الولادة الآمنة وجراحة أمراض النساء.",
    },
    motto: {
      fr: "Parce que chaque femme mérite un accompagnement médical de confiance.",
      ar: "لأن كل امرأة تستحق مرافقة طبية موثوقة وهادئة.",
    },
    expertise: [
      {
        fr: "Suivi de grossesse, accouchement sécurisé et césarienne",
        ar: "متابعة الحمل، الولادة الآمنة والعمليات القيصرية",
      },
      {
        fr: "Échographie obstétricale 3D/4D Doppler",
        ar: "التصوير بالموجات فوق الصوتية ثلاثي ورباعي الأبعاد 3D/4D",
      },
      {
        fr: "Pathologie mammaire et chirurgie gynécologique",
        ar: "تشخيص وعلاج أمراض الثدي والجراحة النسائية",
      },
    ],
    image: "/images/dr-hamidaoui-souheila.jpg",
    objectPosition: "center 18%",
  },
  {
    id: "dr-bouasria-islam",
    name: {
      fr: "Dr. Bouasria Mohamed Islam",
      ar: "د. بوعسرية محمد إسلام",
    },
    role: {
      fr: "Spécialiste en Chirurgie Générale",
      ar: "طبيب أخصائي في الجراحة العامة",
    },
    teamFilter: "chirurgie-gastro",
    specialtyId: "chirurgie",
    bio: {
      fr: "Chirurgien viscéral et mini-invasif alliant techniques modernes par cœlioscopie, laser et approche profondément humaine.",
      ar: "جراح متخصص في الجراحة العامة والمنظار، يجمع بين التقنيات الجراحية الحديثة بالليزر والتعامل الإنساني القريب من المريض.",
    },
    motto: {
      fr: "Allier expertise chirurgicale de pointe et approche humaine pour offrir les meilleurs soins.",
      ar: "الجمع بين الخبرة الجراحية الحديثة والمقاربة الإنسانية لتقديم أفضل رعاية.",
    },
    expertise: [
      {
        fr: "Chirurgie cœlioscopique, cancérologique & gynécologique (endométriose, hystérectomie)",
        ar: "جراحة المنظار، جراحة الأورام والجراحة النسائية (بطانة الرحم المهاجرة)",
      },
      {
        fr: "Chirurgie infantile, esthétique & proctologique",
        ar: "جراحة الأطفال، الجراحة التجميلية وجراحة الشرج",
      },
      {
        fr: "Hernies, éventrations, goitre & techniques modernes au laser",
        ar: "جراحة الفتق والغدة الدرقية والتدخلات الحديثة بالليزر",
      },
      {
        fr: "Urgences chirurgicales 24/7 & circoncisions",
        ar: "الاستعجالات الجراحية على مدار الساعة والختان الطبي",
      },
    ],
    image: "/images/dr-bouasria-islam.jpg",
    objectPosition: "center 15%",
  },
  {
    id: "dr-belghanem-farid",
    name: {
      fr: "Dr. Belghanem Farid",
      ar: "د. بلغانم فريد",
    },
    role: {
      fr: "Spécialiste en Gastro-Entérologie & Endoscopie Digestive",
      ar: "طبيب أخصائي في أمراض الجهاز الهضمي والتنظير",
    },
    teamFilter: "chirurgie-gastro",
    specialtyId: "gastrologie",
    bio: {
      fr: "Expert en endoscopie interventionnelle et thérapeutique au sein de l'unité d'endoscopie Fujifilm du rez-de-chaussée.",
      ar: "خبير في التنظير الهضمي التشخيصي والعلاجي والتداخلي ضمن وحدة التنظير الحديثة Fujifilm بالطابق الأرضي.",
    },
    motto: {
      fr: "Votre santé digestive, entre des mains expertes.",
      ar: "صحتكم الهضمية بين أيدٍ طبية خبيرة.",
    },
    expertise: [
      {
        fr: "Endoscopie interventionnelle & thérapeutique",
        ar: "التنظير الهضمي التداخلي والعلاجي المتقدم",
      },
      {
        fr: "CPRE & pose de prothèses biliaires et digestives",
        ar: "تنظير القنوات الصفراوية (CPRE) وتركيب الدعامات",
      },
      {
        fr: "Coloscopie & fibroscopie sous anesthésie générale",
        ar: "تنظير القولون والمعدة تحت تخدير عام مريح",
      },
      {
        fr: "Suivi complet des pathologies digestives & proctologie médicale",
        ar: "المتابعة الشاملة لأمراض الجهاز الهضمي وأمراض الشرج الطبية",
      },
    ],
    image: "/images/dr-belghanem-farid.jpg",
    objectPosition: "center 15%",
  },
  {
    id: "dr-chellali",
    name: {
      fr: "Dr. Chellali Mohamed Reda",
      ar: "د. شلالي محمد رضا",
    },
    role: {
      fr: "Spécialiste en Anesthésie – Réanimation",
      ar: "طبيب أخصائي في التخدير والإنعاش",
    },
    teamFilter: "anesthesie",
    specialtyId: "anesthesie",
    bio: {
      fr: "Médecin anesthésiste-réanimateur dédié à la sécurité opératoire, à l'accouchement sans douleur et à l'analgésie moderne.",
      ar: "أخصائي في التخدير والإنعاش يضمن الأمان التام خلال العمليات الجراحية، الولادة بدون ألم وتسكين الألم الحديث بعد الجراحة.",
    },
    motto: {
      fr: "Assurer sécurité, confort et confiance à chacun de nos patients.",
      ar: "ضمان الأمان والراحة والثقة لكل مريض في جميع مراحل العلاج.",
    },
    expertise: [
      {
        fr: "Consultation pré-anesthésique & anesthésie pédiatrique",
        ar: "استشارة ما قبل التخدير والتخدير المخصّص للأطفال",
      },
      {
        fr: "Accouchement sans douleur (analgésie péridurale)",
        ar: "الولادة بدون ألم والمرافقة التخديرية أثناء الولادة",
      },
      {
        fr: "Analgésie post-opératoire & TAP Block échoguidé",
        ar: "تسكين الألم بعد العمليات وتقنية TAP Block الحديثة",
      },
    ],
    image: "/images/dr-chellali.jpg",
    objectPosition: "center 15%",
  },
  {
    id: "dr-khamis-abdelhakim",
    name: {
      fr: "Dr. Khamis Abdelhakim",
      ar: "د. خميس عبد الحكيم",
    },
    role: {
      fr: "Spécialiste en Anesthésie & Réanimation",
      ar: "طبيب أخصائي في التخدير والإنعاش",
    },
    teamFilter: "anesthesie",
    specialtyId: "anesthesie",
    bio: {
      fr: "Partenaire clé du bloc opératoire et de la maternité pour un parcours chirurgical et post-opératoire tout en confort et sécurité.",
      ar: "شريك أساسي في قاعات العمليات والولادة لضمان مسار جراحي واستشفائي آمن ومريح دون ألم.",
    },
    motto: {
      fr: "Votre sécurité et votre confort, entre de bonnes mains.",
      ar: "أمانكم وراحتكم بين أيدٍ طبية أمينة.",
    },
    expertise: [
      {
        fr: "Anesthésie pédiatrique & consultation pré-anesthésie",
        ar: "تخدير الأطفال والتقييم الدقيق قبل التخدير",
      },
      {
        fr: "Accouchement sans douleur",
        ar: "الولادة بدون ألم",
      },
      {
        fr: "Soulagement post-opératoire, réanimation & hospitalisation",
        ar: "تخفيف الألم بعد الجراحة، الإنعاش ومتابعة الاستشفاء",
      },
    ],
    image: "/images/dr-khamis-abdelhakim.jpg",
    objectPosition: "center 14%",
  },
  {
    id: "dr-sebak-ahlem",
    name: {
      fr: "Dr. Sebak Ahlem",
      ar: "د. سباك أحلام",
    },
    role: {
      fr: "Spécialiste en Pédiatrie & Néonatologie",
      ar: "طبيبة أخصائية في طب الأطفال وحديثي الولادة",
    },
    teamFilter: "pediatrie-pharmacie",
    specialtyId: "pediatrie",
    bio: {
      fr: "Pédiatre-néonatologue présente dès la salle de naissance pour veiller sur les nouveau-nés, nourrissons et enfants 24h/24.",
      ar: "أخصائية في طب الأطفال وحديثي الولادة ترافق المولود منذ لحظاته الأولى وتتابع نمو وصحة الأطفال على مدار الساعة.",
    },
    motto: {
      fr: "Votre enfant entre de bonnes mains dès ses premiers instants.",
      ar: "طفلكم بين أيدٍ أمينة وحانية منذ لحظاته الأولى.",
    },
    expertise: [
      {
        fr: "Prise en charge spécialisée des nouveau-nés dès la naissance",
        ar: "التكفل الطبي الدقيق بحديثي الولادة فور الولادة",
      },
      {
        fr: "Suivi de la croissance, nutrition et développement de l'enfant",
        ar: "متابعة النمو والتطور الصحي للرضيع والطفل",
      },
      {
        fr: "Consultations pédiatriques & urgences néonatales 24/7",
        ar: "استشارات طب الأطفال واستعجالات حديثي الولادة والأطفال 24/24",
      },
    ],
    image: "/images/dr-sebak-ahlem.jpg",
    objectPosition: "center 15%",
  },
  {
    id: "dr-essaheli-yasmine",
    name: {
      fr: "Dr. Essaheli Yasmine",
      ar: "د. الساحلي ياسمين",
    },
    role: {
      fr: "Pharmacienne Hospitalière",
      ar: "صيدلانية استشفائية",
    },
    teamFilter: "pediatrie-pharmacie",
    specialtyId: "biologie",
    bio: {
      fr: "Engagée au cœur du circuit hospitalier du médicament, elle garantit la traçabilité, la sécurité thérapeutique et la qualité des protocoles.",
      ar: "تشرف على مسار الدواء داخل المؤسسة الاستشفائية لضمان أقصى درجات الأمان الدوائي والجودة وراحة المرضى يومياً.",
    },
    motto: {
      fr: "Veiller chaque jour à la sécurité, la qualité et le bien-être de nos patients.",
      ar: "السهر اليومي على أمان الدواء وجودة الرعاية ورفاهية المرضى.",
    },
    expertise: [
      {
        fr: "Sécurisation et traçabilité du circuit hospitalier du médicament",
        ar: "تأمين وتتبع مسار الأدوية والمستلزمات داخل المستشفى",
      },
      {
        fr: "Coordination pharmaceutique avec les blocs opératoires et la maternité",
        ar: "التنسيق الصيدلاني المباشر مع قاعات العمليات والولادة ومركز PMA",
      },
      {
        fr: "Contrôle qualité et bon usage des traitements",
        ar: "مراقبة الجودة والاستعمال الآمن للبروتوكولات العلاجية",
      },
    ],
    image: "/images/dr-essaheli-yasmine.jpg",
    objectPosition: "center 15%",
  },
];

export interface PractitionerBrief {
  id: string;
  name: BilingualText;
  role: BilingualText;
  image: string;
  objectPosition?: string;
}

export function getPractitionersForSpecialty(
  specialtyId: SpecialtyId
): PractitionerBrief[] {
  const list: PractitionerBrief[] = [];

  for (const f of FOUNDERS) {
    const matchPma =
      specialtyId === "pma" &&
      (f.id === "dr-djaffar-lemdani" || f.id === "dr-awatef-chebila");
    const matchGyneco = specialtyId === "gynecologie";
    if (matchPma || matchGyneco) {
      list.push({
        id: f.id,
        name: f.name,
        role: f.title,
        image: f.id === "dr-awatef-chebila" ? "/images/dr-chebila-scrub.jpg" : f.image,
        objectPosition: f.id === "dr-awatef-chebila" ? "center 15%" : f.objectPosition,
      });
    }
  }

  for (const m of MEDICAL_TEAM) {
    if (m.specialtyId === specialtyId) {
      list.push({
        id: m.id,
        name: m.name,
        role: m.role,
        image: m.image,
        objectPosition: m.objectPosition,
      });
    }
  }

  return list;
}

export interface TestimonialItem {
  id: string;
  quote: BilingualText;
  author: BilingualText;
  department: BilingualText;
  sourceMeta: BilingualText;
  rating: 5;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "rev-soumia-mezouani",
    rating: 5,
    quote: {
      fr: "Je tiens à exprimer ma profonde gratitude envers l'ensemble du personnel de LBF Private Hospital pour les soins et l'attention prodigués durant mon hospitalisation. Votre professionnalisme, votre bienveillance et votre dévouement ont fait toute la différence dans cette épreuve. Que ce soit le personnel médical, infirmier ou administratif, chacun a su apporter réconfort et soutien avec une grande humanité.",
      ar: "أود أن أعبّر عن عميق امتناني لجميع طاقم المؤسسة الاستشفائية الخاصة LBF على الرعاية والاهتمام اللذين قدّمتموهما لي طوال فترة إقامتي. مهنيتكم، لطفكم وتفانيكم صنعت كل الفرق؛ سواء الطاقم الطبي أو التمريضي أو الإداري، قدّم الجميع الدعم والطمأنينة بإنسانية عالية.",
    },
    author: { fr: "Soumia Mezouani", ar: "سمية مزواني (Soumia Mezouani)" },
    department: { fr: "Hospitalisation & Soins", ar: "الاستشفاء والرعاية الطبية" },
    sourceMeta: { fr: "Avis Google vérifié", ar: "تقييم موثّق على Google" },
  },
  {
    id: "rev-chakib-brahmi",
    rating: 5,
    quote: {
      fr: "Allah ybarek, c'est une très très bonne clinique, tout est parfait : des chambres beaucoup mieux que celles des hôtels, un personnel très accueillant, des médecins et des gestionnaires très compétents. Je remercie infiniment et spécialement Dr. Chellali, et bon courage à tous.",
      ar: "الله يبارك، عيادة ممتازة جداً وكل شيء فيها مثالي: غرف أفضل بكثير من الفنادق، طاقم مرحّب جداً، أطباء ومسيّرون ذوو كفاءة عالية. أشكر جزيل الشكر وخاصة الدكتور شلالي، وبالتوفيق للجميع.",
    },
    author: { fr: "Chakib Brahmi", ar: "شكيب براهمي (Chakib Brahmi)" },
    department: {
      fr: "Hospitalisation VIP & Dr. Chellali",
      ar: "الإقامة الاستشفائية • د. شلالي",
    },
    sourceMeta: { fr: "Avis Google vérifié", ar: "تقييم موثّق على Google" },
  },
  {
    id: "rev-nadjet-bch",
    rating: 5,
    quote: {
      fr: "Dr. Chebila, Dr. Hamidaoui en gynécologie et Dr. Bouasria en chirurgie : j'ai passé une très belle expérience avec eux. Merci beaucoup à toute l'équipe de la clinique LBF.",
      ar: "مع الدكتورة شبيلة والدكتورة حميداوي في طب النساء والدكتور بوعسرية في الجراحة، مررت بتجربة جميلة جداً. شكراً جزيلاً لجميع طاقم عيادة LBF.",
    },
    author: { fr: "Nadjet Bch", ar: "نجاة ب. (Nadjet Bch)" },
    department: {
      fr: "Dr. Chebila • Dr. Hamidaoui • Dr. Bouasria",
      ar: "د. شبيلة • د. حميداوي • د. بوعسرية",
    },
    sourceMeta: { fr: "Avis Google vérifié • 3 avis", ar: "تقييم موثّق على Google" },
  },
  {
    id: "rev-dounia-lydia",
    rating: 5,
    quote: {
      fr: "Très bonne expérience ! Le personnel est professionnel, attentionné et toujours à l'écoute. Les locaux sont modernes, propres et confortables, on s'y sent vraiment bien pris en charge. Merci à toute l'équipe pour leur sérieux et leur bienveillance !",
      ar: "تجربة رائعة جداً! الطاقم محترف، مهتم ودائماً في الإصغاء. المرافق حديثة، نظيفة ومريحة، وتشعر فعلاً بأنك محاط برعاية ممتازة. شكراً لجميع الفريق على جدّيتهم ولطفهم!",
    },
    author: { fr: "Dounia Lydia", ar: "دنيا ليديا (Dounia Lydia)" },
    department: { fr: "Accueil & Prise en charge", ar: "الاستقبال والرعاية الطبية" },
    sourceMeta: {
      fr: "Local Guide Google • 34 avis",
      ar: "مرشد محلي Google • 34 تقييماً",
    },
  },
  {
    id: "rev-yasmine",
    rating: 5,
    quote: {
      fr: "Un hôpital formidable et des médecins remarquables, merci infiniment et tout particulièrement à l'équipe d'accueil.",
      ar: "أروع مستشفى وأروع أطباء، بوركتم وخصوصاً العاملة في الاستقبال.",
    },
    author: { fr: "Yasmine Yasmine", ar: "ياسمين (Yasmine Yasmine)" },
    department: { fr: "Corps Médical & Accueil", ar: "الأطباء وقسم الاستقبال" },
    sourceMeta: { fr: "Avis Google vérifié", ar: "تقييم موثّق على Google" },
  },
  {
    id: "rev-farouk-bouch",
    rating: 5,
    quote: {
      fr: "Une clinique multiservices, une propreté impeccable, un très bon service, et aussi le plus important : toujours le sourire.",
      ar: "عيادة متعددة التخصصات، نظافة فائقة، خدمة ممتازة، والأهم من ذلك كله الابتسامة الدائمة في وجه المرضى.",
    },
    author: { fr: "Farouk Bouch", ar: "فاروق ب. (Farouk Bouch)" },
    department: { fr: "Clinique Multiservices", ar: "خدمات متعددة التخصصات" },
    sourceMeta: {
      fr: "Local Guide Google • 13 avis",
      ar: "مرشد محلي Google • 13 تقييماً",
    },
  },
  {
    id: "rev-el-laho-rabi",
    rating: 5,
    quote: {
      fr: "L'hôpital LBF, que Dieu les bénisse, tout le personnel médical est excellent. Par expérience, ils prennent soin de tout, du jour de votre entrée jusqu'à votre sortie.",
      ar: "مستشفى LBF بارك الله فيهم، كامل الطاقم الطبي ممتاز. عن تجربة، يتكفّلون بكل شيء من يوم دخولك إلى غاية خروجك.",
    },
    author: { fr: "El Laho Rabi", ar: "El Laho Rabi" },
    department: { fr: "Parcours Complet Patient", ar: "مرافقة شاملة للمريض" },
    sourceMeta: { fr: "Avis Google vérifié", ar: "تقييم موثّق على Google" },
  },
  {
    id: "rev-redha-tachi",
    rating: 5,
    quote: {
      fr: "Personnels compétents et sérieux ! Matériels de qualité. Bravo.",
      ar: "طاقم كفء وجدّي جداً، وتجهيزات طبية عالية الجودة. كل التقدير.",
    },
    author: { fr: "Redha Tachi", ar: "رضا تاشي (Redha Tachi)" },
    department: { fr: "Plateau Technique & Équipe", ar: "التجهيزات والطاقم الطبي" },
    sourceMeta: { fr: "Avis Google vérifié • 3 avis", ar: "تقييم موثّق على Google" },
  },
];

export const UI_COPY = {
  nav: {
    poles: { fr: "Pôles Médicaux", ar: "الأقطاب الطبية" },
    pma: { fr: "Centre PMA", ar: "مركز PMA" },
    planning: { fr: "Planning", ar: "البرنامج" },
    plateau: { fr: "Plateau Technique", ar: "التجهيزات" },
    portal: { fr: "Espace Patient", ar: "فضاء المريض" },
    contact: { fr: "Contact", ar: "اتصل بنا" },
    bookCta: { fr: "Prendre Rendez-vous", ar: "حجز موعد" },
  },
  hero: {
    eyebrow: {
      fr: "TIPAZA • CLINIQUE MÉDICO-CHIRURGICALE",
      ar: "تيبازة • المؤسسة الاستشفائية الخاصة",
    },
    titleLine1: {
      fr: "L'excellence médicale,",
      ar: "التميّز الطبي،",
    },
    titleLine2: {
      fr: "dans un écrin de sérénité.",
      ar: "في فضاء يبعث على الطمأنينة.",
    },
    subtitle: {
      fr: "LBF Private Hospital — Le Beau Fraisier réunit à Tipaza un Centre PMA de référence, des blocs opératoires de dernière génération, une imagerie Siemens et des urgences médico-chirurgicales 24h/24.",
      ar: "تجمع المؤسسة الاستشفائية الخاصة LBF في تيبازة بين مركز رائد للمساعدة على الإنجاب، قاعات عمليات حديثة، قسم تصوير طبي متطور بأجهزة Siemens واستعجالات طبية وجراحية على مدار 24 ساعة.",
    },
    primaryCta: { fr: "Prendre Rendez-vous", ar: "حجز موعد طبي" },
    secondaryCta: { fr: "Découvrir nos Pôles", ar: "استكشف أقطابنا الطبية" },
    metrics: [
      {
        value: "24/7",
        label: { fr: "Urgences Médico-Chirurgicales", ar: "استعجالات طبية وجراحية" },
      },
      {
        value: "10+",
        label: { fr: "Spécialités d'Excellence", ar: "تخصصاً طبياً وجراحياً" },
      },
      {
        value: "PMA",
        label: { fr: "Centre Dédié & Embryologie", ar: "مركز مخصّص ومخبر أجنة" },
      },
      {
        value: "Siemens",
        label: { fr: "Scanner & Laboratoire Intégrés", ar: "سكانير ومخبر تحاليل مدمج" },
      },
    ],
  },
} as const;
