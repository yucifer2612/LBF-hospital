# LBF Private Hospital — Le Beau Fraisier (Tipaza, Algeria)

Bilingual (French LTR / Arabic RTL) Swiss Quiet Luxury medical & surgical clinic web application built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Framer Motion**.

## Key Features
- Seamless **FR / العربية (RTL)** bilingual experience with zero-flash direction hydration.
- Full-bleed cinema hero with web-optimized faststart background film (`0.67 MB`).
- **Patient Hub** (Care Orientation, Signature Check-Up Packages, Pre-Visit Checklists, Hors-Wilaya & Diaspora coordination).
- **Medical Poles & Interactive Specialty Drawer** with direct practitioner booking.
- **Centre PMA Spotlight**, **Interactive Weekly Schedule** (live Tipaza clock + frosted dropdown), and **Interactive 7-Floor Blueprint & Gallery**.
- **Smart Appointment Studio** with custom Algerian-week calendar, specialty-aware availability, `.ics` calendar export, and WhatsApp/Phone confirmation.
- **Espace Patient (Lab & Radiology Portal Demo)** with printable PDF preview (`LBF-2026-842`).
- **Spotlight Quick Search (`⌘K` / `Ctrl+K`)** across all specialties, doctors, packages, and floors.
- **AI Concierge**: DeepSeek Chat API + Gemini 4 Live real-time AudioWorklet voice orb (with automatic zero-key fallbacks).

## Deploying on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import `yucifer2612/LBF-hospital`.
2. Leave Framework Preset as **Next.js** and Build Command as `next build`.
3. *(Optional)* Add environment variables in **Project Settings → Environment Variables**:
   - `DEEPSEEK_API_KEY` — enables live DeepSeek AI chat responses.
   - `GEMINI_API_KEY` — enables real-time Gemini 4 Live voice sessions.
   - `NEXT_PUBLIC_SITE_URL` — only needed if connecting a custom domain (otherwise Vercel's live URL is auto-detected for OpenGraph & sitemap).
4. Click **Deploy**.

## Local Development
```bash
npm install
npm run dev
```
