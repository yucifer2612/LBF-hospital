"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";

export type Language = "fr" | "ar";

export interface BilingualText {
  fr: string;
  ar: string;
}

interface LanguageContextValue {
  lang: Language;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (text: BilingualText) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "lbf-hospital-lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("fr");

  const applyDocumentLang = useCallback((nextLang: Language) => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    html.lang = nextLang;
    html.dir = nextLang === "ar" ? "rtl" : "ltr";
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "ar" || saved === "fr") {
        setLangState(saved);
        applyDocumentLang(saved);
      } else {
        applyDocumentLang("fr");
      }
    } catch {
      applyDocumentLang("fr");
    }
  }, [applyDocumentLang]);

  const setLang = useCallback(
    (nextLang: Language) => {
      setLangState(nextLang);
      applyDocumentLang(nextLang);
      try {
        window.localStorage.setItem(STORAGE_KEY, nextLang);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    },
    [applyDocumentLang]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === "fr" ? "ar" : "fr");
  }, [lang, setLang]);

  const t = useCallback(
    (text: BilingualText) => text[lang],
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      isRtl: lang === "ar",
      setLang,
      toggleLang,
      t,
    }),
    [lang, setLang, toggleLang, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
