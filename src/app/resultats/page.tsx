import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultatsClient } from "./ResultatsClient";

export const metadata: Metadata = {
  title:
    "Résultats Laboratoire & Scanner Siemens | LBF Private Hospital Tipaza",
  description:
    "Consultez et téléchargez en toute confidentialité vos résultats d'analyses médicales et comptes-rendus Scanner Siemens à LBF Private Hospital Tipaza grâce à votre ticket QR ou code dossier.",
  alternates: {
    canonical: "/resultats",
  },
};

export default function ResultatsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-anthracite text-ivory flex items-center justify-center text-sm">
          Chargement de l&apos;Espace Résultats LBF...
        </div>
      }
    >
      <ResultatsClient />
    </Suspense>
  );
}
