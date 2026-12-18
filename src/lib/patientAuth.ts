import crypto from "crypto";
import { cookies } from "next/headers";
import { ensureRelationalSchema, tursoBatch, tursoQuery } from "./tursoDb";

export const PATIENT_SESSION_COOKIE = "lbf_patient_session";
const PATIENT_TTL_SECONDS = 30 * 60; // Strict 30-minute isolated patient session

export interface PatientSessionPayload {
  reportId: string;
  accessCode: string;
  patientName: string;
  birthDate: string;
  exp: number;
}

function getPatientSigningSecret(): string {
  const base =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.DEEPSEEK_API_KEY?.trim() ||
    "lbf-private-hospital-tipaza-internal-command-2026";
  return crypto.createHash("sha256").update(`patient-portal:${base}`).digest("hex");
}

function b64u(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function unb64u(input: string): string {
  const padded = input + "=".repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString(
    "utf8"
  );
}

export function signPatientSession(input: {
  reportId: string;
  accessCode: string;
  patientName: string;
  birthDate: string;
}): string {
  const payload: PatientSessionPayload = {
    ...input,
    exp: Math.floor(Date.now() / 1000) + PATIENT_TTL_SECONDS,
  };
  const encoded = b64u(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", getPatientSigningSecret())
    .update(encoded)
    .digest();
  return `${encoded}.${b64u(sig)}`;
}

export function verifyPatientSessionToken(
  token: string | undefined | null
): PatientSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  try {
    const expected = b64u(
      crypto
        .createHmac("sha256", getPatientSigningSecret())
        .update(encoded)
        .digest()
    );
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(unb64u(encoded)) as PatientSessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerPatientSession(): Promise<PatientSessionPayload | null> {
  const store = await cookies();
  return verifyPatientSessionToken(store.get(PATIENT_SESSION_COOKIE)?.value);
}

// Memory + Turso rate-limit guardrail (prevents brute-force guessing on auth & patient portal)
const memRateLimits = new Map<string, { attempts: number; resetAt: number }>();

export async function checkRateLimit(
  key: string,
  maxAttempts = 5
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const now = Date.now();
  const hasSql = await ensureRelationalSchema();
  if (hasSql) {
    const res = await tursoQuery(
      "SELECT attempts, reset_at FROM rate_limits WHERE rl_key = ? LIMIT 1",
      [key]
    );
    const row = res?.rows?.[0];
    if (row) {
      const resetMs = new Date(String(row.reset_at || 0)).getTime();
      const attempts = Number(row.attempts || 0);
      if (resetMs > now && attempts >= maxAttempts) {
        return {
          allowed: false,
          retryAfterSec: Math.max(1, Math.ceil((resetMs - now) / 1000)),
        };
      }
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  const entry = memRateLimits.get(key);
  if (entry && entry.resetAt > now && entry.attempts >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export async function recordRateLimitFailure(
  key: string,
  windowMinutes = 15
): Promise<void> {
  const now = Date.now();
  const resetIso = new Date(now + windowMinutes * 60 * 1000).toISOString();
  const hasSql = await ensureRelationalSchema();

  if (hasSql) {
    const cur = await tursoQuery(
      "SELECT attempts, reset_at FROM rate_limits WHERE rl_key = ? LIMIT 1",
      [key]
    );
    const row = cur?.rows?.[0];
    const expired = !row || new Date(String(row.reset_at || 0)).getTime() <= now;
    const nextAttempts = expired ? 1 : Number(row.attempts || 0) + 1;
    const nextReset = expired ? resetIso : String(row.reset_at);
    await tursoBatch([
      {
        sql: `INSERT INTO rate_limits (rl_key, attempts, reset_at) VALUES (?, ?, ?)
              ON CONFLICT(rl_key) DO UPDATE SET attempts = excluded.attempts, reset_at = excluded.reset_at`,
        args: [key, nextAttempts, nextReset],
      },
    ]);
    return;
  }

  const entry = memRateLimits.get(key);
  if (!entry || entry.resetAt <= now) {
    memRateLimits.set(key, { attempts: 1, resetAt: now + windowMinutes * 60 * 1000 });
  } else {
    entry.attempts += 1;
  }
}

export async function clearRateLimit(key: string): Promise<void> {
  memRateLimits.delete(key);
  if (await ensureRelationalSchema()) {
    await tursoBatch([{ sql: "DELETE FROM rate_limits WHERE rl_key = ?", args: [key] }]);
  }
}

export function extractClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim().slice(0, 64);
  return request.headers.get("x-real-ip")?.trim().slice(0, 64) || "unknown";
}
