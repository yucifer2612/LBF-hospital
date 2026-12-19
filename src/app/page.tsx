"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { LuxurySiteIntro } from "@/components/LuxurySiteIntro";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { MobileQuickDock } from "@/components/MobileQuickDock";
import { EquipmentTrustStrip } from "@/components/EquipmentTrustStrip";
import { PatientHubSection } from "@/components/PatientHubSection";
import { MedicalPolesSection } from "@/components/MedicalPolesSection";
import { PmaSpotlightSection } from "@/components/PmaSpotlightSection";
import { ScheduleSection } from "@/components/ScheduleSection";
import {
  PatientPortalSection,
  PatientPortalModal,
} from "@/components/PatientPortalSection";
import { GallerySection } from "@/components/GallerySection";
import { FoundersSection } from "@/components/FoundersSection";
import { TeamSection } from "@/components/TeamSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { FaqSection } from "@/components/FaqSection";
import { ContactFooter } from "@/components/ContactFooter";
import { BookingModal } from "@/components/BookingModal";
import { FloatingConcierge } from "@/components/FloatingConcierge";
import { AiConciergeWidget } from "@/components/AiConciergeWidget";
import { SpotlightSearchModal } from "@/components/SpotlightSearchModal";
import type { DayKey, SpecialtyId } from "@/data/hospitalData";
import type { LiveBookingPatch } from "@/lib/conciergeActions";

export default function HomePage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [portalAutoDemo, setPortalAutoDemo] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInitialTab, setAiInitialTab] = useState<"chat" | "voice">("chat");
  const [liveBookingPatch, setLiveBookingPatch] =
    useState<LiveBookingPatch | null>(null);
  const patchSeqRef = useRef(0);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  const [bookingSpecialty, setBookingSpecialty] = useState<
    SpecialtyId | undefined
  >(undefined);
  const [bookingDay, setBookingDay] = useState<DayKey | undefined>(undefined);
  const [bookingDoctorId, setBookingDoctorId] = useState<string | undefined>(
    undefined
  );
  const [bookingNote, setBookingNote] = useState<string | undefined>(undefined);

  const openBooking = useCallback(
    (
      specialtyId?: SpecialtyId,
      day?: DayKey,
      doctorId?: string,
      note?: string
    ) => {
      setPortalModalOpen(false);
      setBookingSpecialty(specialtyId);
      setBookingDay(day);
      setBookingDoctorId(doctorId);
      setBookingNote(note);
      setBookingOpen(true);
    },
    []
  );

  // Live co-pilot hook: opens or updates BookingModal in real time without resetting progress
  const applyLiveBookingPatch = useCallback(
    (patch: Omit<LiveBookingPatch, "seq">) => {
      patchSeqRef.current += 1;
      setPortalModalOpen(false);
      setBookingOpen(true);
      setLiveBookingPatch({
        ...patch,
        seq: patchSeqRef.current,
      });
    },
    []
  );

  const openPortalModal = useCallback((autoDemo = false) => {
    setBookingOpen(false);
    setPortalAutoDemo(autoDemo);
    setPortalModalOpen(true);
  }, []);

  const closeActiveModals = useCallback(() => {
    setBookingOpen(false);
    setPortalModalOpen(false);
    setSearchOpen(false);
  }, []);

  const openAiConcierge = useCallback((tab: "chat" | "voice" = "chat") => {
    setAiInitialTab(tab);
    setAiOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-anthracite">
      <LuxurySiteIntro />
      <ScrollProgressBar />

      <Header
        onOpenBooking={() => openBooking()}
        onOpenPortal={() => openPortalModal(false)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          onOpenBooking={() => openBooking()}
          onOpenPortal={() => openPortalModal(false)}
          onOpenAi={openAiConcierge}
        />

        <MobileQuickDock />

        <EquipmentTrustStrip />

        <PatientHubSection
          onBookWithDoctor={(specId, docId, note) =>
            openBooking(specId, undefined, docId, note)
          }
          onOpenAi={openAiConcierge}
        />

        <MedicalPolesSection
          onBookSpecialty={(specId, docId) =>
            openBooking(specId, undefined, docId)
          }
        />

        <PmaSpotlightSection
          onBookSpecialty={(specId) => openBooking(specId)}
        />

        <ScheduleSection
          onBookSlot={(specId, day) => openBooking(specId, day)}
        />

        <PatientPortalSection />

        <GallerySection />

        <FoundersSection
          onBookSpecialty={(specId, docId) =>
            openBooking(specId, undefined, docId)
          }
        />

        <TeamSection
          onBookSpecialty={(specId, docId) =>
            openBooking(specId, undefined, docId)
          }
        />

        <TestimonialsSection />

        <FaqSection onOpenAiConcierge={() => openAiConcierge("chat")} />
      </main>

      <ContactFooter onOpenBooking={() => openBooking()} />

      <FloatingConcierge
        onOpenBooking={() => openBooking()}
        onOpenAi={openAiConcierge}
        hidden={aiOpen || bookingOpen || portalModalOpen || searchOpen}
      />

      <AiConciergeWidget
        open={aiOpen}
        initialTab={aiInitialTab}
        onClose={() => setAiOpen(false)}
        onExpand={(targetTab) => {
          setAiInitialTab(targetTab);
          setAiOpen(true);
        }}
        onBookWithDoctor={(specId, day, docId, note) =>
          openBooking(specId, day, docId, note)
        }
        onLiveBookingPatch={applyLiveBookingPatch}
        onOpenPortal={(autoDemo) => openPortalModal(Boolean(autoDemo))}
        onCloseActiveModals={closeActiveModals}
        onNavigateSection={(sectionId) => {
          setAiOpen(false);
          setBookingOpen(false);
          setPortalModalOpen(false);
          window.setTimeout(() => {
            const el = document.getElementById(sectionId);
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }, 180);
        }}
      />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialSpecialtyId={bookingSpecialty}
        initialDay={bookingDay}
        initialDoctorId={bookingDoctorId}
        initialNote={bookingNote}
        livePatch={liveBookingPatch}
      />

      <PatientPortalModal
        open={portalModalOpen}
        onClose={() => {
          setPortalModalOpen(false);
          setPortalAutoDemo(false);
        }}
        autoDemoUnlock={portalAutoDemo}
      />

      <SpotlightSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onBookWithDoctor={(specId, docId, note) =>
          openBooking(specId, undefined, docId, note)
        }
        onOpenAi={openAiConcierge}
      />
    </div>
  );
}
