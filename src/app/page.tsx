"use client";

import React, { useState, useCallback, useEffect } from "react";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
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

export default function HomePage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInitialTab, setAiInitialTab] = useState<"chat" | "voice">("chat");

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
      setBookingSpecialty(specialtyId);
      setBookingDay(day);
      setBookingDoctorId(doctorId);
      setBookingNote(note);
      setBookingOpen(true);
    },
    []
  );

  const openPortalModal = useCallback(() => {
    setPortalModalOpen(true);
  }, []);

  const openAiConcierge = useCallback((tab: "chat" | "voice" = "chat") => {
    setAiInitialTab(tab);
    setAiOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-anthracite">
      <ScrollProgressBar />

      <Header
        onOpenBooking={() => openBooking()}
        onOpenPortal={openPortalModal}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          onOpenBooking={() => openBooking()}
          onOpenPortal={openPortalModal}
          onOpenAi={openAiConcierge}
        />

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
      />

      <AiConciergeWidget
        open={aiOpen}
        initialTab={aiInitialTab}
        onClose={() => setAiOpen(false)}
        onBookWithDoctor={(specId, day, docId, note) =>
          openBooking(specId, day, docId, note)
        }
        onOpenPortal={openPortalModal}
        onNavigateSection={(sectionId) => {
          setAiOpen(false);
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
      />

      <PatientPortalModal
        open={portalModalOpen}
        onClose={() => setPortalModalOpen(false)}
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
