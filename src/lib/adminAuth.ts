import crypto from "crypto";
import { cookies } from "next/headers";
import {
  INITIAL_STAFF_ACCOUNTS,
  type AdminRole,
  type StaffAccount,
} from "./adminTypes";

export const ADMIN_SESSION_COOKIE = "lbf_admin_session";
const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

export interface AdminSessionPayload {
  staffId: string;
  email: string;
  role: AdminRole;
  nameFr: string;
  nameAr: string;
  specialtyId?: string;
  doctorProfileId?: string;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.DEEPSEEK_API_KEY?.trim() ||
    "lbf-private-hospital-tipaza-internal-command-2026"
  );
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const padded = input + "=".repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString(
    "utf8"
  );
}

export function signAdminSession(staff: StaffAccount): string {
  const payload: AdminSessionPayload = {
    staffId: staff.id,
    email: staff.email,
    role: staff.role,
    nameFr: staff.nameFr,
    nameAr: staff.nameAr,
    specialtyId: staff.specialtyId,
    doctorProfileId: staff.doctorProfileId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest();
  return `${encodedPayload}.${base64UrlEncode(sig)}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null
): AdminSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encodedPayload, encodedSig] = token.split(".");
  if (!encodedPayload || !encodedSig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(encodedPayload)
      .digest();
    const expectedEncoded = base64UrlEncode(expectedSig);

    const a = Buffer.from(encodedSig);
    const b = Buffer.from(expectedEncoded);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(
      base64UrlDecode(encodedPayload)
    ) as AdminSessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

export function authenticateStaffCredentials(
  email: string,
  password: string
): StaffAccount | null {
  const normalized = email.toLowerCase().trim();
  const staff = INITIAL_STAFF_ACCOUNTS.find(
    (s) => s.email.toLowerCase() === normalized && s.active
  );
  if (!staff) return null;

  const expectedPass =
    process.env.ADMIN_ACCESS_PASSWORD?.trim() || "LBF2026!";

  if (password.trim() !== expectedPass) {
    return null;
  }
  return staff;
}

export function findStaffByRoleForPreview(role: AdminRole): StaffAccount | null {
  if (process.env.ADMIN_DISABLE_DEMO_LOGIN === "true") {
    return null;
  }
  return INITIAL_STAFF_ACCOUNTS.find((s) => s.role === role && s.active) || null;
}
