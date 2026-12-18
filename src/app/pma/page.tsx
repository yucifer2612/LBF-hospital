import type { Metadata } from "next";
import { PmaPageClient } from "./PmaPageClient";

export const metadata: Metadata = {
  title:
    "Centre PMA Tipaza — FIV, ICSI, Fertilité & Maternité | LBF Private Hospital",
  description:
    "Centre dédié de Procréation Médicalement Assistée (PMA) à Tipaza, Algérie (Étage 2 confidentiel) : FIV, ICSI, laboratoire d'embryologie Olympus IX73 / RI Integra 3, vitrification, suivi grossesse et maternité sans douleur.",
  keywords: [
    "Centre PMA Tipaza",
    "FIV Algérie",
    "ICSI Tipaza",
    "Clinique Fertilité Tipaza",
    "Laboratoire Embryologie Algérie",
    "Dr Djaffar Lemdani",
    "Dr Awatef Chebila",
    "مركز المساعدة الطبية على الإنجاب تيبازة",
  ],
  alternates: {
    canonical: "/pma",
  },
};

export default function PmaDedicatedPage() {
  return <PmaPageClient />;
}
