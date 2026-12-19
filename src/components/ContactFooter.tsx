"use client";

import React, { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  ExternalLink,
  Clock,
  Calendar,
  Navigation,
  Copy,
  Check,
  Layers,
  Car,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteCms } from "@/context/SiteCmsContext";
import {
  HOSPITAL_INFO,
  UI_COPY,
  getGoogleMapsEmbedUrl,
} from "@/data/hospitalData";
import { LbfLogo } from "./LbfLogo";
import { SafeImage } from "./SafeImage";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Reveal, ArchitecturalRule } from "./MotionPrimitives";

interface ContactFooterProps {
  onOpenBooking: () => void;
}

type MapStyleMode = "luxury" | "satellite" | "standard";

export function ContactFooter({ onOpenBooking }: ContactFooterProps) {
  const { lang, t } = useLanguage();
  const cms = useSiteCms();
  const [mapStyle, setMapStyle] = useState<MapStyleMode>("luxury");
  const [copiedAddr, setCopiedAddr] = useState(false);

  const livePhoneMobile =
    cms.contact?.phoneMobileDisplay || HOSPITAL_INFO.phoneMobileDisplay;
  const livePhoneMobileHref = `tel:${livePhoneMobile.replace(/\s+/g, "").replace(/^0/, "+213")}`;
  const livePhoneLandline =
    cms.contact?.phoneLandlineDisplay || HOSPITAL_INFO.phoneLandlineDisplay;
  const livePhoneLandlineHref = `tel:${livePhoneLandline.replace(/\s+/g, "").replace(/^0/, "+213")}`;
  const liveEmail = cms.contact?.email || HOSPITAL_INFO.email;
  const liveInstagram =
    cms.contact?.instagramHandle || HOSPITAL_INFO.instagramHandle;
  const liveInstagramUrl = liveInstagram.startsWith("http")
    ? liveInstagram
    : `https://www.instagram.com/${liveInstagram.replace(/^@/, "")}`;
  const liveMapsUrl = cms.contact?.mapsUrl || HOSPITAL_INFO.mapsUrl;
  const liveAddressStreet =
    lang === "ar"
      ? cms.contact?.addressAr || HOSPITAL_INFO.addressStreet.ar
      : cms.contact?.addressFr || HOSPITAL_INFO.addressStreet.fr;

  const quickLinks = [
    { href: "#poles", label: t(UI_COPY.nav.poles) },
    { href: "/pma", label: t(UI_COPY.nav.pma) },
    { href: "#planning", label: t(UI_COPY.nav.planning) },
    { href: "/resultats", label: lang === "ar" ? "بوابة النتائج (QR)" : "Portail Résultats (QR)" },
    { href: "/suivi", label: lang === "ar" ? "تتبّع موعدي" : "Suivi Rendez-vous" },
    { href: "#plateau-technique", label: t(UI_COPY.nav.plateau) },
    { href: "#fondateurs", label: lang === "ar" ? "المؤسِّسون والإدارة" : "Direction & Fondateurs" },
  ];

  const embedUrl = getGoogleMapsEmbedUrl(
    lang,
    mapStyle === "satellite" ? "satellite" : "plan"
  );

  // Architectural cool-limestone & mineral-slate map styling harmonized with #F8F7F4 / #2D4C50 / #1B1F26
  const mapFilterClass =
    mapStyle === "luxury"
      ? "grayscale-[48%] sepia-[10%] hue-rotate-[155deg] saturate-[0.72] contrast-[1.04] brightness-[0.99]"
      : mapStyle === "satellite"
      ? "contrast-[1.03] saturate-[0.92]"
      : "";

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        `LBF Private Hospital — ${t(HOSPITAL_INFO.location)}`
      );
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 2400);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <>
      {/* Contact & Bespoke Architectural Google Maps Section */}
      <section
        id="contact"
        className="scroll-mt-28 py-14 sm:py-20 lg:py-28 bg-stone relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Editorial Section Header */}
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-taupe-dark">
                {lang === "ar" ? "الموقع الجغرافي والوصول" : "Contact & Localisation"}
              </p>
              <h2 className="editorial-serif text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] text-anthracite">
                {lang === "ar"
                  ? "في قلب تيبازة، بولوج مباشر على مدار الساعة"
                  : "Au cœur de Tipaza, accessible à toute heure."}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={HOSPITAL_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-lbf-dark inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-[13px] font-medium"
              >
                <Navigation className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
                <span>
                  {lang === "ar" ? "بدء المسار عبر GPS" : "Lancer l'itinéraire GPS"}
                </span>
              </a>

              <a
                href={liveMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-taupe/30 hover:border-anthracite text-anthracite text-xs sm:text-[13px] font-medium transition-colors"
              >
                <span>
                  {lang === "ar" ? "فتح في Google Maps" : "Ouvrir Google Maps"}
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" strokeWidth={1.5} />
              </a>
            </div>
          </Reveal>
          <ArchitecturalRule />

          <Reveal delay={0.08} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Concierge & Contact Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              {/* Exact Official Address Card */}
              <div className="lbf-card rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-ivory border border-taupe/22 text-wood-dark flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-taupe-dark">
                        {lang === "ar" ? "العنوان الرسمي" : "Adresse Officielle"}
                      </p>
                      <p className="heading-sans text-[15px] font-semibold text-anthracite leading-snug">
                        {liveAddressStreet}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {lang === "ar"
                          ? "ولاية تيبازة، الجزائر — مدخل الاستعجالات والعيادة"
                          : "Wilaya de Tipaza, Algérie — Accès Clinique & Urgences"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-taupe/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 text-taupe-dark hover:text-anthracite font-medium transition-colors cursor-pointer"
                  >
                    {copiedAddr ? (
                      <Check className="w-3.5 h-3.5 text-mineral" strokeWidth={2} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                    <span>
                      {copiedAddr
                        ? lang === "ar"
                          ? "تم نسخ العنوان"
                          : "Adresse copiée"
                        : lang === "ar"
                        ? "نسخ العنوان"
                        : "Copier l'adresse"}
                    </span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 text-ink-muted">
                    <Car className="w-3.5 h-3.5 text-wood-dark" strokeWidth={1.5} />
                    {lang === "ar"
                      ? "موقف سيارات وولوج مباشر"
                      : "Dépose-minute & parking"}
                  </span>
                </div>
              </div>

              {/* 24/7 Emergency Phone Card (Deep Anthracite Accent) */}
              <div className="rounded-2xl bg-anthracite text-ivory p-6 border border-white/10 space-y-3.5 shadow-[0_14px_34px_rgba(27,31,38,0.16)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-red-200">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emergency opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emergency" />
                    </span>
                    {t(HOSPITAL_INFO.emergencyHours)}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-wood" strokeWidth={1.5} />
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5" dir="ltr">
                  <a
                    href={livePhoneMobileHref}
                    className="inline-flex items-center gap-2 heading-sans text-lg font-semibold text-ivory hover:text-wood transition-colors"
                  >
                    <Phone className="w-4 h-4 text-wood" strokeWidth={1.5} />
                    <span>{livePhoneMobile}</span>
                  </a>
                  <span className="text-white/25">|</span>
                  <a
                    href={livePhoneLandlineHref}
                    className="heading-sans text-base font-medium text-ivory/80 hover:text-ivory transition-colors"
                  >
                    {livePhoneLandline}
                  </a>
                </div>

                <p className="text-xs text-ivory/65 leading-relaxed">
                  {lang === "ar"
                    ? "مداومة طبية وجراحية متواصلة طوال أيام الأسبوع مع ولوج فوري للسكانير والمخبر."
                    : "Garde médico-chirurgicale permanente 7j/7 avec accès immédiat au Scanner Siemens et au Laboratoire."}
                </p>
              </div>

              {/* Email & Instagram Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <a
                  href={`mailto:${liveEmail}`}
                  className="lbf-card rounded-2xl p-4 hover:border-taupe/45 transition-colors flex items-start gap-3"
                >
                  <Mail className="w-4 h-4 text-wood-dark shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-taupe-dark">
                      {lang === "ar" ? "البريد الإلكتروني" : "Email officiel"}
                    </p>
                    <p className="text-xs font-semibold text-anthracite truncate mt-0.5" dir="ltr">
                      {liveEmail}
                    </p>
                  </div>
                </a>

                <a
                  href={liveInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lbf-card rounded-2xl p-4 hover:border-taupe/45 transition-colors flex items-start gap-3"
                >
                  <Instagram className="w-4 h-4 text-wood-dark shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-taupe-dark">
                      Instagram
                    </p>
                    <p className="text-xs font-semibold text-anthracite truncate mt-0.5" dir="ltr">
                      {liveInstagram}
                    </p>
                  </div>
                </a>
              </div>

              <button
                type="button"
                onClick={onOpenBooking}
                className="btn-lbf-gold w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium cursor-pointer"
              >
                <Calendar className="w-4 h-4" strokeWidth={1.5} />
                <span>{t(UI_COPY.nav.bookCta)}</span>
              </button>
            </div>

            {/* Right Bespoke Luxury Architectural Google Maps Studio */}
            <div className="lg:col-span-7 rounded-3xl overflow-hidden bg-anthracite border border-taupe/30 shadow-[0_22px_54px_rgba(27,31,38,0.14)] flex flex-col min-h-[470px] relative">
              {/* Top Architectural Map Header & Theme Switcher */}
              <div className="px-5 py-3.5 bg-anthracite text-ivory border-b border-white/10 flex flex-wrap items-center justify-between gap-3 z-10">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="w-2 h-2 rounded-full bg-wood" />
                  <span className="font-semibold text-ivory">
                    LBF Private Hospital
                  </span>
                  <span className="text-white/30">•</span>
                  <span className="text-ivory/70">
                    {t(HOSPITAL_INFO.locationShort)}
                  </span>
                </div>

                {/* Map Style Switcher: Plan Luxe | Satellite | Standard */}
                <div
                  role="group"
                  aria-label={lang === "ar" ? "نمط الخريطة" : "Style de carte"}
                  className="inline-flex items-center rounded-full bg-white/8 border border-white/12 p-0.5 text-[11px] font-medium"
                >
                  <button
                    type="button"
                    onClick={() => setMapStyle("luxury")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                      mapStyle === "luxury"
                        ? "bg-wood text-white"
                        : "text-ivory/75 hover:text-ivory"
                    }`}
                  >
                    <Layers className="w-3 h-3" strokeWidth={1.5} />
                    <span>{lang === "ar" ? "تصميم فاخر" : "Plan Luxe"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapStyle("satellite")}
                    className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                      mapStyle === "satellite"
                        ? "bg-wood text-white"
                        : "text-ivory/75 hover:text-ivory"
                    }`}
                  >
                    {lang === "ar" ? "قمر صناعي" : "Satellite"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapStyle("standard")}
                    className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                      mapStyle === "standard"
                        ? "bg-wood text-white"
                        : "text-ivory/75 hover:text-ivory"
                    }`}
                  >
                    {lang === "ar" ? "كلاسيكي" : "Standard"}
                  </button>
                </div>
              </div>

              {/* Interactive Map Canvas */}
              <div className="relative flex-1 min-h-[410px] bg-stone overflow-hidden">
                <iframe
                  key={`${lang}-${mapStyle === "satellite" ? "sat" : "plan"}`}
                  title="LBF Private Hospital — Ilot n° 264, Lot n° 10, Tipaza 42000"
                  src={embedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className={`absolute inset-0 w-full h-full border-0 transition-all duration-500 ${mapFilterClass}`}
                />

                {/* Subtle Mineral Architectural Tint Overlay in Plan Luxe mode */}
                {mapStyle === "luxury" && (
                  <div
                    className="pointer-events-none absolute inset-0 bg-mineral/[0.05] mix-blend-multiply ring-1 ring-inset ring-anthracite/12"
                    aria-hidden="true"
                  />
                )}

                {/* Floating Branded LBF Location & Navigation Glass Card */}
                <div className="pointer-events-none absolute inset-x-3 sm:inset-x-5 bottom-4 flex justify-start">
                  <div className="pointer-events-auto w-full sm:w-auto sm:max-w-md rounded-2xl bg-anthracite/94 backdrop-blur-xl text-ivory p-3.5 border border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.35)] flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 shrink-0 hidden sm:block">
                      <SafeImage
                        src="/images/facade-entrance.jpg"
                        alt={t(HOSPITAL_INFO.brandFull)}
                        objectPosition="center 55%"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="heading-sans text-xs sm:text-[13px] font-semibold text-ivory truncate">
                        {lang === "ar"
                          ? "المؤسسة الاستشفائية الخاصة LBF"
                          : "LBF Private Hospital — Le Beau Fraisier"}
                      </p>
                      <p className="text-[11px] text-ivory/75 truncate">
                        {t(HOSPITAL_INFO.addressStreet)}
                      </p>
                      <div className="flex items-center gap-3 pt-0.5 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-champagne">
                          <Clock className="w-3 h-3 text-wood" strokeWidth={1.5} />
                          {lang === "ar" ? "24/24 سا • 7/7 أيام" : "24h/24 • 7j/7"}
                        </span>
                        <a
                          href={HOSPITAL_INFO.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-wood hover:text-champagne transition-colors"
                        >
                          <Navigation className="w-3 h-3" strokeWidth={1.5} />
                          <span>{lang === "ar" ? "الاتجاهات" : "Itinéraire"}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Architectural Deep Anthracite Footer */}
      <footer className="bg-anthracite text-ivory border-t border-white/10 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-5">
              <LbfLogo variant="full" tone="light" className="h-24 w-auto" />
              <p className="text-xs sm:text-[13px] text-ivory/72 leading-relaxed max-w-sm">
                {lang === "ar"
                  ? "المؤسسة الاستشفائية الخاصة LBF (لو بو فريزيي) — عيادة طبية وجراحية مرجعية في تيبازة، الجزائر. الاستعجالات 24/24، مركز PMA، الولادة، الجراحة، السكانير والمخبر."
                  : "LBF Private Hospital — Le Beau Fraisier. Clinique médico-chirurgicale privée à Tipaza, Algérie. Urgences 24/7, Centre PMA, Maternité, Chirurgie, Imagerie Siemens et Laboratoire."}
              </p>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                {lang === "ar" ? "روابط سريعة" : "Navigation"}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-ivory/75 hover:text-ivory transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct Numbers */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                {lang === "ar" ? "الاستقبال والاستعجالات" : "Urgences & Accueil"}
              </h3>
              <div className="space-y-2.5 text-sm text-ivory/80">
                <p className="inline-flex items-center gap-2 text-xs text-red-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emergency" />
                  {t(HOSPITAL_INFO.emergencyHours)}
                </p>
                <p dir="ltr">
                  <a
                    href={HOSPITAL_INFO.phoneMobileHref}
                    className="hover:text-wood transition-colors font-medium"
                  >
                    {HOSPITAL_INFO.phoneMobileDisplay}
                  </a>
                </p>
                <p dir="ltr">
                  <a
                    href={HOSPITAL_INFO.phoneLandlineHref}
                    className="hover:text-wood transition-colors"
                  >
                    {HOSPITAL_INFO.phoneLandlineDisplay}
                  </a>
                </p>
                <p dir="ltr" className="text-xs text-ivory/65">
                  {HOSPITAL_INFO.email}
                </p>
                <a
                  href={HOSPITAL_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-xs text-ivory/65 hover:text-champagne transition-colors"
                >
                  {t(HOSPITAL_INFO.location)}
                </a>
              </div>
            </div>

            {/* Language & Social */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                {lang === "ar" ? "اللغة" : "Langue"}
              </h3>
              <LanguageSwitcher tone="light" align="start" placement="top" />

              <div className="pt-2 space-y-2.5">
                <a
                  href={HOSPITAL_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs text-ivory/75 hover:text-wood transition-colors"
                >
                  <Instagram className="w-4 h-4" strokeWidth={1.5} />
                  <span dir="ltr">{HOSPITAL_INFO.instagramHandle}</span>
                </a>

                <div>
                  <a
                    href="/admin"
                    className="inline-flex items-center gap-1.5 text-[11px] text-champagne/80 hover:text-ivory border border-white/14 hover:border-champagne/35 px-3 py-1.5 rounded-full transition-colors"
                  >
                    <span>
                      {lang === "ar" ? "بوابة الطاقم والإدارة" : "Espace Pro • Staff"}
                    </span>
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Legal & Copyright Bottom Strip */}
          <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-ivory/55">
            <p>
              © {new Date().getFullYear()}{" "}
              {lang === "ar"
                ? "المؤسسة الاستشفائية الخاصة LBF — لو بو فريزيي، تيبازة. جميع الحقوق محفوظة."
                : "LBF Private Hospital — Le Beau Fraisier, Tipaza. Tous droits réservés."}
            </p>
            <p>
              {lang === "ar"
                ? "معلومات طبية للتعريف والتوجيه — في حالة الطوارئ يرجى الاتصال بـ 0550 87 42 42."
                : "Informations médicales à visée informative — En cas d'urgence, appelez le 0550 87 42 42."}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
