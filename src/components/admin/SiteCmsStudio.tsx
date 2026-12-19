"use client";

import React, { useEffect, useState } from "react";
import {
  Globe,
  Image as ImageIcon,
  Users,
  Star,
  Phone,
  Save,
  Upload,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  RotateCcw,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Sparkles,
  Microscope,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  FOUNDERS,
  GALLERY_ITEMS,
  GALLERY_TABS,
  HOSPITAL_FILM,
  HOSPITAL_INFO,
  MEDICAL_TEAM,
  TESTIMONIALS,
  UI_COPY,
  type GalleryCategoryId,
} from "@/data/hospitalData";
import type {
  CustomGalleryPhoto,
  CustomTestimonialItem,
  DoctorContentOverride,
  GalleryItemOverride,
  HospitalOperationalSnapshot,
} from "@/lib/adminTypes";
import { SafeImage } from "@/components/SafeImage";

interface SiteCmsStudioProps {
  snapshot: HospitalOperationalSnapshot;
  r2Connected?: boolean;
  onMutate: (
    action: string,
    payload: Record<string, unknown>,
    toastMsg?: string
  ) => Promise<void>;
}

type CmsStudioTab = "hero" | "gallery" | "team_pma" | "reviews" | "contact";

async function uploadCmsImageToR2(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/cms/upload-image", {
    method: "POST",
    body: fd,
  });
  const data = (await res.json()) as {
    ok?: boolean;
    url?: string;
    error?: string;
  };
  if (!res.ok || !data.url) {
    throw new Error(data.error || "upload_failed");
  }
  return data.url;
}

function ImageUploadButton({
  isAr,
  uploading,
  labelFr = "Changer la photo",
  labelAr = "تغيير الصورة",
  onSelectFile,
}: {
  isAr: boolean;
  uploading: boolean;
  labelFr?: string;
  labelAr?: string;
  onSelectFile: (file: File) => void;
}) {
  return (
    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-[11px] font-medium cursor-pointer transition-colors shrink-0">
      {uploading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Upload className="w-3.5 h-3.5 text-champagne" />
      )}
      <span>{isAr ? labelAr : labelFr}</span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={uploading}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onSelectFile(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export function SiteCmsStudio({
  snapshot,
  r2Connected,
  onMutate,
}: SiteCmsStudioProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const cms = snapshot.cmsSettings;

  const [activeTab, setActiveTab] = useState<CmsStudioTab>("hero");
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // --- TAB 1: Announcement & Hero ---
  const [annEnabled, setAnnEnabled] = useState(cms.announcementEnabled);
  const [annFr, setAnnFr] = useState(cms.announcementFr || "");
  const [annAr, setAnnAr] = useState(cms.announcementAr || "");
  const [heroEyebrowFr, setHeroEyebrowFr] = useState(
    cms.hero?.eyebrowFr || UI_COPY.hero.eyebrow.fr
  );
  const [heroEyebrowAr, setHeroEyebrowAr] = useState(
    cms.hero?.eyebrowAr || UI_COPY.hero.eyebrow.ar
  );
  const [heroL1Fr, setHeroL1Fr] = useState(
    cms.hero?.titleLine1Fr || UI_COPY.hero.titleLine1.fr
  );
  const [heroL1Ar, setHeroL1Ar] = useState(
    cms.hero?.titleLine1Ar || UI_COPY.hero.titleLine1.ar
  );
  const [heroL2Fr, setHeroL2Fr] = useState(
    cms.hero?.titleLine2Fr || UI_COPY.hero.titleLine2.fr
  );
  const [heroL2Ar, setHeroL2Ar] = useState(
    cms.hero?.titleLine2Ar || UI_COPY.hero.titleLine2.ar
  );
  const [heroSubFr, setHeroSubFr] = useState(
    cms.hero?.subtitleFr ||
      "Centre PMA de référence, chirurgie moderne, imagerie Siemens et urgences 24/24h réunis dans un cadre architectural apaisant à Tipaza."
  );
  const [heroSubAr, setHeroSubAr] = useState(
    cms.hero?.subtitleAr ||
      "مركز رائد للمساعدة على الإنجاب (PMA)، قاعات عمليات حديثة، تصوير طبي Siemens واستعجالات 24/24 في قلب تيبازة."
  );
  const [heroPosterUrl, setHeroPosterUrl] = useState(
    cms.hero?.posterUrl || HOSPITAL_FILM.poster
  );

  // --- TAB 2: Gallery & Photos ---
  const [galleryCat, setGalleryCat] = useState<GalleryCategoryId>("architecture");
  const [galleryOverrides, setGalleryOverrides] = useState<
    Record<string, GalleryItemOverride>
  >(cms.galleryImageOverrides || {});
  const [customPhotos, setCustomPhotos] = useState<CustomGalleryPhoto[]>(
    cms.customGalleryPhotos || []
  );
  const [addingPhoto, setAddingPhoto] = useState(false);
  const [newPhotoTitleFr, setNewPhotoTitleFr] = useState("");
  const [newPhotoTitleAr, setNewPhotoTitleAr] = useState("");
  const [newPhotoTagFr, setNewPhotoTagFr] = useState("LBF • Tipaza");
  const [newPhotoTagAr, setNewPhotoTagAr] = useState("LBF • تيبازة");
  const [newPhotoUrl, setNewPhotoUrl] = useState("");

  // --- TAB 3: Team & PMA ---
  const [pmaTitleFr, setPmaTitleFr] = useState(
    cms.pmaSection?.titleFr || "Centre PMA, Maternité & Néonatologie"
  );
  const [pmaTitleAr, setPmaTitleAr] = useState(
    cms.pmaSection?.titleAr ||
      "مركز المساعدة الطبية على الإنجاب، الولادة وحديثي الولادة"
  );
  const [pmaDescFr, setPmaDescFr] = useState(
    cms.pmaSection?.descriptionFr ||
      "Sous la direction médicale du Dr. Djaffar Lemdani (spécialiste en PMA & Directeur Médical) et de nos gynécologues-obstétriciens fondateurs, le Centre PMA de LBF Private Hospital vous accompagne pas à pas — du premier bilan jusqu'à la naissance et aux soins néonataux."
  );
  const [pmaDescAr, setPmaDescAr] = useState(
    cms.pmaSection?.descriptionAr ||
      "تحت الإشراف الطبي للدكتور جعفر لمداني (أخصائي المساعدة الطبية على الإنجاب والمدير الطبي) وفريق طب النساء والتوليد بقيادة الدكتورة عواطف شبيلة والدكتور محمد راجح، يرافقكم مركز PMA عبر مسار واضح ومتكامل من أول استشارة إلى لحظة استقبال مولودكم."
  );
  const [pmaMainImg, setPmaMainImg] = useState(
    cms.pmaSection?.mainImageUrl || "/images/pma-care.jpg"
  );
  const [pmaLabImg, setPmaLabImg] = useState(
    cms.pmaSection?.labImageUrl || "/images/pma-labo.jpg"
  );
  const [doctorOverrides, setDoctorOverrides] = useState<
    Record<string, DoctorContentOverride>
  >(cms.doctorOverrides || {});
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docDraftRoleFr, setDocDraftRoleFr] = useState("");
  const [docDraftRoleAr, setDocDraftRoleAr] = useState("");
  const [docDraftBioFr, setDocDraftBioFr] = useState("");
  const [docDraftBioAr, setDocDraftBioAr] = useState("");

  // --- TAB 4: Testimonials ---
  const [customReviews, setCustomReviews] = useState<CustomTestimonialItem[]>(
    cms.customTestimonials || []
  );
  const [hiddenReviews, setHiddenReviews] = useState<string[]>(
    cms.hiddenTestimonialIds || []
  );
  const [addingReview, setAddingReview] = useState(false);
  const [revAuthor, setRevAuthor] = useState("");
  const [revDeptFr, setRevDeptFr] = useState("Maternité & Gynécologie");
  const [revDeptAr, setRevDeptAr] = useState("طب النساء والتوليد");
  const [revQuoteFr, setRevQuoteFr] = useState("");
  const [revQuoteAr, setRevQuoteAr] = useState("");

  // --- TAB 5: Contacts & Info ---
  const [phoneMobile, setPhoneMobile] = useState(
    cms.contact?.phoneMobileDisplay || HOSPITAL_INFO.phoneMobileDisplay
  );
  const [phoneLandline, setPhoneLandline] = useState(
    cms.contact?.phoneLandlineDisplay || HOSPITAL_INFO.phoneLandlineDisplay
  );
  const [email, setEmail] = useState(cms.contact?.email || HOSPITAL_INFO.email);
  const [addressFr, setAddressFr] = useState(
    cms.contact?.addressFr || HOSPITAL_INFO.addressStreet.fr
  );
  const [addressAr, setAddressAr] = useState(
    cms.contact?.addressAr || HOSPITAL_INFO.addressStreet.ar
  );
  const [instagram, setInstagram] = useState(
    cms.contact?.instagramHandle || HOSPITAL_INFO.instagramHandle
  );
  const [mapsUrl, setMapsUrl] = useState(
    cms.contact?.mapsUrl || HOSPITAL_INFO.mapsUrl
  );
  const [hematoFr, setHematoFr] = useState(
    cms.hematologyNoteFr || "Hématologie : chaque jeudi dès 08h00"
  );
  const [hematoAr, setHematoAr] = useState(
    cms.hematologyNoteAr || "أمراض الدم: كل خميس ابتداءً من 08:00"
  );

  useEffect(() => {
    setGalleryOverrides(cms.galleryImageOverrides || {});
    setCustomPhotos(cms.customGalleryPhotos || []);
    setDoctorOverrides(cms.doctorOverrides || {});
    setCustomReviews(cms.customTestimonials || []);
    setHiddenReviews(cms.hiddenTestimonialIds || []);
  }, [cms]);

  const handleUpload = async (
    key: string,
    file: File,
    onDone: (url: string) => Promise<void> | void
  ) => {
    setUploadError(null);
    if (file.size > 4 * 1024 * 1024) {
      setUploadError(
        isAr
          ? "الحجم الأقصى للصورة هو 4 ميجابايت."
          : "Taille maximale par image : 4 Mo."
      );
      return;
    }
    setUploadingKey(key);
    try {
      const url = await uploadCmsImageToR2(file);
      await onDone(url);
    } catch {
      setUploadError(
        isAr
          ? "تعذّر رفع الصورة إلى التخزين السحابي. تحقق من الاتصال وحاول مجدداً."
          : "Échec de l'envoi de l'image vers le cloud R2. Réessayez."
      );
    } finally {
      setUploadingKey(null);
    }
  };

  const tabs: {
    id: CmsStudioTab;
    fr: string;
    ar: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "hero",
      fr: "Accueil & Bannière",
      ar: "الواجهة والإعلان",
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
    {
      id: "gallery",
      fr: "Galerie & Photos",
      ar: "معرض الصور",
      icon: <ImageIcon className="w-3.5 h-3.5" />,
    },
    {
      id: "team_pma",
      fr: "Équipe & PMA",
      ar: "الطاقم و PMA",
      icon: <Users className="w-3.5 h-3.5" />,
    },
    {
      id: "reviews",
      fr: "Témoignages",
      ar: "الشهادات",
      icon: <Star className="w-3.5 h-3.5" />,
    },
    {
      id: "contact",
      fr: "Coordonnées",
      ar: "التواصل والعنوان",
      icon: <Phone className="w-3.5 h-3.5" />,
    },
  ];

  const allProfiles = [
    ...FOUNDERS.map((f) => ({
      id: f.id,
      group: "founder" as const,
      nameFr: f.name.fr,
      nameAr: f.name.ar,
      roleFr: f.title.fr,
      roleAr: f.title.ar,
      bioFr: f.bio.fr,
      bioAr: f.bio.ar,
      defaultImg: f.image,
      objectPosition: f.objectPosition,
    })),
    ...MEDICAL_TEAM.map((m) => ({
      id: m.id,
      group: "team" as const,
      nameFr: m.name.fr,
      nameAr: m.name.ar,
      roleFr: m.role.fr,
      roleAr: m.role.ar,
      bioFr: m.bio.fr,
      bioAr: m.bio.ar,
      defaultImg: m.image,
      objectPosition: m.objectPosition || "center 18%",
    })),
  ];

  const filteredGalleryBase = GALLERY_ITEMS.filter(
    (g) => g.category === galleryCat
  );
  const filteredCustomGallery = customPhotos.filter(
    (g) => g.category === galleryCat
  );

  return (
    <div className="space-y-5 w-full min-w-0">
      {/* Studio Top Bar */}
      <div className="rounded-2xl bg-white border border-taupe/18 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-mineral shrink-0" />
            <h2 className="editorial-serif text-xl sm:text-2xl text-anthracite">
              {isAr ? "استوديو إدارة محتوى الموقع العام" : "Studio CMS — Site Public LBF"}
            </h2>
          </div>
          <p className="text-xs text-ink-muted">
            {isAr
              ? "عدّل النصوص، الصور، الطاقم، الشهادات وأرقام التواصل — كل تغيير ينعكس مباشرة على الموقع العام."
              : "Modifiez textes, photos, équipe, avis et coordonnées — synchronisation instantanée sur le site public."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mineral-tint text-mineral text-[11px] font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {r2Connected
                ? isAr
                  ? "مخزن الصور R2 جاهز"
                  : "Médias R2 actifs"
                : isAr
                ? "الوضع المحلي"
                : "Mode local"}
            </span>
          </span>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-medium transition-colors"
          >
            <span>{isAr ? "معاينة الموقع" : "Voir le site"}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Clean 5-Tab Studio Switcher */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar lbf-scroll-fade">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={(e) => {
                setActiveTab(tab.id);
                setUploadError(null);
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  inline: "center",
                  block: "nearest",
                });
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-anthracite text-ivory"
                  : "bg-white text-ink-muted hover:text-anthracite border border-taupe/20"
              }`}
            >
              <span className={active ? "text-champagne" : "text-mineral"}>
                {tab.icon}
              </span>
              <span>{isAr ? tab.ar : tab.fr}</span>
            </button>
          );
        })}
      </div>

      {uploadError && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800">
          {uploadError}
        </div>
      )}

      {/* =====================================================================
       * TAB 1: ANNOUNCEMENT BANNER & HERO SECTION
       * =================================================================== */}
      {activeTab === "hero" && (
        <div className="space-y-5">
          {/* Announcement Ribbon Card */}
          <div className="rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-anthracite">
                  {isAr ? "شريط الإعلان العلوي (فوق الهيدر)" : "Bannière d'annonce en haut du site"}
                </h3>
                <p className="text-xs text-ink-muted">
                  {isAr
                    ? "مفيد للإعلانات العاجلة، أيام الفحص الاستثنائية أو التوقيت الصيفي/الرمضاني."
                    : "Idéal pour les annonces spéciales, campagnes de dépistage ou horaires exceptionnels."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAnnEnabled((v) => !v)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  annEnabled
                    ? "bg-mineral text-white"
                    : "bg-ivory text-ink-muted border border-taupe/25"
                }`}
              >
                {annEnabled
                  ? isAr
                    ? "ظاهر للمرضى ●"
                    : "Visible sur le site ●"
                  : isAr
                  ? "مخفي"
                  : "Masquée"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  Français
                </label>
                <textarea
                  rows={2}
                  value={annFr}
                  onChange={(e) => setAnnFr(e.target.value)}
                  className="w-full p-3 rounded-xl bg-ivory border border-taupe/20 text-xs text-anthracite outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  العربية
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={annAr}
                  onChange={(e) => setAnnAr(e.target.value)}
                  className="w-full p-3 rounded-xl bg-ivory border border-taupe/20 text-xs text-anthracite outline-none focus:border-mineral"
                />
              </div>
            </div>
          </div>

          {/* Hero Section Texts & Cover Image */}
          <div className="rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-anthracite">
                  {isAr ? "الواجهة الرئيسية (Hero Section)" : "Section d'Accueil (Hero)"}
                </h3>
                <p className="text-xs text-ink-muted">
                  {isAr
                    ? "العنوان الكبير، الوصف الترحيبي وصورة الغلاف الأساسية."
                    : "Titre éditorial principal, sous-titre et image de couverture."}
                </p>
              </div>
            </div>

            {/* Hero Poster Upload Preview */}
            <div className="p-3.5 rounded-2xl bg-ivory border border-taupe/18 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-anthracite shrink-0 border border-taupe/20">
                <SafeImage
                  src={heroPosterUrl}
                  alt="Hero Cover"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <p className="text-xs font-semibold text-anthracite">
                  {isAr
                    ? "صورة غلاف الواجهة الرئيسية"
                    : "Image de couverture (Hero Poster)"}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {isAr
                    ? "تُضغط الصورة تلقائياً بصيغة WebP فائقة السرعة وتُحفظ في سحابة R2."
                    : "Compression automatique WebP haute qualité stockée sur Cloudflare R2."}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <ImageUploadButton
                    isAr={isAr}
                    uploading={uploadingKey === "hero-poster"}
                    onSelectFile={(file) =>
                      handleUpload("hero-poster", file, (url) =>
                        setHeroPosterUrl(url)
                      )
                    }
                  />
                  {heroPosterUrl !== HOSPITAL_FILM.poster && (
                    <button
                      type="button"
                      onClick={() => setHeroPosterUrl(HOSPITAL_FILM.poster)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-taupe/25 text-[11px] text-taupe-dark hover:text-anthracite cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isAr ? "الأصلية" : "Par défaut"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Bilingual Hero Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  Badge supérieur (FR)
                </label>
                <input
                  type="text"
                  value={heroEyebrowFr}
                  onChange={(e) => setHeroEyebrowFr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  الشارة العلوية (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={heroEyebrowAr}
                  onChange={(e) => setHeroEyebrowAr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  Titre — Ligne 1 (FR)
                </label>
                <input
                  type="text"
                  value={heroL1Fr}
                  onChange={(e) => setHeroL1Fr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  العنوان — السطر الأول (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={heroL1Ar}
                  onChange={(e) => setHeroL1Ar(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  Titre — Ligne 2 Champagne (FR)
                </label>
                <input
                  type="text"
                  value={heroL2Fr}
                  onChange={(e) => setHeroL2Fr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  العنوان — السطر الثاني (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={heroL2Ar}
                  onChange={(e) => setHeroL2Ar(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  Sous-titre descriptif (FR)
                </label>
                <textarea
                  rows={3}
                  value={heroSubFr}
                  onChange={(e) => setHeroSubFr(e.target.value)}
                  className="w-full p-3 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-taupe-dark">
                  الوصف الترحيبي (AR)
                </label>
                <textarea
                  rows={3}
                  dir="rtl"
                  value={heroSubAr}
                  onChange={(e) => setHeroSubAr(e.target.value)}
                  className="w-full p-3 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none focus:border-mineral"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onMutate(
                  "update_cms",
                  {
                    announcementEnabled: annEnabled,
                    announcementFr: annFr,
                    announcementAr: annAr,
                    hero: {
                      eyebrowFr: heroEyebrowFr,
                      eyebrowAr: heroEyebrowAr,
                      titleLine1Fr: heroL1Fr,
                      titleLine1Ar: heroL1Ar,
                      titleLine2Fr: heroL2Fr,
                      titleLine2Ar: heroL2Ar,
                      subtitleFr: heroSubFr,
                      subtitleAr: heroSubAr,
                      posterUrl: heroPosterUrl,
                    },
                    auditSummaryFr: "Mise à jour Bannière & Section Hero",
                    auditSummaryAr: "تحديث شريط الإعلان والواجهة الرئيسية",
                  },
                  isAr
                    ? "تم نشر تحديثات الواجهة والإعلان مباشرة!"
                    : "Accueil & Bannière publiés en direct !"
                )
              }
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {isAr ? "نشر التعديلات على الموقع" : "Publier sur le site"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 2: GALLERY & PHOTOS MANAGER
       * =================================================================== */}
      {activeTab === "gallery" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {GALLERY_TABS.map((gt) => (
                <button
                  key={gt.id}
                  type="button"
                  onClick={() => setGalleryCat(gt.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                    galleryCat === gt.id
                      ? "bg-mineral text-white"
                      : "bg-white text-anthracite border border-taupe/20"
                  }`}
                >
                  {isAr ? gt.label.ar : gt.label.fr}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAddingPhoto((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? "إضافة صورة جديدة" : "Ajouter une photo"}</span>
            </button>
          </div>

          {addingPhoto && (
            <div className="rounded-2xl bg-white border border-mineral/30 p-5 space-y-4">
              <h4 className="text-sm font-semibold text-anthracite">
                {isAr ? "نشر صورة جديدة في هذا القسم" : "Ajouter une nouvelle photo"}
              </h4>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-full sm:w-40 aspect-[4/3] rounded-xl overflow-hidden bg-ivory border border-dashed border-taupe/35 flex items-center justify-center shrink-0">
                  {newPhotoUrl ? (
                    <SafeImage
                      src={newPhotoUrl}
                      alt="Nouvelle photo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-7 h-7 text-taupe/50" />
                  )}
                </div>
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newPhotoTitleFr}
                    onChange={(e) => setNewPhotoTitleFr(e.target.value)}
                    placeholder="Titre (FR) — ex: Nouvelle Suite VIP"
                    className="px-3 py-2 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={newPhotoTitleAr}
                    onChange={(e) => setNewPhotoTitleAr(e.target.value)}
                    placeholder="العنوان بالعربية"
                    className="px-3 py-2 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={newPhotoTagFr}
                    onChange={(e) => setNewPhotoTagFr(e.target.value)}
                    placeholder="Badge (FR)"
                    className="px-3 py-2 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={newPhotoTagAr}
                    onChange={(e) => setNewPhotoTagAr(e.target.value)}
                    placeholder="الشارة بالعربية"
                    className="px-3 py-2 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                  />
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-2.5">
                    <ImageUploadButton
                      isAr={isAr}
                      uploading={uploadingKey === "new-gallery"}
                      labelFr="Choisir une image"
                      labelAr="اختر صورة من الجهاز"
                      onSelectFile={(file) =>
                        handleUpload("new-gallery", file, (url) =>
                          setNewPhotoUrl(url)
                        )
                      }
                    />
                    <button
                      type="button"
                      disabled={!newPhotoUrl || (!newPhotoTitleFr.trim() && !newPhotoTitleAr.trim())}
                      onClick={async () => {
                        const created: CustomGalleryPhoto = {
                          id: `gal-custom-${Date.now()}`,
                          category: galleryCat,
                          titleFr: newPhotoTitleFr.trim() || newPhotoTitleAr.trim(),
                          titleAr: newPhotoTitleAr.trim() || newPhotoTitleFr.trim(),
                          captionFr: newPhotoTitleFr.trim() || "LBF Private Hospital Tipaza",
                          captionAr: newPhotoTitleAr.trim() || "المؤسسة الاستشفائية الخاصة LBF تيبازة",
                          tagFr: newPhotoTagFr.trim() || "LBF • Tipaza",
                          tagAr: newPhotoTagAr.trim() || "LBF • تيبازة",
                          imageUrl: newPhotoUrl,
                        };
                        const nextList = [created, ...customPhotos];
                        setCustomPhotos(nextList);
                        await onMutate(
                          "update_cms",
                          {
                            customGalleryPhotos: nextList,
                            auditSummaryFr: `Ajout photo galerie (${created.titleFr})`,
                            auditSummaryAr: `إضافة صورة جديدة للمعرض (${created.titleAr})`,
                          },
                          isAr ? "تمت إضافة الصورة للموقع!" : "Photo ajoutée au site !"
                        );
                        setNewPhotoTitleFr("");
                        setNewPhotoTitleAr("");
                        setNewPhotoUrl("");
                        setAddingPhoto(false);
                      }}
                      className="px-4 py-1.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                    >
                      {isAr ? "نشر الآن" : "Publier maintenant"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Custom Uploaded Photos First */}
          {filteredCustomGallery.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomGallery.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-mineral/30 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-stone">
                    <SafeImage
                      src={item.imageUrl}
                      alt={isAr ? item.titleAr : item.titleFr}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full bg-mineral text-white text-[10px] font-semibold">
                      {isAr ? "صورة مضافة" : "Ajoutée"}
                    </span>
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-anthracite truncate">
                      {isAr ? item.titleAr : item.titleFr}
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextList = customPhotos.filter((p) => p.id !== item.id);
                        setCustomPhotos(nextList);
                        await onMutate(
                          "update_cms",
                          { customGalleryPhotos: nextList },
                          isAr ? "تم حذف الصورة" : "Photo supprimée"
                        );
                      }}
                      className="p-1.5 rounded-full bg-red-50 text-emergency hover:bg-red-100 cursor-pointer shrink-0"
                      aria-label={isAr ? "حذف" : "Supprimer"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Existing Built-In Gallery Photos (1-Click Replace / Hide / Restore) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGalleryBase.map((item) => {
              const ov = galleryOverrides[item.id];
              const currentUrl = ov?.imageUrl || item.image;
              const isHidden = Boolean(ov?.hidden);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl bg-white border overflow-hidden flex flex-col justify-between transition-opacity ${
                    isHidden
                      ? "border-taupe/20 opacity-55"
                      : ov?.imageUrl
                      ? "border-mineral/40"
                      : "border-taupe/18"
                  }`}
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-stone">
                      <SafeImage
                        src={currentUrl}
                        alt={isAr ? item.title.ar : item.title.fr}
                        objectPosition={item.objectPosition || "center"}
                        className="w-full h-full object-cover"
                      />
                      {ov?.imageUrl && (
                        <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full bg-mineral text-white text-[10px] font-semibold">
                          {isAr ? "محدّثة" : "Modifiée"}
                        </span>
                      )}
                    </div>
                    <div className="p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-anthracite leading-snug">
                        {isAr ? ov?.titleAr || item.title.ar : ov?.titleFr || item.title.fr}
                      </p>
                      <p className="text-[11px] text-ink-muted truncate">
                        {isAr ? item.tag.ar : item.tag.fr}
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3.5 pt-2 border-t border-taupe/12 flex flex-wrap items-center justify-between gap-2">
                    <ImageUploadButton
                      isAr={isAr}
                      uploading={uploadingKey === item.id}
                      labelFr="Remplacer"
                      labelAr="استبدال"
                      onSelectFile={(file) =>
                        handleUpload(item.id, file, async (url) => {
                          const next = {
                            ...galleryOverrides,
                            [item.id]: { ...(galleryOverrides[item.id] || {}), imageUrl: url },
                          };
                          setGalleryOverrides(next);
                          await onMutate(
                            "update_cms",
                            { galleryImageOverrides: next },
                            isAr ? "تم استبدال الصورة على الموقع!" : "Photo remplacée en direct !"
                          );
                        })
                      }
                    />

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title={isHidden ? (isAr ? "إظهار" : "Afficher") : isAr ? "إخفاء" : "Masquer"}
                        onClick={async () => {
                          const next = {
                            ...galleryOverrides,
                            [item.id]: {
                              ...(galleryOverrides[item.id] || {}),
                              hidden: !isHidden,
                            },
                          };
                          setGalleryOverrides(next);
                          await onMutate(
                            "update_cms",
                            { galleryImageOverrides: next },
                            isHidden
                              ? isAr
                                ? "تم إظهار الصورة"
                                : "Photo réaffichée"
                              : isAr
                              ? "تم إخفاء الصورة"
                              : "Photo masquée"
                          );
                        }}
                        className="p-1.5 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/22 text-anthracite cursor-pointer"
                      >
                        {isHidden ? (
                          <Eye className="w-3.5 h-3.5 text-mineral" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-taupe-dark" />
                        )}
                      </button>

                      {ov && (
                        <button
                          type="button"
                          title={isAr ? "استعادة الأصلية" : "Réinitialiser"}
                          onClick={async () => {
                            const next = { ...galleryOverrides };
                            delete next[item.id];
                            setGalleryOverrides(next);
                            await onMutate(
                              "update_cms",
                              { galleryImageOverrides: next },
                              isAr ? "تمت استعادة الصورة الأصلية" : "Image d'origine restaurée"
                            );
                          }}
                          className="p-1.5 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/22 text-taupe-dark cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 3: TEAM PORTRAITS, BIOS & PMA SECTION
       * =================================================================== */}
      {activeTab === "team_pma" && (
        <div className="space-y-5">
          {/* PMA Spotlight Card */}
          <div className="rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-4">
            <h3 className="text-sm sm:text-base font-semibold text-anthracite flex items-center gap-2">
              <Microscope className="w-4 h-4 text-mineral" />
              <span>
                {isAr ? "قسم مركز PMA والصور الخاصة به" : "Section Centre PMA & Photographies"}
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3 rounded-xl bg-ivory border border-taupe/18 flex items-center gap-3">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-stone shrink-0">
                  <SafeImage src={pmaMainImg} alt="PMA" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-semibold text-anthracite">
                    {isAr ? "الصورة الرئيسية لمركز PMA" : "Photo Principale PMA"}
                  </p>
                  <ImageUploadButton
                    isAr={isAr}
                    uploading={uploadingKey === "pma-main"}
                    onSelectFile={(f) =>
                      handleUpload("pma-main", f, (url) => setPmaMainImg(url))
                    }
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-ivory border border-taupe/18 flex items-center gap-3">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-stone shrink-0">
                  <SafeImage src={pmaLabImg} alt="Labo PMA" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-semibold text-anthracite">
                    {isAr ? "صورة مخبر الأجنة" : "Photo Laboratoire Embryologie"}
                  </p>
                  <ImageUploadButton
                    isAr={isAr}
                    uploading={uploadingKey === "pma-lab"}
                    onSelectFile={(f) =>
                      handleUpload("pma-lab", f, (url) => setPmaLabImg(url))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={pmaTitleFr}
                onChange={(e) => setPmaTitleFr(e.target.value)}
                placeholder="Titre PMA (FR)"
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
              <input
                type="text"
                dir="rtl"
                value={pmaTitleAr}
                onChange={(e) => setPmaTitleAr(e.target.value)}
                placeholder="عنوان قسم PMA (AR)"
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
              <textarea
                rows={3}
                value={pmaDescFr}
                onChange={(e) => setPmaDescFr(e.target.value)}
                className="p-3 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
              <textarea
                rows={3}
                dir="rtl"
                value={pmaDescAr}
                onChange={(e) => setPmaDescAr(e.target.value)}
                className="p-3 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                onMutate(
                  "update_cms",
                  {
                    pmaSection: {
                      titleFr: pmaTitleFr,
                      titleAr: pmaTitleAr,
                      descriptionFr: pmaDescFr,
                      descriptionAr: pmaDescAr,
                      mainImageUrl: pmaMainImg,
                      labImageUrl: pmaLabImg,
                    },
                  },
                  isAr ? "تم تحديث قسم PMA بنجاح" : "Section PMA mise à jour"
                )
              }
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isAr ? "حفظ تعديلات PMA" : "Enregistrer PMA"}</span>
            </button>
          </div>

          {/* Founders + Medical Team Photos & Bios */}
          <div className="rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-anthracite">
                {isAr
                  ? `المؤسسون والطاقم الطبي (${allProfiles.length})`
                  : `Co-Fondateurs & Corps Médical (${allProfiles.length})`}
              </h3>
              <p className="text-xs text-ink-muted">
                {isAr
                  ? "بدّل صورة أي طبيب أو عدّل صفته وسيرته التعريفية مباشرة."
                  : "Remplacez le portrait ou modifiez le rôle et la biographie de chaque praticien."}
              </p>
            </div>

            <div className="divide-y divide-taupe/14">
              {allProfiles.map((prof) => {
                const ov = doctorOverrides[prof.id];
                const imgSrc = ov?.imageUrl || prof.defaultImg;
                const isEditing = editingDocId === prof.id;
                const isHidden = Boolean(ov?.hidden);
                return (
                  <div key={prof.id} className="py-3.5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-2xl overflow-hidden border border-taupe/22 shrink-0 bg-stone">
                          <SafeImage
                            src={imgSrc}
                            alt={isAr ? prof.nameAr : prof.nameFr}
                            objectPosition={prof.objectPosition}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs sm:text-sm font-semibold text-anthracite truncate">
                              {isAr ? prof.nameAr : prof.nameFr}
                            </p>
                            {isHidden && (
                              <span className="px-2 py-0.5 rounded-full bg-wood/15 text-wood-dark text-[10px] font-semibold">
                                {isAr ? "مخفي" : "Masqué"}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-ink-muted truncate">
                            {isAr
                              ? ov?.roleAr || prof.roleAr
                              : ov?.roleFr || prof.roleFr}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <ImageUploadButton
                          isAr={isAr}
                          uploading={uploadingKey === prof.id}
                          labelFr="Photo"
                          labelAr="صورة"
                          onSelectFile={(file) =>
                            handleUpload(prof.id, file, async (url) => {
                              const next = {
                                ...doctorOverrides,
                                [prof.id]: {
                                  ...(doctorOverrides[prof.id] || {}),
                                  imageUrl: url,
                                },
                              };
                              setDoctorOverrides(next);
                              await onMutate(
                                "update_cms",
                                { doctorOverrides: next },
                                isAr
                                  ? "تم تحديث صورة الطبيب!"
                                  : "Portrait mis à jour !"
                              );
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingDocId(null);
                              return;
                            }
                            setEditingDocId(prof.id);
                            setDocDraftRoleFr(ov?.roleFr || prof.roleFr);
                            setDocDraftRoleAr(ov?.roleAr || prof.roleAr);
                            setDocDraftBioFr(ov?.bioFr || prof.bioFr);
                            setDocDraftBioAr(ov?.bioAr || prof.bioAr);
                          }}
                          className="px-3 py-1.5 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/22 text-[11px] font-medium text-anthracite cursor-pointer"
                        >
                          {isEditing
                            ? isAr
                              ? "إغلاق"
                              : "Fermer"
                            : isAr
                            ? "تعديل النص"
                            : "Modifier bio"}
                        </button>
                        {prof.group === "team" && (
                          <button
                            type="button"
                            onClick={async () => {
                              const next = {
                                ...doctorOverrides,
                                [prof.id]: {
                                  ...(doctorOverrides[prof.id] || {}),
                                  hidden: !isHidden,
                                },
                              };
                              setDoctorOverrides(next);
                              await onMutate(
                                "update_cms",
                                { doctorOverrides: next },
                                isHidden
                                  ? isAr
                                    ? "تم الإظهار"
                                    : "Affiché sur le site"
                                  : isAr
                                  ? "تم الإخفاء"
                                  : "Masqué du site"
                              );
                            }}
                            className="p-1.5 rounded-full bg-ivory border border-taupe/22 text-anthracite cursor-pointer"
                            title={isHidden ? "Afficher" : "Masquer"}
                          >
                            {isHidden ? (
                              <Eye className="w-3.5 h-3.5 text-mineral" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-taupe-dark" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="p-3.5 rounded-xl bg-ivory border border-taupe/20 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={docDraftRoleFr}
                            onChange={(e) => setDocDraftRoleFr(e.target.value)}
                            placeholder="Titre / Spécialité (FR)"
                            className="px-3 py-2 rounded-lg bg-white border border-taupe/20 text-xs outline-none"
                          />
                          <input
                            type="text"
                            dir="rtl"
                            value={docDraftRoleAr}
                            onChange={(e) => setDocDraftRoleAr(e.target.value)}
                            placeholder="التخصص (AR)"
                            className="px-3 py-2 rounded-lg bg-white border border-taupe/20 text-xs outline-none"
                          />
                          <textarea
                            rows={2}
                            value={docDraftBioFr}
                            onChange={(e) => setDocDraftBioFr(e.target.value)}
                            placeholder="Biographie (FR)"
                            className="p-2.5 rounded-lg bg-white border border-taupe/20 text-xs outline-none"
                          />
                          <textarea
                            rows={2}
                            dir="rtl"
                            value={docDraftBioAr}
                            onChange={(e) => setDocDraftBioAr(e.target.value)}
                            placeholder="النبذة التعريفية (AR)"
                            className="p-2.5 rounded-lg bg-white border border-taupe/20 text-xs outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const next = {
                              ...doctorOverrides,
                              [prof.id]: {
                                ...(doctorOverrides[prof.id] || {}),
                                roleFr: docDraftRoleFr.trim(),
                                roleAr: docDraftRoleAr.trim(),
                                bioFr: docDraftBioFr.trim(),
                                bioAr: docDraftBioAr.trim(),
                              },
                            };
                            setDoctorOverrides(next);
                            await onMutate(
                              "update_cms",
                              { doctorOverrides: next },
                              isAr ? "تم حفظ بيانات الطبيب" : "Profil praticien enregistré"
                            );
                            setEditingDocId(null);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-mineral text-white text-xs font-semibold cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{isAr ? "حفظ" : "Enregistrer"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 4: TESTIMONIALS MANAGER
       * =================================================================== */}
      {activeTab === "reviews" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-taupe/18 p-4 sm:p-5">
            <div>
              <p className="text-sm font-semibold text-anthracite">
                {isAr
                  ? `آراء وشهادات المرضى (${TESTIMONIALS.length + customReviews.length})`
                  : `Avis & Témoignages Patients (${TESTIMONIALS.length + customReviews.length})`}
              </p>
              <p className="text-xs text-ink-muted">
                {isAr
                  ? "أضف شهادات جديدة أو أخفِ أي شهادة بضغطة زر."
                  : "Ajoutez de nouveaux avis vérifiés ou masquez un témoignage en un clic."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddingReview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? "إضافة شهادة مريض" : "Ajouter un avis"}</span>
            </button>
          </div>

          {addingReview && (
            <div className="rounded-2xl bg-white border border-mineral/30 p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={revAuthor}
                  onChange={(e) => setRevAuthor(e.target.value)}
                  placeholder={isAr ? "اسم المريض" : "Nom du patient"}
                  className="px-3 py-2 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                />
                <input
                  type="text"
                  value={revDeptFr}
                  onChange={(e) => setRevDeptFr(e.target.value)}
                  placeholder="Service (FR)"
                  className="px-3 py-2 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={revDeptAr}
                  onChange={(e) => setRevDeptAr(e.target.value)}
                  placeholder="القسم (AR)"
                  className="px-3 py-2 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea
                  rows={3}
                  value={revQuoteFr}
                  onChange={(e) => setRevQuoteFr(e.target.value)}
                  placeholder="Témoignage en français..."
                  className="p-3 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                />
                <textarea
                  rows={3}
                  dir="rtl"
                  value={revQuoteAr}
                  onChange={(e) => setRevQuoteAr(e.target.value)}
                  placeholder="نص الشهادة بالعربية..."
                  className="p-3 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
                />
              </div>
              <button
                type="button"
                disabled={!revAuthor.trim() || (!revQuoteFr.trim() && !revQuoteAr.trim())}
                onClick={async () => {
                  const created: CustomTestimonialItem = {
                    id: `rev-custom-${Date.now()}`,
                    authorFr: revAuthor.trim(),
                    authorAr: revAuthor.trim(),
                    departmentFr: revDeptFr.trim() || "LBF Private Hospital",
                    departmentAr: revDeptAr.trim() || "المؤسسة الاستشفائية LBF",
                    quoteFr: revQuoteFr.trim() || revQuoteAr.trim(),
                    quoteAr: revQuoteAr.trim() || revQuoteFr.trim(),
                    sourceMetaFr: "Avis vérifié • LBF Tipaza",
                    sourceMetaAr: "تقييم موثّق • LBF تيبازة",
                  };
                  const next = [created, ...customReviews];
                  setCustomReviews(next);
                  await onMutate(
                    "update_cms",
                    { customTestimonials: next },
                    isAr ? "تم نشر الشهادة على الموقع!" : "Avis publié sur le site !"
                  );
                  setRevAuthor("");
                  setRevQuoteFr("");
                  setRevQuoteAr("");
                  setAddingReview(false);
                }}
                className="px-5 py-2 rounded-full bg-mineral text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
              >
                {isAr ? "نشر الشهادة" : "Publier le témoignage"}
              </button>
            </div>
          )}

          <div className="rounded-2xl bg-white border border-taupe/18 divide-y divide-taupe/12 overflow-hidden">
            {customReviews.map((r) => (
              <div
                key={r.id}
                className="p-4 flex items-start justify-between gap-3 bg-mineral-tint/25"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-semibold text-anthracite">
                    {r.authorFr} •{" "}
                    <span className="text-mineral font-normal">
                      {isAr ? r.departmentAr : r.departmentFr}
                    </span>
                  </p>
                  <p className="text-xs text-ink-muted line-clamp-2">
                    « {isAr ? r.quoteAr : r.quoteFr} »
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const next = customReviews.filter((c) => c.id !== r.id);
                    setCustomReviews(next);
                    await onMutate(
                      "update_cms",
                      { customTestimonials: next },
                      isAr ? "تم الحذف" : "Avis supprimé"
                    );
                  }}
                  className="p-1.5 rounded-full bg-red-50 text-emergency cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {TESTIMONIALS.map((rev) => {
              const hidden = hiddenReviews.includes(rev.id);
              return (
                <div
                  key={rev.id}
                  className={`p-4 flex items-start justify-between gap-3 ${
                    hidden ? "opacity-50" : ""
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-semibold text-anthracite">
                      {isAr ? rev.author.ar : rev.author.fr} •{" "}
                      <span className="text-taupe-dark font-normal">
                        {isAr ? rev.department.ar : rev.department.fr}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted line-clamp-2">
                      « {isAr ? rev.quote.ar : rev.quote.fr} »
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = hidden
                        ? hiddenReviews.filter((id) => id !== rev.id)
                        : [...hiddenReviews, rev.id];
                      setHiddenReviews(next);
                      await onMutate(
                        "update_cms",
                        { hiddenTestimonialIds: next },
                        hidden
                          ? isAr
                            ? "تم إظهار الشهادة"
                            : "Avis affiché"
                          : isAr
                          ? "تم إخفاء الشهادة"
                          : "Avis masqué"
                      );
                    }}
                    className="px-3 py-1.5 rounded-full bg-ivory border border-taupe/22 text-[11px] font-medium text-anthracite cursor-pointer shrink-0"
                  >
                    {hidden
                      ? isAr
                        ? "إظهار"
                        : "Afficher"
                      : isAr
                      ? "إخفاء"
                      : "Masquer"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
       * TAB 5: CONTACTS, ADDRESS & GLOBAL INFO
       * =================================================================== */}
      {activeTab === "contact" && (
        <div className="rounded-2xl bg-white border border-taupe/18 p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-anthracite">
              {isAr
                ? "أرقام الهاتف، العنوان وروابط التواصل"
                : "Téléphones, Adresse & Liens Officiels"}
            </h3>
            <p className="text-xs text-ink-muted">
              {isAr
                ? "تُحدّث تلقائياً في الهيدر، قسم التواصل، وتذييل الصفحة."
                : "Synchronisés dans l'en-tête, la carte d'accès et le pied de page."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                {isAr ? "رقم الاستعجالات / الموبايل" : "Mobile / Urgences 24/7"}
              </label>
              <input
                type="text"
                dir="ltr"
                value={phoneMobile}
                onChange={(e) => setPhoneMobile(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                {isAr ? "الهاتف الثابت" : "Téléphone Fixe"}
              </label>
              <input
                type="text"
                dir="ltr"
                value={phoneLandline}
                onChange={(e) => setPhoneLandline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                Email
              </label>
              <input
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                Instagram
              </label>
              <input
                type="text"
                dir="ltr"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                Adresse (FR)
              </label>
              <input
                type="text"
                value={addressFr}
                onChange={(e) => setAddressFr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                العنوان الرسمي (AR)
              </label>
              <input
                type="text"
                dir="rtl"
                value={addressAr}
                onChange={(e) => setAddressAr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] font-medium text-taupe-dark">
                Google Maps URL
              </label>
              <input
                type="url"
                dir="ltr"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                Note Hématologie (FR)
              </label>
              <input
                type="text"
                value={hematoFr}
                onChange={(e) => setHematoFr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-taupe-dark">
                ملاحظة أمراض الدم (AR)
              </label>
              <input
                type="text"
                dir="rtl"
                value={hematoAr}
                onChange={(e) => setHematoAr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/20 text-xs outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onMutate(
                "update_cms",
                {
                  contact: {
                    phoneMobileDisplay: phoneMobile.trim(),
                    phoneLandlineDisplay: phoneLandline.trim(),
                    email: email.trim(),
                    addressFr: addressFr.trim(),
                    addressAr: addressAr.trim(),
                    instagramHandle: instagram.trim(),
                    mapsUrl: mapsUrl.trim(),
                  },
                  hematologyNoteFr: hematoFr.trim(),
                  hematologyNoteAr: hematoAr.trim(),
                  auditSummaryFr: "Mise à jour des coordonnées officielles LBF",
                  auditSummaryAr: "تحديث بيانات التواصل والعنوان للمستشفى",
                },
                isAr ? "تم تحديث بيانات التواصل!" : "Coordonnées publiées en direct !"
              )
            }
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-mineral hover:bg-mineral-dark text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isAr ? "حفظ بيانات التواصل" : "Enregistrer les coordonnées"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
