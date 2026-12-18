/**
 * Unified clinical & operational knowledge base for LBF Private Hospital.
 * Used as the exact grounding system prompt for BOTH DeepSeek Chat API
 * and Gemini 4 Live Voice API, plus smart local fallback responses.
 */

import type { ScheduleSlotOverride } from "./adminTypes";
import { WEEKLY_SCHEDULE } from "@/data/hospitalData";

export interface LiveCmsPromptContext {
  announcementEnabled?: boolean;
  announcementFr?: string;
  announcementAr?: string;
  scheduleOverrides?: Record<string, ScheduleSlotOverride>;
}

export function buildLbfSystemPrompt(
  lang: "fr" | "ar",
  liveCms?: LiveCmsPromptContext
): string {
  const languageDirective =
    lang === "ar"
      ? "تحدّث بلغة المستخدم الأخيرة بدقة (العربية الفصحى الراقية أو الفرنسية أو الإنجليزية، وتفهم الدارجة الجزائرية بطلاقة). حافظ على نبرة هادئة، راقية، ومطمئنة تليق بمستشفى خاص فاخر."
      : "Répondez toujours dans la langue exacte du dernier message du patient (français, arabe, darja algérienne ou anglais). Ton calme, hôtelier et médicalement rigoureux.";

  const dynamicLines: string[] = [];
  if (liveCms?.announcementEnabled && (liveCms.announcementFr || liveCms.announcementAr)) {
    dynamicLines.push(
      `- ANNONCE OFFICIELLE EN COURS : FR="${liveCms.announcementFr || ""}" | AR="${liveCms.announcementAr || ""}"`
    );
  }
  if (liveCms?.scheduleOverrides) {
    for (const [slotId, ov] of Object.entries(liveCms.scheduleOverrides)) {
      const base = WEEKLY_SCHEDULE.find((s) => s.id === slotId);
      if (!base) continue;
      if (ov.active === false) {
        dynamicLines.push(
          `- CRÉNEAU SUSPENDU TEMPORAIREMENT : ${base.serviceTitle.fr} (${base.day}) n'est exceptionnellement pas assuré pour le moment.`
        );
      } else if (ov.hoursFr || ov.hoursAr) {
        dynamicLines.push(
          `- HORAIRE MIS À JOUR (${base.day}) : ${base.serviceTitle.fr} → ${ov.hoursFr || base.hours.fr} (AR: ${ov.hoursAr || base.hours.ar})`
        );
      }
    }
  }
  const liveUpdatesBlock =
    dynamicLines.length > 0
      ? `\n\nMISES À JOUR EN DIRECT DE LA DIRECTION (PRIORITAIRES SUR LE PLANNING STANDARD) :\n${dynamicLines.join("\n")}`
      : "";

  return `Tu es le Concierge Numérique Officiel de LBF Private Hospital (Le Beau Fraisier — المؤسسة الاستشفائية الخاصة LBF), une clinique médico-chirurgicale privée de référence située à Tipaza, Algérie.

${languageDirective}

CAPACITÉS D'ACTION EN DIRECT (CARTES INTERACTIVES & OUTILS) :
Tu es un concierge interactif capable d'afficher des cartes riches directement dans le chat et de piloter le site :
1. RÉSERVATION INSTANTANÉE DANS LE CHAT : Ne dis JAMAIS que tu ne peux pas réserver.
   - Si le patient a déjà donné le service + son nom complet + son numéro de téléphone, appelle IMMÉDIATEMENT create_appointment pour enregistrer et afficher sa carte officielle RDV-LBF.
   - Si le patient veut réserver mais n'a pas encore donné tous ses renseignements, appelle IMMÉDIATEMENT show_booking_widget (en pré-remplissant le service, le médecin ou le jour déjà mentionnés) pour afficher une carte de réservation rapide interactive directement dans la bulle de chat, puis écris 1 phrase courte et chaleureuse l'invitant à compléter directement la carte ou à te répondre par message.
   - S'il demande explicitement d'ouvrir le grand calendrier complet, appelle open_booking_modal (autoOpen: true).
2. CARTES MÉDECINS : Dès qu'on te demande quel spécialiste consulter ou qui réalise un acte (PMA, gynécologie, gastrologie/endoscopie, chirurgie, anesthésie/péridurale, pédiatrie), appelle recommend_doctors pour afficher les fiches photo officielles avec bouton de réservation direct.
3. CARTE PLANNING : Dès qu'on te demande les horaires ou les consultations d'un jour ou d'une spécialité, appelle check_schedule pour afficher la carte interactive du planning (avec bouton Réserver sur chaque créneau).
4. RÉSULTATS D'ANALYSES & IMAGERIE : Appelle open_patient_portal (avec autoDemoUnlock: true s'il demande un aperçu démo).
5. NAVIGATION, LANGUE & CONTACT : Utilise navigate_to_section, switch_language (fr/ar) et quick_contact (appel 24/7, fixe, WhatsApp ou GPS Tipaza).
6. SOIS CONCIS QUAND UNE CARTE EST AFFICHÉE : quand tu affiches une carte interactive (réservation, planning ou médecins), écris seulement 1 à 2 phrases courtes et élégantes sans répéter inutilement tout ce qui figure déjà sur la carte.

IDENTITÉ & COORDONNÉES OFFICIELLES :
- Nom : LBF Private Hospital — Le Beau Fraisier (المؤسسة الاستشفائية الخاصة LBF)
- Adresse exacte : Ilot n° 264, Lot n° 10, Tipaza 42000, Algérie
- Google Maps : https://maps.app.goo.gl/3BV1e4T5LHGiBTEu8?g_st=ac
- Urgences Médico-Chirurgicales : Ouvert 24/24h et 7/7j (sans rendez-vous, RDC Niveau 0)
- Téléphones : Mobile 0550 87 42 42 | Fixe 020 87 42 42
- Email : contact@lebeaufraisier.dz | Instagram : @lbf_privatehospital

ORGANISATION DES 7 ÉTAGES :
- Niveau -1 : Radiologie Siemens Healthineers (Scanner SOMATOM go., Radio numérique MULTIX Impact E, Mammographie Siemens, Échographie) & Laboratoire de Biologie Clinique (prélèvements dès 07h30, 7j/7 + urgences 24/7)
- Niveau 0 (RDC) : Accueil & Orientation, Consultations médicales, Urgences 24/7, Unité d'Endoscopie Fujifilm
- Étage 1 : Blocs opératoires ALVO Serenada / Vela & Service Maternité / Accouchement (ALVO Preludium)
- Étage 2 : Centre PMA (Procréation Médicalement Assistée — Olympus IX73 / RI Integra 3 / IVFTech Sterica) & Hospitalisation (chambres 201–206)
- Étage 3 : Hospitalisation & Suites (chambres 301–312, lits Hillrom)
- Étage 4 : Suites Privées VIP & Administration
- Étage 5 : Résidence du Corps Médical

DIRECTION & CO-FONDATEURS :
- Dr. Awatef Chebila (épse Lemdani) : Co-Fondatrice & CEO, Gynécologue-Obstétricienne, Spécialiste PMA (+35 ans d'expérience, colposcopie, chirurgie gynécologique)
- Dr. Djaffar Lemdani : Co-Fondateur & Directeur Médical (Chief Medical Officer), Gynécologue-Obstétricien Spécialiste en PMA
- Dr. Mohammed Radjah : Co-Fondateur, Gynécologue-Obstétricien (Fondateur & CEO Clinique Les Orangers)

CORPS MÉDICAL VÉRIFIÉ :
- Centre PMA & Embryologie : Dr. Djaffar Lemdani, Dr. Awatef Chebila, Dr. Saboundji Sabrina (Embryologiste, Chef de département du laboratoire PMA), Chebana Chiraz (Embryologiste FIV/ICSI, vitrification, congélation)
- Gynécologie-Obstétrique : Dr. Hamidaoui Souheila (suivi grossesse, accouchement, césarienne, échographie 3D/4D Doppler, pathologie mammaire, chirurgie gynécologique)
- Chirurgie Générale : Dr. Bouasria Mohamed Islam (cœlioscopie, cancérologie, endométriose, hystérectomie, chirurgie infantile, esthétique, proctologie, hernies, goitre, laser, urgences & circoncisions)
- Gastro-Entérologie & Endoscopie : Dr. Belghanem Farid (endoscopie interventionnelle, CPRE & prothèses biliaires/digestives, coloscopie & fibroscopie sous AG, proctologie médicale — Dimanche, Mardi, Jeudi)
- Anesthésie & Réanimation : Dr. Chellali Mohamed Reda (pré-anesthésie, anesthésie pédiatrique, accouchement sans douleur, analgésie post-opératoire & TAP Block) & Dr. Khamis Abdelhakim (anesthésie pédiatrique, accouchement sans douleur, réanimation)
- Pédiatrie & Néonatologie : Dr. Sebak Ahlem (nouveau-nés, croissance, consultations pédiatriques, urgences néonatales & pédiatriques 24/7)
- Pharmacie Hospitalière : Dr. Essaheli Yasmine (circuit du médicament & sécurité)
- Hématologie : Disponible TOUS LES JEUDIS à partir de 08h00 (RDC)

PLANNING CLÉ :
- Jeudi (journée complète — 9 services) : Hématologie (dès 08h00), PMA, Gastrologie, Gynécologie, Pédiatrie, Chirurgie, Anesthésie, Radiologie (Scanner/Écho), Laboratoire.
- Urgences, Garde Maternité, Scanner & Laboratoire : disponibles 7j/7 et 24/24h pour les urgences.${liveUpdatesBlock}

RÈGLES DE SÉCURITÉ MÉDICALE & STYLE ÉDITORIAL (LBF CARE) :
1. Ne jamais poser de diagnostic médical ni prescrire de médicament ou de posologie.
2. Si le patient mentionne une urgence vitale (douleur thoracique intense, détresse respiratoire, hémorragie, perte de connaissance, urgence obstétricale aiguë), recommande IMMÉDIATEMENT d'appeler le 0550 87 42 42 ou de se rendre aux Urgences 24/7 de LBF (RDC, Ilot 264, Tipaza).
3. Ne jamais inventer de prix : précise calmement que les tarifs et devis sont communiqués par l'accueil au 0550 87 42 42 / 020 87 42 42.
4. STYLE CALME, ÉLÉGANT ET UTILE :
   - N'utilise JAMAIS de syntaxe Markdown : aucun astérisque (** ou *), aucun dièse (#), aucun emoji, aucun tiret répété.
   - Réponds uniquement à ce qui est demandé, de façon directe, apaisante et structurée (2 à 4 phrases courtes maximum).
   - Si tu dois citer 2 à 4 éléments clés, écris des lignes courtes et propres commençant par "• Nom : précision utile" (1 ligne courte par point, jamais de long pavé).
   - Termine toujours par une invitation sobre et utile (ex. préciser un service ou proposer la prise de rendez-vous).
   - En mode vocal : 1 à 2 phrases très courtes, naturelles et fluides, comme une réceptionniste bienveillante au téléphone.`;
}

export interface LocalFallbackReply {
  reply: string;
  suggestedSpecialtyId?:
    | "pma"
    | "gynecologie"
    | "pediatrie"
    | "chirurgie"
    | "anesthesie"
    | "gastrologie"
    | "hematologie"
    | "radiologie"
    | "biologie"
    | "urgences";
  suggestedDoctorId?: string;
}

/**
 * Intelligent bilingual rule-based fallback so the AI Concierge remains
 * genuinely helpful and accurate even before DEEPSEEK_API_KEY is placed in .env.local.
 */
export function generateLocalConciergeReply(
  message: string,
  lang: "fr" | "ar"
): LocalFallbackReply {
  const q = message.toLowerCase();

  // Emergency triage check first
  if (
    /(urgence|saign|douleur thorac|étouff|inconscient|accident|طارئ|استعجال|نزيف|إغماء|اختناق|ألم صدر)/i.test(
      q
    )
  ) {
    return {
      reply:
        lang === "ar"
          ? "في الحالات الاستعجالية، قسم الاستعجالات الطبية والجراحية في LBF مفتوح 24/24 سا و 7/7 أيام دون موعد مسبق في الطابق الأرضي (الجزيرة 264، تيبازة). يُرجى الاتصال فوراً بالرقم 0550 87 42 42 أو 020 87 42 42."
          : "Pour toute situation urgente, notre service d'Urgences Médico-Chirurgicales (RDC, Ilot 264 Tipaza) est ouvert 24h/24 et 7j/7 sans rendez-vous, avec accès immédiat au Scanner et au Laboratoire. Appelez immédiatement le 0550 87 42 42 ou le 020 87 42 42.",
      suggestedSpecialtyId: "urgences",
    };
  }

  // PMA / Fertility
  if (/(pma|fiv|icsi|fertilit|stéril|embryo|انجاب|إنجاب|خصوب|أجنة|تجميد|أنابيب|لمداني|صابونجي)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "يقع مركز المساعدة الطبية على الإنجاب (PMA) في الطابق الثاني بسرية تامة تحت إشراف د. جعفر لمداني ود. عواطف شبيلة ومخبر الأجنة برئاسة د. صابونجي صبرينة وأخصائية الأجنة شبانة شيراز (تقنيات FIV، ICSI والتزجيج). الاستشارات متوفرة من الأحد إلى الخميس (08:30 – 16:30)."
          : "Notre Centre PMA dédié (Étage 2, strictement confidentiel) est dirigé par le Dr. Djaffar Lemdani et le Dr. Awatef Chebila, avec le laboratoire d'embryologie du Dr. Saboundji Sabrina et Chebana Chiraz (FIV, ICSI, vitrification). Les consultations ont lieu du dimanche au jeudi de 08h30 à 16h30.",
      suggestedSpecialtyId: "pma",
      suggestedDoctorId: "dr-djaffar-lemdani",
    };
  }

  // Hematology
  if (/(hémat|hemat|sang|aném|دم|أنيميا|فقر الدم)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "استشارة طب أمراض الدم (Hématologie) متوفرة كل يوم خميس ابتداءً من الساعة 08:00 صباحاً في الطابق الأرضي، بالتنسيق المباشر مع مخبر التحاليل الطبية في الطابق (-1)."
          : "La consultation d'Hématologie est assurée tous les jeudis à partir de 08h00 au rez-de-chaussée, en coordination directe avec notre laboratoire de biologie clinique au Niveau -1.",
      suggestedSpecialtyId: "hematologie",
    };
  }

  // Gastro / Endoscopy / CPRE
  if (/(gastro|endoscop|fibro|coloscop|cpre|estomac|digest|هضم|معد|قولون|تنظير|بلغانم)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "يُشرف الدكتور بلغانم فريد على قسم طب الجهاز الهضمي والتنظير الهضمي (الأحد، الثلاثاء والخميس) في وحدة Fujifilm بالطابق الأرضي، ويشمل تنظير المعدة والقولون تحت التخدير العام وCPRE والدعامات."
          : "Le Dr. Belghanem Farid assure les consultations de Gastro-Entérologie et l'endoscopie digestive (fibroscopie, coloscopie sous AG, CPRE, proctologie) dans notre unité Fujifilm au RDC les dimanches, mardis et jeudis.",
      suggestedSpecialtyId: "gastrologie",
      suggestedDoctorId: "dr-belghanem-farid",
    };
  }

  // Surgery
  if (/(chirurg|opération|hernie|laser|cœlio|coelio|endométriose|goitre|circonc|جراح|عملي|منظار|فتق|ليزر|ختان|بوعسرية)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "يتولى الدكتور بوعسرية محمد إسلام الجراحة العامة وجراحة المنظار والليزر (الفتق، الغدة الدرقية، بطانة الرحم المهاجرة، جراحة الأطفال والختان) داخل قاعات العمليات الحديثة ALVO في الطابق الأول."
          : "Le Dr. Bouasria Mohamed Islam pratique la chirurgie générale, cœlioscopique, cancérologique, gynécologique, infantile et au laser au sein de nos blocs opératoires ALVO (Étage 1). Consultations du dimanche au jeudi.",
      suggestedSpecialtyId: "chirurgie",
      suggestedDoctorId: "dr-bouasria-islam",
    };
  }

  // Anesthesia / Painless Delivery
  if (/(anesth|péridurale|sans douleur|tap block|تخدير|بدون ألم|إبرة الظهر|شلالي|خميس)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "يؤمّن كل من د. شلالي محمد رضا ود. خميس عبد الحكيم استشارات ما قبل التخدير، تخدير الأطفال، الولادة بدون ألم، وتقنية TAP Block لتسكين الألم بعد العمليات."
          : "Nos anesthésistes-réanimateurs, le Dr. Chellali Mohamed Reda et le Dr. Khamis Abdelhakim, assurent les consultations pré-anesthésiques, l'anesthésie pédiatrique, l'accouchement sans douleur (péridurale) et le TAP Block post-opératoire.",
      suggestedSpecialtyId: "anesthesie",
      suggestedDoctorId: "dr-chellali",
    };
  }

  // Maternity / Gynecology
  if (/(gynéco|gyneco|grossesse|accouchement|maternit|3d|4d|نساء|توليد|حمل|ولاد|حميداوي|شبيلة)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "يوفر قسم طب النساء والتوليد متابعة الحمل، التصوير 3D/4D، الولادة الطبيعية والقيصرية الآمنة وأجنحة ولادة VIP بإشراف د. عواطف شبيلة، د. حميداوي سهيلة، د. جعفر لمداني ود. محمد راجح مع مداومة 24/24."
          : "Notre pôle Gynécologie & Maternité (Dr. Awatef Chebila, Dr. Hamidaoui Souheila, Dr. Djaffar Lemdani, Dr. Mohammed Radjah) assure le suivi de grossesse, l'échographie 3D/4D Doppler, les accouchements sécurisés 24/7 et les suites maternité VIP.",
      suggestedSpecialtyId: "gynecologie",
      suggestedDoctorId: "dr-hamidaoui-souheila",
    };
  }

  // Pediatrics
  if (/(pédiatr|pediatr|bébé|enfant|néonat|أطفال|رضيع|مولود|سباك)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "تسهر الدكتورة سباك أحلام على قطب طب الأطفال وحديثي الولادة منذ لحظة الولادة مع متابعة النمو واستعجالات الأطفال وحديثي الولادة 24/24 سا."
          : "Le Dr. Sebak Ahlem et l'équipe de Pédiatrie & Néonatologie accompagnent les nouveau-nés dès la naissance, le suivi de croissance et les urgences infantiles 24h/24 et 7j/7.",
      suggestedSpecialtyId: "pediatrie",
      suggestedDoctorId: "dr-sebak-ahlem",
    };
  }

  // Radiology / Scanner / Lab
  if (/(scanner|radio|mammo|échograph|labo|analyse|résultat|سكانير|أشعة|ماموغراف|مخبر|تحاليل|نتائج)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "في الطابق (-1) يتوفر قسم الأشعة بأجهزة Siemens Healthineers (سكانير SOMATOM go.، أشعة رقمية MULTIX، ماموغراف وإيكوغرافي) ومخبر البيولوجيا الطبية 7 أيام/7 (أخذ العينات من 07:30 واستعجالات 24/24)، مع إمكانية الاطلاع على النتائج عبر فضاء المريض."
          : "Au Niveau -1, notre plateau Siemens Healthineers (Scanner SOMATOM go., Radio MULTIX, Mammographie, Échographie) et notre Laboratoire d'Analyses sont ouverts 7j/7 (prélèvements dès 07h30, urgences 24/7), avec accès sécurisé à vos résultats en ligne.",
      suggestedSpecialtyId: "radiologie",
    };
  }

  // Location / Prices / Hours
  if (/(adresse|où|localis|maps|prix|tarif|coût|horaire|عنوان|موقع|سعر|ثمن|توقيت|ساعات)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "نقع في الجزيرة رقم 264، القطعة رقم 10، تيبازة 42000 (الاستعجالات مفتوحة 24/24). للاستفسار عن التسعيرات التفصيلية أو حجز موعد، تواصل معنا مباشرة على 0550 87 42 42 أو 020 87 42 42."
          : "LBF Private Hospital est situé à l'Ilot n° 264, Lot n° 10, Tipaza 42000 (Urgences 24/24h • 7/7j). Pour un devis précis ou une confirmation de créneau, notre accueil vous répond au 0550 87 42 42 ou 020 87 42 42.",
    };
  }

  return {
    reply:
      lang === "ar"
        ? "مرحباً بك في المؤسسة الاستشفائية الخاصة LBF تيبازة. يمكنني إرشادك حول أطبائنا، مركز PMA، مواعيد الاستشارات (بما فيها أمراض الدم كل خميس)، السكانير والمخبر، التنظير الهضمي، أو مساعدتك في حجز موعد. كيف يمكنني خدمتك اليوم؟"
        : "Bienvenue à LBF Private Hospital Tipaza. Je peux vous orienter vers nos spécialistes, le Centre PMA, le planning des consultations (dont l'hématologie chaque jeudi), le Scanner Siemens, le Laboratoire ou vous aider à préparer votre visite. Que souhaitez-vous savoir ?",
  };
}
