import type { Metadata } from "next";
import { Suspense } from "react";
import { SuiviClient } from "./SuiviClient";

export const metadata: Metadata = {
  title: "Suivi de Rendez-vous en Direct | LBF Private Hospital Tipaza",
  description:
    "Suivez en temps réel la confirmation de votre rendez-vous médical à LBF Private Hospital Tipaza avec votre référence RDV-LBF et ajoutez-le à votre calendrier.",
  alternates: {
    canonical: "/suivi",
  },
};

export default function SuiviPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-ivory text-anthracite flex items-center justify-center text-sm">
          Chargement du suivi LBF...
        </div>
      }
    >
      <SuiviClient />
    </Suspense>
  );
}
