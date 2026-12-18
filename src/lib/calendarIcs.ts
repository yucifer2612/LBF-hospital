/**
 * Generates and downloads an RFC 5545 (.ics) calendar invite compatible with
 * Apple Calendar (iOS/macOS), Google Calendar, and Outlook.
 */

export interface CalendarAppointmentInput {
  reference: string;
  specialty: string;
  doctorName?: string | null;
  preferredDay: string;
  timeSlot?: "morning" | "afternoon";
  specificTime?: string | null;
  lang?: "fr" | "ar";
}

const DAY_INDEX_MAP: Record<string, number> = {
  dimanche: 0,
  sunday: 0,
  "الأحد": 0,
  lundi: 1,
  monday: 1,
  "الإثنين": 1,
  "الاثنين": 1,
  mardi: 2,
  tuesday: 2,
  "الثلاثاء": 2,
  mercredi: 3,
  wednesday: 3,
  "الأربعاء": 3,
  jeudi: 4,
  thursday: 4,
  "الخميس": 4,
  vendredi: 5,
  friday: 5,
  "الجمعة": 5,
  samedi: 6,
  saturday: 6,
  "السبت": 6,
};

function parseAppointmentStartDate(
  preferredDay: string,
  timeSlot?: "morning" | "afternoon",
  specificTime?: string | null
): Date {
  const now = new Date();
  let target = new Date(now);
  target.setSeconds(0, 0);

  // Check if ISO date YYYY-MM-DD is present
  const isoMatch = preferredDay.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    target = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
  } else {
    // Try weekday name match -> next occurrence
    const lower = preferredDay.toLowerCase();
    let matchedDow: number | undefined;
    for (const [k, v] of Object.entries(DAY_INDEX_MAP)) {
      if (lower.includes(k)) {
        matchedDow = v;
        break;
      }
    }
    if (matchedDow !== undefined) {
      const diff = (matchedDow - now.getDay() + 7) % 7 || 7;
      target.setDate(now.getDate() + diff);
    } else {
      target.setDate(now.getDate() + 1);
    }
  }

  // Parse specific time like "09:30" or "14h30"
  let hours = timeSlot === "afternoon" ? 14 : 9;
  let minutes = 0;
  if (specificTime) {
    const tMatch = specificTime.match(/(\d{1,2})\s*[:hH]\s*(\d{2})?/);
    if (tMatch) {
      hours = Math.min(23, Math.max(0, Number(tMatch[1])));
      minutes = Math.min(59, Math.max(0, Number(tMatch[2] || 0)));
    }
  }

  target.setHours(hours, minutes, 0, 0);
  return target;
}

function formatIcsLocalDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `T${pad(d.getHours())}${pad(d.getMinutes())}00`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function downloadAppointmentIcs(input: CalendarAppointmentInput): void {
  const start = parseAppointmentStartDate(
    input.preferredDay,
    input.timeSlot,
    input.specificTime
  );
  const end = new Date(start.getTime() + 45 * 60 * 1000);
  const dtStamp = formatIcsLocalDate(new Date());
  const isAr = input.lang === "ar";

  const summary = isAr
    ? `موعد LBF — ${input.specialty}`
    : `RDV LBF Private Hospital — ${input.specialty}`;

  const descLines = [
    isAr ? `المرجع: ${input.reference}` : `Référence : ${input.reference}`,
    isAr ? `القسم: ${input.specialty}` : `Service : ${input.specialty}`,
    input.doctorName
      ? isAr
        ? `الطبيب: ${input.doctorName}`
        : `Praticien : ${input.doctorName}`
      : "",
    isAr
      ? "الاستقبال 24/24: 0550 87 42 42 / 020 87 42 42"
      : "Accueil 24/24 : 0550 87 42 42 / 020 87 42 42",
    isAr
      ? "العنوان: الجزيرة 264، القطعة 10، تيبازة 42000"
      : "Adresse : Ilot n° 264, Lot n° 10, Tipaza 42000, Algérie",
  ].filter(Boolean);

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LBF Private Hospital Tipaza//Appointments//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${input.reference}@lebeaufraisier.dz`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${formatIcsLocalDate(start)}`,
    `DTEND:${formatIcsLocalDate(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descLines.join("\n"))}`,
    "LOCATION:LBF Private Hospital\\, Ilot n° 264\\, Lot n° 10\\, Tipaza 42000\\, Algérie",
    "BEGIN:VALARM",
    "TRIGGER:-PT60M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(summary)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${input.reference}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
