import crypto from "crypto";
import { cookies } from "next/headers";
import {
  INITIAL_STAFF_ACCOUNTS,
  type AdminRole,
  type StaffAccount,
} from "./adminTypes";
import { ensureRelationalSchema, tursoBatch, tursoQuery } from "./tursoDb";
import { isR2Configured } from "./r2Storage";
import { readR2PasswordMap, writeR2PasswordMap } from "./r2VaultStore";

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

export function hashPasswordScrypt(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordScrypt(
  plainPassword: string,
  storedHash: string
): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  try {
    const [, salt, hashHex] = parts;
    const expected = Buffer.from(hashHex, "hex");
    const derived = crypto.scryptSync(plainPassword, salt, 64);
    return (
      expected.length === derived.length &&
      crypto.timingSafeEqual(expected, derived)
    );
  } catch {
    return false;
  }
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

// Per-staff password hashes kept in memory when Turso is not yet linked
const memStaffPasswords = new Map<string, string>();

export function getDefaultAccessPassword(): string {
  return process.env.ADMIN_ACCESS_PASSWORD?.trim() || "LBF2026!";
}

export async function authenticateStaffCredentialsAsync(
  email: string,
  password: string
): Promise<{
  staff: StaffAccount | null;
  lockedUntil?: string;
}> {
  const normalized = email.toLowerCase().trim();
  const pwd = password.trim();
  if (!normalized || !pwd) return { staff: null };

  const hasSql = await ensureRelationalSchema();
  if (hasSql) {
    const q = await tursoQuery(
      `SELECT id, email, password_hash, name_fr, name_ar, title_fr, title_ar, role,
              specialty_id, doctor_profile_id, floor_fr, floor_ar, avatar, active,
              failed_attempts, locked_until, last_login
       FROM staff_users WHERE lower(email) = ? LIMIT 1`,
      [normalized]
    );
    const row = q?.rows?.[0];
    if (row) {
      if (Number(row.active) !== 1) return { staff: null };
      if (row.locked_until) {
        const lockMs = new Date(String(row.locked_until)).getTime();
        if (lockMs > Date.now()) {
          return { staff: null, lockedUntil: String(row.locked_until) };
        }
      }
      const valid = verifyPasswordScrypt(pwd, String(row.password_hash || ""));
      if (!valid) {
        const nextFails = Number(row.failed_attempts || 0) + 1;
        const lockedUntil =
          nextFails >= 5
            ? new Date(Date.now() + 15 * 60 * 1000).toISOString()
            : null;
        await tursoBatch([
          {
            sql: "UPDATE staff_users SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?",
            args: [nextFails, lockedUntil, new Date().toISOString(), String(row.id)],
          },
        ]);
        return { staff: null, lockedUntil: lockedUntil || undefined };
      }

      const nowStr = new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      await tursoBatch([
        {
          sql: "UPDATE staff_users SET failed_attempts = 0, locked_until = NULL, last_login = ?, updated_at = ? WHERE id = ?",
          args: [`Aujourd'hui • ${nowStr}`, new Date().toISOString(), String(row.id)],
        },
      ]);

      return {
        staff: {
          id: String(row.id),
          email: String(row.email),
          nameFr: String(row.name_fr),
          nameAr: String(row.name_ar),
          titleFr: String(row.title_fr),
          titleAr: String(row.title_ar),
          role: String(row.role) as AdminRole,
          specialtyId: row.specialty_id
            ? (String(row.specialty_id) as StaffAccount["specialtyId"])
            : undefined,
          doctorProfileId: row.doctor_profile_id
            ? String(row.doctor_profile_id)
            : undefined,
          floorFr: String(row.floor_fr),
          floorAr: String(row.floor_ar),
          avatar: String(row.avatar),
          active: Number(row.active) === 1,
          lastLogin: `Aujourd'hui • ${nowStr}`,
        },
      };
    }
  }

  // Fallback to seeded / Cloudflare R2 Vault accounts (with scrypt verification!)
  const staff = INITIAL_STAFF_ACCOUNTS.find(
    (s) => s.email.toLowerCase() === normalized && s.active
  );
  if (!staff) return { staff: null };

  let customHash = memStaffPasswords.get(staff.id);
  if (!customHash && isR2Configured()) {
    const r2Map = await readR2PasswordMap();
    if (r2Map[staff.id]) {
      customHash = r2Map[staff.id];
      memStaffPasswords.set(staff.id, customHash);
    }
  }
  const ok = customHash
    ? verifyPasswordScrypt(pwd, customHash)
    : pwd === getDefaultAccessPassword();

  return { staff: ok ? staff : null };
}

export async function updateStaffPassword(
  staffId: string,
  newPlainPassword: string
): Promise<boolean> {
  if (newPlainPassword.trim().length < 8) return false;
  const hash = hashPasswordScrypt(newPlainPassword.trim());
  memStaffPasswords.set(staffId, hash);
  if (await ensureRelationalSchema()) {
    await tursoBatch([
      {
        sql: "UPDATE staff_users SET password_hash = ?, failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?",
        args: [hash, new Date().toISOString(), staffId],
      },
    ]);
  } else if (isR2Configured()) {
    const r2Map = await readR2PasswordMap();
    r2Map[staffId] = hash;
    await writeR2PasswordMap(r2Map);
  }
  return true;
}

export function findStaffByRoleForPreview(role: AdminRole): StaffAccount | null {
  if (process.env.ADMIN_DISABLE_DEMO_LOGIN === "true") {
    return null;
  }
  return INITIAL_STAFF_ACCOUNTS.find((s) => s.role === role && s.active) || null;
}
