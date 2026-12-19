import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Inter,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { SiteCmsProvider } from "@/context/SiteCmsContext";
import { MEDICAL_FAQS } from "@/data/conciergeData";
import { getSiteUrl } from "@/lib/siteUrl";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "LBF Private Hospital — Le Beau Fraisier | Clinique Médico-Chirurgicale à Tipaza",
  description:
    "LBF Private Hospital (Le Beau Fraisier — المؤسسة الاستشفائية الخاصة), Ilot 264 Lot 10, Tipaza 42000, Algérie. Urgences 24/24h 7/7j, Centre PMA, Maternité sans douleur, Chirurgie, Endoscopie Fujifilm, Scanner Siemens & Laboratoire intégré.",
  keywords: [
    "LBF Private Hospital",
    "Le Beau Fraisier",
    "Clinique Tipaza",
    "Centre PMA Tipaza",
    "Urgences 24/7 Tipaza",
    "Scanner Siemens Tipaza",
    "Endoscopie CPRE Tipaza",
    "Hôpital Privé Algérie",
    "المؤسسة الاستشفائية الخاصة تيبازة",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "LBF Private Hospital — Le Beau Fraisier | Tipaza, Algérie",
    description:
      "Excellence médicale à Tipaza : Urgences 24/7, Centre PMA, Maternité, Chirurgie ALVO, Endoscopie Fujifilm, Scanner Siemens & Laboratoire.",
    type: "website",
    url: SITE_URL,
    siteName: "LBF Private Hospital",
    locale: "fr_DZ",
    alternateLocale: ["ar_DZ"],
    images: [
      {
        url: "/images/og-lbf.jpg",
        width: 1200,
        height: 630,
        alt: "LBF Private Hospital — Le Beau Fraisier, Tipaza, Algérie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LBF Private Hospital — Le Beau Fraisier | Tipaza",
    description:
      "Urgences 24/7, Centre PMA, Maternité, Chirurgie ALVO, Endoscopie Fujifilm, Scanner Siemens & Laboratoire à Tipaza.",
    images: ["/images/og-lbf.jpg"],
  },
  appleWebApp: {
    capable: true,
    title: "LBF Hospital",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#1B1F26",
  width: "device-width",
  initialScale: 1,
};

const hospitalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Hospital",
      name: "LBF Private Hospital — Le Beau Fraisier",
      alternateName: "المؤسسة الاستشفائية الخاصة LBF",
      telephone: ["+213550874242", "+21320874242"],
      email: "contact@lebeaufraisier.dz",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Ilot n° 264, Lot n° 10",
        addressLocality: "Tipaza",
        postalCode: "42000",
        addressCountry: "DZ",
      },
      hasMap: "https://maps.app.goo.gl/3BV1e4T5LHGiBTEu8?g_st=ac",
      sameAs: ["https://www.instagram.com/lbf_privatehospital"],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "00:00",
          closes: "23:59",
        },
      ],
      medicalSpecialty: [
        "Gynecologic",
        "Obstetric",
        "Pediatric",
        "Surgical",
        "Anesthesia",
        "Gastroenterologic",
        "Hematologic",
        "Radiography",
        "Emergency",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: MEDICAL_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question.fr,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer.fr,
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      dir="ltr"
      className={`${cormorant.variable} ${jakarta.variable} ${inter.variable} ${ibmArabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var h=document.documentElement;if(localStorage.getItem("lbf-hospital-lang")==="ar"){h.lang="ar";h.dir="rtl";}if(sessionStorage.getItem("lbf_luxury_intro_seen_v1")==="1"){h.dataset.lbfIntroSeen="1";}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-ivory text-anthracite antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-anthracite focus:text-ivory focus:text-xs focus:font-medium focus:shadow-lg"
        >
          Aller au contenu principal / الانتقال إلى المحتوى الرئيسي
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(hospitalJsonLd) }}
        />
        <LanguageProvider>
          <SiteCmsProvider>{children}</SiteCmsProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
