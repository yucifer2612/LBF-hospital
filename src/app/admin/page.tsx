"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  BarChart3,
  Calendar,
  Clock,
  BedDouble,
  Microscope,
  FlaskConical,
  Globe,
  ShieldCheck,
  Sparkles,
  AudioLines,
  LogOut,
  Menu,
  X,
  Search,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Loader2,
  Repeat,
  ArrowLeft,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  ROLE_DEFINITIONS,
  type AdminModuleId,
  type AdminRole,
  type HospitalOperationalSnapshot,
  type StaffAccount,
} from "@/lib/adminTypes";
import { LbfLogo, LbfMonogramSvg } from "@/components/LbfLogo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { acquireScrollLock, releaseScrollLock } from "@/components/MotionPrimitives";
import { AdminLoginScreen } from "@/components/admin/AdminLoginScreen";
import { AdminExecutiveAiDrawer } from "@/components/admin/AdminExecutiveAiDrawer";
import { AnalyticsAndDevisModule } from "@/components/admin/AnalyticsAndDevisModule";
import { Patient360Drawer } from "@/components/admin/Patient360Drawer";
import { PmaVaultDrawer } from "@/components/admin/PmaVaultDrawer";
import {
  AppointmentsModule,
  BedsAndOrModule,
  CmsModule,
  DiagnosticModule,
  OverviewModule,
  PmaModule,
  ScheduleModule,
  SecurityModule,
} from "@/components/admin/AdminModulesViews";

const SIDEBAR_GROUPS: {
  id: string;
  labelFr: string;
  labelAr: string;
  modules: AdminModuleId[];
}[] = [
  {
    id: "command",
    labelFr: "COMMANDEMENT",
    labelAr: "القيادة والتوجيه",
    modules: ["overview", "analytics"],
  },
  {
    id: "clinical",
    labelFr: "CLINIQUE & SOINS",
    labelAr: "الرعاية والعمليات",
    modules: ["appointments", "beds", "pma", "diagnostic"],
  },
  {
    id: "governance",
    labelFr: "GOUVERNANCE",
    labelAr: "الحوكمة والإدارة",
    modules: ["schedule", "cms", "security"],
  },
];

const MODULE_META: Record<
  AdminModuleId,
  {
    fr: string;
    ar: string;
    icon: React.ReactNode;
  }
> = {
  overview: {
    fr: "Vue d'ensemble",
    ar: "نظرة عامة",
    icon: <LayoutDashboard className="w-4 h-4" strokeWidth={1.5} />,
  },
  analytics: {
    fr: "Devis & Stats",
    ar: "التحليلات وعروض الأسعار",
    icon: <BarChart3 className="w-4 h-4" strokeWidth={1.5} />,
  },
  appointments: {
    fr: "Rendez-vous",
    ar: "المواعيد",
    icon: <Calendar className="w-4 h-4" strokeWidth={1.5} />,
  },
  schedule: {
    fr: "Planning & Équipe",
    ar: "الجدول والطاقم",
    icon: <Clock className="w-4 h-4" strokeWidth={1.5} />,
  },
  beds: {
    fr: "Chambres & Blocs",
    ar: "الغرف والعمليات",
    icon: <BedDouble className="w-4 h-4" strokeWidth={1.5} />,
  },
  pma: {
    fr: "Centre PMA",
    ar: "مركز PMA",
    icon: <Microscope className="w-4 h-4" strokeWidth={1.5} />,
  },
  diagnostic: {
    fr: "Labo & Scanner",
    ar: "المخبر والأشعة",
    icon: <FlaskConical className="w-4 h-4" strokeWidth={1.5} />,
  },
  cms: {
    fr: "Site Public",
    ar: "الموقع العام",
    icon: <Globe className="w-4 h-4" strokeWidth={1.5} />,
  },
  security: {
    fr: "Sécurité",
    ar: "الأمان",
    icon: <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />,
  },
};

export default function AdminDashboardPage() {
  const { lang, isRtl } = useLanguage();
  const [booting, setBooting] = useState(true);
  const [demoLoginEnabled, setDemoLoginEnabled] = useState(true);
  const [tursoConnected, setTursoConnected] = useState(false);
  const [r2Connected, setR2Connected] = useState(false);
  const [staff, setStaff] = useState<StaffAccount | null>(null);
  const [snapshot, setSnapshot] = useState<HospitalOperationalSnapshot | null>(
    null
  );
  const syncVersionRef = React.useRef<number>(0);
  const [activeModule, setActiveModule] = useState<AdminModuleId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiTab, setAiTab] = useState<"chat" | "voice">("chat");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [selectedPatientAptId, setSelectedPatientAptId] = useState<string | null>(
    null
  );
  const [selectedPmaCaseId, setSelectedPmaCaseId] = useState<string | null>(null);

  // Native-app mobile back-button navigation stack so pressing Back never kicks staff out to `/`
  const moduleHistoryRef = React.useRef<AdminModuleId[]>([]);
  const lastBackExitPromptRef = React.useRef<number>(0);
  const guardInitializedRef = React.useRef<boolean>(false);
  const uiStateRef = React.useRef({
    activeModule: "overview" as AdminModuleId,
    defaultModule: "overview" as AdminModuleId,
    mobileMenuOpen: false,
    cmdOpen: false,
    aiOpen: false,
    selectedPatientAptId: null as string | null,
    selectedPmaCaseId: null as string | null,
  });

  useEffect(() => {
    uiStateRef.current = {
      activeModule,
      defaultModule: staff
        ? ROLE_DEFINITIONS[staff.role].defaultModule
        : "overview",
      mobileMenuOpen,
      cmdOpen,
      aiOpen,
      selectedPatientAptId,
      selectedPmaCaseId,
    };
  }, [
    activeModule,
    staff,
    mobileMenuOpen,
    cmdOpen,
    aiOpen,
    selectedPatientAptId,
    selectedPmaCaseId,
  ]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const loadState = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/state", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          snapshot?: HospitalOperationalSnapshot;
          tursoConnected?: boolean;
          r2Connected?: boolean;
          syncVersion?: number;
        };
        if (data.snapshot) setSnapshot(data.snapshot);
        if (typeof data.tursoConnected === "boolean") {
          setTursoConnected(data.tursoConnected);
        }
        if (typeof data.r2Connected === "boolean") {
          setR2Connected(data.r2Connected);
        }
        if (typeof data.syncVersion === "number") {
          syncVersionRef.current = data.syncVersion;
        }
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Initial session check
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = (await res.json()) as {
          authenticated?: boolean;
          staff?: StaffAccount;
          demoLoginEnabled?: boolean;
          tursoConnected?: boolean;
        };
        setDemoLoginEnabled(data.demoLoginEnabled !== false);
        setTursoConnected(Boolean(data.tursoConnected));
        if (data.authenticated && data.staff) {
          setStaff(data.staff);
          setActiveModule(ROLE_DEFINITIONS[data.staff.role].defaultModule);
          await loadState();
        }
      } finally {
        setBooting(false);
      }
    })();
  }, [loadState]);

  // Adaptive Visibility-Aware Smart Delta Pulse (< 100 bytes/ping, 0 polling in background tabs!)
  useEffect(() => {
    if (!staff) return;
    const intervalMs =
      staff.role === "reception" ||
      staff.role === "superadmin" ||
      staff.role === "cofounder"
        ? 30_000
        : 60_000;

    const checkPulse = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      try {
        const res = await fetch("/api/admin/pulse", { cache: "no-store" });
        if (!res.ok) return;
        const pulse = (await res.json()) as { v?: number };
        if (typeof pulse.v === "number" && pulse.v > syncVersionRef.current) {
          syncVersionRef.current = pulse.v;
          await loadState();
        }
      } catch {
        // Silent retry on next visibility cycle
      }
    };

    const timer = window.setInterval(() => {
      void checkPulse();
    }, intervalMs);

    const onVisChange = () => {
      if (document.visibilityState === "visible") {
        void checkPulse();
      }
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [staff, loadState]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!cmdOpen) return;
    acquireScrollLock();
    return () => releaseScrollLock();
  }, [cmdOpen]);

  // Listen for live public bookings from `/` tabs in the same browser
  useEffect(() => {
    if (!staff || typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel("lbf-hospital-sync");
    ch.onmessage = (ev) => {
      if (ev.data?.type === "new_public_booking") {
        void loadState();
        showToast(
          lang === "ar"
            ? `وصل حجز جديد من الموقع: ${ev.data.reference || ""}`
            : `Nouveau rendez-vous reçu du site : ${ev.data.reference || ""}`
        );
      }
    };
    return () => ch.close();
  }, [staff, loadState, showToast, lang]);

  // Intercept hardware/browser Back inside /admin:
  // 1) Close open drawer/modal -> 2) Step back through Admin modules -> 3) Require double-back to exit /admin
  useEffect(() => {
    if (!staff || typeof window === "undefined") {
      guardInitializedRef.current = false;
      return;
    }

    if (!guardInitializedRef.current) {
      window.history.replaceState(
        { ...(window.history.state || {}), lbfAdminRoot: true },
        "",
        window.location.href
      );
      window.history.pushState(
        { lbfAdminGuard: true },
        "",
        window.location.href
      );
      guardInitializedRef.current = true;
    }

    const onPopState = () => {
      const st = uiStateRef.current;

      // Priority 1: Close topmost open overlay/drawer without leaving /admin
      if (st.cmdOpen) {
        setCmdOpen(false);
        window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
        return;
      }
      if (st.mobileMenuOpen) {
        setMobileMenuOpen(false);
        window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
        return;
      }
      if (st.selectedPatientAptId) {
        setSelectedPatientAptId(null);
        window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
        return;
      }
      if (st.selectedPmaCaseId) {
        setSelectedPmaCaseId(null);
        window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
        return;
      }
      if (st.aiOpen) {
        setAiOpen(false);
        window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
        return;
      }

      // Priority 2: Step back through previously visited Admin modules
      if (moduleHistoryRef.current.length > 0) {
        const prevMod = moduleHistoryRef.current.pop()!;
        setActiveModule(prevMod);
        window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
        return;
      }

      if (st.activeModule !== st.defaultModule) {
        setActiveModule(st.defaultModule);
        window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
        return;
      }

      // Priority 3: On root Admin screen -> require intentional double-back within 2.5s to exit
      const now = Date.now();
      if (now - lastBackExitPromptRef.current < 2500) {
        guardInitializedRef.current = false;
        window.history.back();
        return;
      }

      lastBackExitPromptRef.current = now;
      window.history.pushState({ lbfAdminGuard: true }, "", window.location.href);
      showToast(
        lang === "ar"
          ? "اضغط رجوع مرة أخرى للخروج إلى الموقع العام"
          : "Appuyez à nouveau sur Retour pour revenir au site public"
      );
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [staff, lang, showToast]);

  // Global Cmd+K Command Palette shortcut
  useEffect(() => {
    if (!staff) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((p) => !p);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [staff]);

  const handleAuthenticated = async (signedStaff: StaffAccount) => {
    setStaff(signedStaff);
    setActiveModule(ROLE_DEFINITIONS[signedStaff.role].defaultModule);
    await loadState();
  };

  const handleQuickRoleSwitch = async (nextRole: AdminRole) => {
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "role_preview", role: nextRole }),
    });
    if (res.ok) {
      const data = (await res.json()) as { staff?: StaffAccount };
      if (data.staff) {
        setStaff(data.staff);
        setActiveModule(ROLE_DEFINITIONS[data.staff.role].defaultModule);
        await loadState();
        showToast(
          lang === "ar"
            ? `تم التبديل إلى دور: ${ROLE_DEFINITIONS[nextRole].labelAr}`
            : `Espace basculé : ${ROLE_DEFINITIONS[nextRole].labelFr}`
        );
      }
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setStaff(null);
    setSnapshot(null);
  };

  const handleMutate = useCallback(
    async (
      action: string,
      payload: Record<string, unknown>,
      toastMsg?: string
    ) => {
      setMutating(true);
      try {
        const res = await fetch("/api/admin/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, payload }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            snapshot?: HospitalOperationalSnapshot;
            syncVersion?: number;
          };
          if (data.snapshot) setSnapshot(data.snapshot);
          if (typeof data.syncVersion === "number") {
            syncVersionRef.current = data.syncVersion;
          }
          if (toastMsg) showToast(toastMsg);
        }
      } finally {
        setMutating(false);
      }
    },
    [showToast]
  );

  const selectedPatientAppointment = useMemo(
    () =>
      snapshot?.appointments.find((a) => a.id === selectedPatientAptId) || null,
    [snapshot, selectedPatientAptId]
  );

  const selectedPmaCase = useMemo(
    () => snapshot?.pmaCases.find((c) => c.id === selectedPmaCaseId) || null,
    [snapshot, selectedPmaCaseId]
  );

  const allowedModules = useMemo(
    () => (staff ? ROLE_DEFINITIONS[staff.role].modules : []),
    [staff]
  );

  const navigateSafely = useCallback(
    (mod: AdminModuleId) => {
      if (allowedModules.includes(mod)) {
        setActiveModule((curr) => {
          if (curr !== mod) {
            moduleHistoryRef.current = [
              ...moduleHistoryRef.current.slice(-15),
              curr,
            ];
          }
          return mod;
        });
        setMobileMenuOpen(false);
      }
    },
    [allowedModules]
  );

  const handleBackStep = useCallback(() => {
    if (moduleHistoryRef.current.length > 0) {
      const prev = moduleHistoryRef.current.pop()!;
      setActiveModule(prev);
      return;
    }
    if (staff) {
      setActiveModule(ROLE_DEFINITIONS[staff.role].defaultModule);
    }
  }, [staff]);

  if (booting) {
    return (
      <div className="min-h-screen bg-anthracite text-ivory flex flex-col items-center justify-center gap-4">
        <LbfMonogramSvg className="w-10 h-10" color="#DDD0C3" />
        <Loader2 className="w-5 h-5 text-wood animate-spin" />
      </div>
    );
  }

  if (!staff) {
    return (
      <AdminLoginScreen
        demoLoginEnabled={demoLoginEnabled}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const roleDef = ROLE_DEFINITIONS[staff.role];
  const pendingCount =
    snapshot?.appointments.filter((a) => a.status === "pending").length || 0;
  const activeAlertCount =
    (snapshot?.interFloorAlerts || []).filter((al) => !al.acknowledged).length;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-anthracite text-ivory">
      {/* Brand Top */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <LbfLogo tone="light" />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active Staff Profile + Clean Role Selector */}
      <div className="px-4 py-4 border-b border-white/8 space-y-2.5">
        <div className="px-1 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-ivory truncate">
              {lang === "ar" ? staff.nameAr : staff.nameFr}
            </p>
            <span className="w-2 h-2 rounded-full bg-[#7AB3B8] shrink-0" />
          </div>
          <p className="text-[11px] text-ivory/55 truncate">
            {lang === "ar" ? staff.floorAr : staff.floorFr}
          </p>
        </div>

        {demoLoginEnabled ? (
          <div className="relative">
            <Repeat className="w-3.5 h-3.5 text-champagne/80 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label={lang === "ar" ? "تبديل الدور" : "Changer de rôle"}
              value={staff.role}
              onChange={(e) => handleQuickRoleSwitch(e.target.value as AdminRole)}
              className="w-full ps-8 pe-3 py-2 rounded-xl bg-white/8 hover:bg-white/12 border border-white/12 text-xs font-medium text-champagne outline-none cursor-pointer transition-colors [&>option]:bg-anthracite [&>option]:text-ivory"
            >
              {(Object.keys(ROLE_DEFINITIONS) as AdminRole[]).map((r) => (
                <option key={r} value={r}>
                  {lang === "ar"
                    ? ROLE_DEFINITIONS[r].labelAr
                    : ROLE_DEFINITIONS[r].labelFr}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-wood/20 border border-wood/35 text-champagne text-[10.5px] font-medium">
            {lang === "ar" ? roleDef.labelAr : roleDef.labelFr}
          </span>
        )}
      </div>

      {/* Role-Filtered 3-Group Architectural Navigation */}
      <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] px-3 py-3.5 space-y-4">
        {SIDEBAR_GROUPS.map((group) => {
          const groupModules = group.modules.filter((m) =>
            allowedModules.includes(m)
          );
          if (groupModules.length === 0) return null;
          return (
            <div key={group.id} className="space-y-1">
              <p className="px-3 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ivory/40">
                {lang === "ar" ? group.labelAr : group.labelFr}
              </p>
              {groupModules.map((mod) => {
                const meta = MODULE_META[mod];
                const active = activeModule === mod;
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => navigateSafely(mod)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-white/12 text-champagne border border-champagne/25"
                        : "text-ivory/75 hover:bg-white/6 hover:text-ivory border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={active ? "text-wood" : "text-ivory/60"}>
                        {meta.icon}
                      </span>
                      <span className="truncate">
                        {lang === "ar" ? meta.ar : meta.fr}
                      </span>
                    </span>
                    {mod === "overview" && activeAlertCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-emergency text-white text-[10px] font-semibold">
                        {activeAlertCount}
                      </span>
                    )}
                    {mod === "appointments" && pendingCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-wood text-white text-[10px] font-semibold">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom Links */}
      <div className="p-3.5 border-t border-white/10 space-y-1.5">
        <Link
          href="/"
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-ivory/75 hover:bg-white/8 hover:text-ivory transition-colors"
        >
          <span>{lang === "ar" ? "الموقع العام للمرضى" : "Site Public Patients"}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-red-300/90 hover:bg-red-500/15 transition-colors cursor-pointer"
        >
          <span>{lang === "ar" ? "تسجيل الخروج" : "Déconnexion"}</span>
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-anthracite flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-e border-taupe/15">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 h-[100dvh] z-50 lg:hidden flex overflow-hidden overscroll-none">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-anthracite/65 backdrop-blur-xs touch-none overscroll-none"
            />
            <motion.div
              initial={{ x: isRtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "100%" : "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 w-72 max-w-[86vw] h-full shadow-2xl overflow-hidden overscroll-none"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 w-full max-w-full overflow-x-clip flex flex-col">
        {/* Top Alabaster Glass Header */}
        <header className="sticky top-0 z-30 bg-ivory/92 backdrop-blur-xl border-b border-taupe/20 px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-white border border-taupe/25 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            {activeModule !== roleDef.defaultModule && (
              <button
                type="button"
                onClick={handleBackStep}
                className="lg:hidden w-8 h-8 rounded-full bg-ivory hover:bg-ivory-warm border border-taupe/22 flex items-center justify-center cursor-pointer shrink-0 text-anthracite"
                aria-label={lang === "ar" ? "رجوع" : "Retour"}
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            )}
            <div className="min-w-0 flex-1">
              <p className="lg:hidden text-[9.5px] uppercase tracking-[0.15em] text-mineral font-semibold truncate">
                {lang === "ar" ? roleDef.shortAr : roleDef.shortFr}
              </p>
              <h1 className="editorial-serif text-lg sm:text-2xl leading-tight text-anthracite truncate">
                {lang === "ar"
                  ? MODULE_META[activeModule].ar
                  : MODULE_META[activeModule].fr}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white hover:bg-ivory-warm border border-taupe/25 text-xs text-ink-muted cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "بحث سريع" : "Recherche"}</span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-ivory border border-taupe/20 font-mono">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => void loadState()}
              className="hidden sm:flex w-9 h-9 rounded-full bg-white hover:bg-ivory-warm border border-taupe/25 text-anthracite items-center justify-center cursor-pointer"
              aria-label="Refresh"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>

            <LanguageSwitcher tone="dark" />

            {/* Cohesive Executive AI + Voice Pill */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-anthracite border border-anthracite">
              <button
                type="button"
                onClick={() => {
                  setAiTab("chat");
                  setAiOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full hover:bg-white/10 text-ivory text-xs font-medium cursor-pointer"
                aria-label="LBF Executive AI"
              >
                <Sparkles className="w-3.5 h-3.5 text-champagne" />
                <span className="hidden md:inline">
                  {lang === "ar" ? "المساعد" : "AI"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAiTab("voice");
                  setAiOpen(true);
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-mineral hover:bg-mineral-dark text-white flex items-center justify-center cursor-pointer"
                aria-label={lang === "ar" ? "المساعد الصوتي" : "Co-Pilote Vocal"}
                title={lang === "ar" ? "المساعد الصوتي" : "Co-Pilote Vocal"}
              >
                <AudioLines className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Quick Module Pill Strip (1-tap switching across all role modules!) */}
        <div className="lg:hidden sticky top-14 z-20 w-full max-w-full min-w-0 bg-ivory/95 backdrop-blur-md border-b border-taupe/18 px-3.5 py-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 w-max">
            {allowedModules.map((mod) => {
              const meta = MODULE_META[mod];
              const active = activeModule === mod;
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => navigateSafely(mod)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-anthracite text-ivory border-anthracite"
                      : "bg-white text-anthracite border-taupe/22"
                  }`}
                >
                  <span className={active ? "text-champagne" : "text-mineral"}>
                    {meta.icon}
                  </span>
                  <span>{lang === "ar" ? meta.ar : meta.fr}</span>
                  {mod === "appointments" && pendingCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-wood text-white text-[9.5px] font-semibold">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:end-5 z-[70] flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-full bg-anthracite text-ivory border border-champagne/30 shadow-xl text-xs font-medium"
            >
              <CheckCircle2 className="w-4 h-4 text-[#7AB3B8] shrink-0" />
              <span className="truncate">{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Module Content */}
        <main className="flex-1 px-4 py-5 sm:px-7 sm:py-7 lg:px-10 lg:py-8 max-w-6xl w-full min-w-0 mx-auto">
          {!snapshot ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-wood" />
            </div>
          ) : (
            <>
              {activeModule === "overview" && (
                <OverviewModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenPatient360={(id) => setSelectedPatientAptId(id)}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
              {activeModule === "analytics" && (
                <AnalyticsAndDevisModule
                  snapshot={snapshot}
                  perms={roleDef}
                  lang={lang}
                  busy={mutating}
                  onAction={(action, payload) =>
                    handleMutate(
                      action,
                      payload,
                      action === "create_devis"
                        ? lang === "ar"
                          ? "تم إصدار وحفظ عرض السعر الرسمي"
                          : "Devis officiel LBF créé et archivé"
                        : lang === "ar"
                        ? "تم تحديث حالة عرض السعر"
                        : "Statut du devis mis à jour"
                    )
                  }
                />
              )}
              {activeModule === "appointments" && (
                <AppointmentsModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenPatient360={(id) => setSelectedPatientAptId(id)}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
              {activeModule === "schedule" && (
                <ScheduleModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
              {activeModule === "beds" && (
                <BedsAndOrModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
              {activeModule === "pma" && (
                <PmaModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenPmaVault={(id) => setSelectedPmaCaseId(id)}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
              {activeModule === "diagnostic" && (
                <DiagnosticModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  r2Connected={r2Connected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
              {activeModule === "cms" && (
                <CmsModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  r2Connected={r2Connected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
              {activeModule === "security" && (
                <SecurityModule
                  snapshot={snapshot}
                  staff={staff}
                  tursoConnected={tursoConnected}
                  r2Connected={r2Connected}
                  onMutate={handleMutate}
                  onNavigateModule={navigateSafely}
                  onOpenAi={(t) => {
                    setAiTab(t);
                    setAiOpen(true);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Cmd+K Command Palette */}
      <AnimatePresence>
        {cmdOpen && (
          <div className="fixed inset-0 h-[100dvh] z-[75] flex items-start justify-center pt-20 px-4 overflow-hidden overscroll-none">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCmdOpen(false)}
              className="fixed inset-0 bg-anthracite/60 backdrop-blur-xs touch-none overscroll-none"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-taupe/25 shadow-2xl overflow-hidden overscroll-none"
            >
              <div className="p-3.5 border-b border-taupe/20 flex items-center gap-2.5 touch-none">
                <Search className="w-4 h-4 text-taupe" />
                <input
                  type="text"
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder={
                    lang === "ar"
                      ? "انتقل لأي قسم أو ابحث عن حجز..."
                      : "Aller vers un module ou rechercher un RDV..."
                  }
                  className="flex-1 text-sm outline-none text-anthracite"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="text-xs text-taupe-dark px-2 py-1 rounded bg-ivory cursor-pointer"
                >
                  ESC
                </button>
              </div>
              <div className="p-2 max-h-72 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] space-y-1">
                {allowedModules
                  .filter((m) =>
                    `${MODULE_META[m].fr} ${MODULE_META[m].ar}`
                      .toLowerCase()
                      .includes(cmdQuery.toLowerCase())
                  )
                  .map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        navigateSafely(m);
                        setCmdOpen(false);
                        setCmdQuery("");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-ivory text-xs font-medium text-anthracite cursor-pointer text-start"
                    >
                      <span className="text-mineral">{MODULE_META[m].icon}</span>
                      <span>
                        {lang === "ar" ? MODULE_META[m].ar : MODULE_META[m].fr}
                      </span>
                    </button>
                  ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Patient 360° & Ambient AI Clinical Scribe Drawer */}
      <Patient360Drawer
        appointment={selectedPatientAppointment}
        diagnosticReports={snapshot?.diagnosticReports || []}
        perms={roleDef}
        lang={lang}
        busy={mutating}
        onClose={() => setSelectedPatientAptId(null)}
        onAction={(action, payload) =>
          handleMutate(
            action,
            payload,
            action === "save_soap_note"
              ? lang === "ar"
                ? "تم حفظ بطاقة SOAP في ملف المريض"
                : "Fiche SOAP enregistrée dans le dossier 360°"
              : lang === "ar"
              ? "تم تحديث بيانات السلامة والتخدير"
              : "Sécurité clinique & pré-anesthésie mises à jour"
          )
        }
      />

      {/* Confidential PMA eIVF & Double-Witness Vault Drawer */}
      <PmaVaultDrawer
        pmaCase={selectedPmaCase}
        lang={lang}
        busy={mutating}
        onClose={() => setSelectedPmaCaseId(null)}
        onAction={(action, payload) =>
          handleMutate(
            action,
            payload,
            action === "verify_pma_witness"
              ? lang === "ar"
                ? "تم اعتماد وختم التحقق المزدوج Double-Witness"
                : "Double-Witness électronique scellé dans l'audit"
              : lang === "ar"
              ? "تم تحديث مرحلة ملف PMA السري"
              : "Étape du dossier PMA mise à jour"
          )
        }
      />

      {/* Role-Aware LBF Executive AI Drawer & Persistent Voice Pill */}
      <AdminExecutiveAiDrawer
        open={aiOpen}
        initialTab={aiTab}
        staff={staff}
        onClose={() => setAiOpen(false)}
        onExpand={(t) => {
          setAiTab(t);
          setAiOpen(true);
        }}
        onNavigateModule={navigateSafely}
        onSnapshotUpdated={(nextSnap) => setSnapshot(nextSnap)}
        onRefreshState={loadState}
        onToast={showToast}
      />
    </div>
  );
}
