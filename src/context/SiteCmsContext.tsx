"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { SiteCmsSettings } from "@/lib/adminTypes";

export type PublicCmsState = Partial<SiteCmsSettings> & {
  loaded: boolean;
};

const DEFAULT_CMS: PublicCmsState = {
  loaded: false,
  announcementEnabled: false,
  announcementFr: "",
  announcementAr: "",
  scheduleOverrides: {},
  hero: {},
  contact: {},
  pmaSection: {},
  galleryImageOverrides: {},
  customGalleryPhotos: [],
  doctorOverrides: {},
  customTestimonials: [],
  hiddenTestimonialIds: [],
};

const SiteCmsContext = createContext<PublicCmsState>(DEFAULT_CMS);

export function SiteCmsProvider({ children }: { children: React.ReactNode }) {
  const [cms, setCms] = useState<PublicCmsState>(DEFAULT_CMS);

  useEffect(() => {
    let alive = true;
    fetch("/api/public/cms")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Partial<SiteCmsSettings> | null) => {
        if (!alive || !data) return;
        setCms({
          ...DEFAULT_CMS,
          ...data,
          loaded: true,
        });
      })
      .catch(() => {
        if (alive) setCms((prev) => ({ ...prev, loaded: true }));
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <SiteCmsContext.Provider value={cms}>{children}</SiteCmsContext.Provider>
  );
}

export function useSiteCms(): PublicCmsState {
  return useContext(SiteCmsContext);
}
