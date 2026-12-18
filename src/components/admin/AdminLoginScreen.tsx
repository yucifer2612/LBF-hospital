"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Loader2,
  Building2,
  UserCog,
  Crown,
  Stethoscope,
  Microscope,
  Headphones,
  FlaskConical,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  INITIAL_STAFF_ACCOUNTS,
  ROLE_DEFINITIONS,
  type AdminRole,
  type StaffAccount,
} from "@/lib/adminTypes";
import { LbfLogo } from "@/components/LbfLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { SafeImage } from "@/components/SafeImage";
import { APPLE_EASE } from "@/components/MotionPrimitives";

const ROLE_ICONS: Record<AdminRole, React.ReactNode> = {
  superadmin: <UserCog className="w-4 h-4" strokeWidth={1.5} />,
  cofounder: <Crown className="w-4 h-4" strokeWidth={1.5} />,
  doctor: <Stethoscope className="w-4 h-4" strokeWidth={1.5} />,
  pma_lab: <Microscope className="w-4 h-4" strokeWidth={1.5} />,
  reception: <Headphones className="w-4 h-4" strokeWidth={1.5} />,
  diagnostic: <FlaskConical className="w-4 h-4" strokeWidth={1.5} />,
};

interface AdminLoginScreenProps {
  demoLoginEnabled: boolean;
  onAuthenticated: (staff: StaffAccount) => void;
}

export function AdminLoginScreen({
  demoLoginEnabled,
  onAuthenticated,
}: AdminLoginScreenProps) {
  const { lang } = useLanguage();
  const [email, setEmail] = useState("dr.chebila@lebeaufraisier.dz");
  const [password, setPassword] = useState("LBF2026!");
  const [loading, setLoading] = useState(false);
  const [loadingRole, setLoadingRole] = useState<AdminRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "credentials",
          email: email.trim(),
          password,
        }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        staff?: StaffAccount;
      };
      if (res.ok && data.authenticated && data.staff) {
        onAuthenticated(data.staff);
      } else {
        setError(
          lang === "ar"
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            : "Identifiants incorrects. Vérifiez votre email professionnel et mot de passe."
        );
      }
    } catch {
      setError(
        lang === "ar"
          ? "تعذّر الاتصال بالخادم، يرجى إعادة المحاولة."
          : "Connexion impossible au serveur."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRolePreview = async (role: AdminRole) => {
    setLoadingRole(role);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "role_preview", role }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        staff?: StaffAccount;
      };
      if (res.ok && data.authenticated && data.staff) {
        onAuthenticated(data.staff);
      }
    } finally {
      setLoadingRole(null);
    }
  };

  const roleCards: { role: AdminRole; staff: StaffAccount }[] = (
    [
      "superadmin",
      "cofounder",
      "doctor",
      "pma_lab",
      "reception",
      "diagnostic",
    ] as AdminRole[]
  ).map((r) => ({
    role: r,
    staff: INITIAL_STAFF_ACCOUNTS.find((s) => s.role === r)!,
  }));

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-anthracite grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Obsidian Editorial Showcase */}
      <div className="relative hidden lg:flex lg:col-span-5 bg-anthracite text-ivory flex-col justify-between p-10 overflow-hidden">
        <div className="absolute inset-0 opacity-28">
          <SafeImage
            src="/images/lbf-reception-modern.jpg"
            alt="LBF Private Hospital Tipaza"
            className="w-full h-full object-cover"
            objectPosition="center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-anthracite via-anthracite/85 to-anthracite/65" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <LbfLogo tone="light" />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/14 text-[11px] font-medium text-champagne">
            <ShieldCheck className="w-3.5 h-3.5 text-wood" strokeWidth={1.5} />
            <span>RBAC • 7 Niveaux</span>
          </span>
        </div>

        <div className="relative z-10 space-y-6 my-auto py-12">
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-champagne">
            <span className="w-1.5 h-1.5 rounded-full bg-wood" />
            <span>
              {lang === "ar"
                ? "بوابة القيادة والإدارة الطبية • تيبازة"
                : "PORTAIL DE COMMANDEMENT CLINIQUE • TIPAZA"}
            </span>
          </p>

          <h1 className="editorial-serif text-4xl xl:text-5xl leading-[1.1] text-ivory">
            {lang === "ar"
              ? "إدارة استشفائية دقيقة بهدوء سويسري"
              : "Piloter l'excellence clinique en toute sérénité."}
          </h1>

          <p className="text-sm text-ivory/75 leading-relaxed max-w-md">
            {lang === "ar"
              ? "مساحة موحّدة ومقسّمة بالأدوار للرئاسة التنفيذية، الأطباء، مركز PMA السري، الاستقبال والمخبر — مدعومة بمساعد ذكي كتابي وصوتي."
              : "Un espace unifié cloisonné par rôles pour la Direction, les Co-Fondateurs, les Médecins, le Centre PMA confidentiel, l'Accueil 24/7 et le Plateau Technique — assisté par LBF Executive AI."}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 max-w-md">
            <div className="p-3.5 rounded-2xl bg-white/6 border border-white/12 backdrop-blur-md">
              <p className="editorial-serif text-2xl text-champagne">6 Rôles</p>
              <p className="text-[11px] text-ivory/70 mt-0.5">
                {lang === "ar"
                  ? "صلاحيات معزولة + سجل تدقيق"
                  : "Permissions isolées & audit"}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/6 border border-white/12 backdrop-blur-md">
              <p className="editorial-serif text-2xl text-champagne">
                AI + Vocal
              </p>
              <p className="text-[11px] text-ivory/70 mt-0.5">
                {lang === "ar"
                  ? "مرافق ذكي مخصّص لكل دور"
                  : "Co-pilote adapté à chaque rôle"}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-ivory/60 border-t border-white/10 pt-5">
          <span className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-wood" />
            <span>Ilot n° 264, Tipaza 42000</span>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-champagne hover:text-ivory transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{lang === "ar" ? "العودة للموقع العام" : "Site Public"}</span>
          </Link>
        </div>
      </div>

      {/* Right Interactive Sign-In + Instant Role Matrix */}
      <div className="min-w-0 lg:col-span-7 flex flex-col justify-between p-4 sm:p-8 lg:p-12 overflow-y-auto">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="lg:hidden">
            <LbfLogo tone="dark" />
          </div>
          <Link
            href="/"
            className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-anthracite transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>
              {lang === "ar"
                ? "الرجوع إلى موقع المرضى"
                : "Retour au site patients"}
            </span>
          </Link>
          <LanguageSwitcher tone="dark" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: APPLE_EASE }}
          className="w-full max-w-xl mx-auto space-y-7 my-auto"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-mineral">
              {lang === "ar" ? "LBF COMMAND • دخول الطاقم" : "LBF COMMAND • ACCÈS STAFF"}
            </p>
            <h2 className="editorial-serif text-3xl sm:text-4xl text-anthracite">
              {lang === "ar" ? "تسجيل الدخول المهني" : "Connexion Professionnelle"}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              {lang === "ar"
                ? "سجّل دخولك بحسابك المهني أو اختر دوراً أدناه لمعاينة صلاحياته فوراً."
                : "Connectez-vous avec votre compte LBF ou sélectionnez un rôle ci-dessous pour explorer son espace dédié."}
            </p>
          </div>

          {/* Standard Credentials Form */}
          <form
            onSubmit={handleCredentialsSubmit}
            className="p-5 sm:p-6 rounded-2xl bg-white border border-taupe/22 shadow-[0_10px_34px_rgba(27,31,38,0.04)] space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 min-w-0">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-taupe-dark">
                  {lang === "ar" ? "البريد المهني" : "Email professionnel"}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-taupe absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full ps-10 pe-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/25 text-xs sm:text-sm text-anthracite focus:border-wood outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-taupe-dark">
                  {lang === "ar" ? "كلمة المرور" : "Mot de passe"}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-taupe absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full ps-10 pe-3.5 py-2.5 rounded-xl bg-ivory border border-taupe/25 text-xs sm:text-sm text-anthracite focus:border-wood outline-none"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="text-xs text-emergency font-medium">{error}</p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-ink-muted">
                {lang === "ar" ? "كلمة مرور المعاينة:" : "Code d'accès démo :"}{" "}
                <span className="font-mono font-semibold text-anthracite" dir="ltr">
                  LBF2026!
                </span>
              </p>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-anthracite hover:bg-mineral text-ivory text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{lang === "ar" ? "دخول آمن" : "Se connecter"}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Instant Role-Based Access Cards (6 Real LBF Roles) */}
          {demoLoginEnabled && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-taupe-dark flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-wood" />
                  <span>
                    {lang === "ar"
                      ? "دخول سريع حسب الدور الوظيفي (6 أدوار)"
                      : "Accès direct par rôle clinique (6 espaces dédiés)"}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                {roleCards.map(({ role, staff }) => {
                  const def = ROLE_DEFINITIONS[role];
                  const isBusy = loadingRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      disabled={Boolean(loadingRole)}
                      onClick={() => handleRolePreview(role)}
                      className="min-w-0 overflow-hidden group text-start p-3.5 rounded-2xl bg-white hover:bg-anthracite hover:text-ivory border border-taupe/22 hover:border-anthracite transition-all duration-200 cursor-pointer flex items-start gap-3 shadow-[0_2px_10px_rgba(27,31,38,0.03)]"
                    >
                      <span className="w-9 h-9 rounded-xl bg-ivory-warm group-hover:bg-white/12 text-mineral group-hover:text-champagne flex items-center justify-center shrink-0 transition-colors">
                        {isBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          ROLE_ICONS[role]
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">
                          {lang === "ar" ? def.labelAr : def.labelFr}
                        </p>
                        <p className="text-[11px] text-ink-muted group-hover:text-champagne/85 truncate mt-0.5">
                          {lang === "ar" ? staff.nameAr : staff.nameFr}
                        </p>
                        <p className="text-[10px] text-taupe-dark group-hover:text-ivory/65 truncate mt-1">
                          {lang === "ar" ? staff.floorAr : staff.floorFr}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>

        <p className="text-[11px] text-center text-taupe-dark pt-6">
          {lang === "ar"
            ? "جلسات مشفّرة ومحمية بصلاحيات الأدوار وسجل تدقيق أمني — LBF Private Hospital Tipaza"
            : "Sessions signées HttpOnly, contrôle d'accès RBAC & journal d'audit — LBF Private Hospital Tipaza"}
        </p>
      </div>
    </div>
  );
}
