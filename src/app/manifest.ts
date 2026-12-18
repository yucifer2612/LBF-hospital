import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LBF Private Hospital — Le Beau Fraisier",
    short_name: "LBF Hospital",
    description:
      "Clinique médico-chirurgicale privée à Tipaza, Algérie — Urgences 24/24, Centre PMA, Maternité, Scanner Siemens & Laboratoire.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F7F4",
    theme_color: "#1B1F26",
    orientation: "portrait-primary",
    lang: "fr",
    categories: ["medical", "health"],
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcuts: [
      {
        name: "Résultats Labo & Scanner",
        short_name: "Résultats",
        url: "/resultats",
      },
      {
        name: "Suivi Rendez-vous",
        short_name: "Suivi RDV",
        url: "/suivi",
      },
      {
        name: "Centre PMA Tipaza",
        short_name: "Centre PMA",
        url: "/pma",
      },
      {
        name: "LBF Command Center",
        short_name: "Admin LBF",
        url: "/admin",
      },
    ],
  };
}
