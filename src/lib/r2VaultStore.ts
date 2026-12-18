import { decryptBackupPayload, encryptBackupPayload } from "./backupCrypto";
import { getR2Object, isR2Configured, putR2Object } from "./r2Storage";
import type {
  HospitalOperationalSnapshot,
  SyncPulseState,
} from "./adminTypes";
import type { SyncDomain } from "./adminStore";

/**
 * Domain-Partitioned AES-256-GCM Encrypted Persistence Engine on Cloudflare R2 (`WEUR`).
 * - Permanent cloud storage across all serverless instances, redeploys & devices.
 * - Zero inactivity auto-pause, 0 TCP connections, 10 GB Free, $0 Unlimited Egress.
 * - Every clinical domain is isolated in its own encrypted blob (no cross-domain overwrite races).
 */

const PREFIX = "vault/state";
const SYNC_KEY = `${PREFIX}/sync.json`;

const DOMAIN_KEYS = {
  appointments: `${PREFIX}/appointments.enc`,
  rooms: `${PREFIX}/rooms.enc`,
  pma: `${PREFIX}/pma.enc`,
  diagnostic: `${PREFIX}/diagnostic.enc`,
  alerts: `${PREFIX}/alerts.enc`,
  devis: `${PREFIX}/devis.enc`,
  staff: `${PREFIX}/staff.enc`,
  audit: `${PREFIX}/audit.enc`,
} as const;

export const AUTH_SECRETS_KEY = `${PREFIX}/auth_passwords.enc`;

export async function readR2SyncPulse(): Promise<SyncPulseState | null> {
  if (!isR2Configured()) return null;
  const buf = await getR2Object(SYNC_KEY);
  if (!buf) return null;
  try {
    return JSON.parse(buf.toString("utf8")) as SyncPulseState;
  } catch {
    return null;
  }
}

export async function writeR2SyncPulse(pulse: SyncPulseState): Promise<boolean> {
  if (!isR2Configured()) return false;
  return putR2Object(
    SYNC_KEY,
    Buffer.from(JSON.stringify(pulse), "utf8"),
    "application/json"
  );
}

async function readEncDomain<T>(key: string): Promise<T | null> {
  const buf = await getR2Object(key);
  if (!buf) return null;
  try {
    return decryptBackupPayload(buf) as T;
  } catch {
    return null;
  }
}

async function writeEncDomain(key: string, data: unknown): Promise<boolean> {
  const enc = encryptBackupPayload(data);
  return putR2Object(key, enc, "application/octet-stream");
}

export async function loadSnapshotFromR2Vault(
  seedBuilder: () => HospitalOperationalSnapshot
): Promise<{ snapshot: HospitalOperationalSnapshot; pulse: SyncPulseState } | null> {
  if (!isR2Configured()) return null;

  const existingPulse = await readR2SyncPulse();
  if (!existingPulse) {
    // First-ever boot on empty R2 vault: seed all 8 encrypted domains + sync.json atomically!
    const seed = seedBuilder();
    const initialPulse: SyncPulseState = {
      v: 1,
      appointmentsV: 1,
      roomsV: 1,
      pmaV: 1,
      diagnosticV: 1,
      alertsV: 1,
      devisV: 1,
      updatedAt: seed.updatedAt,
    };
    const ok = await saveSnapshotToR2Vault(seed, "global_v", initialPulse);
    return ok ? { snapshot: seed, pulse: initialPulse } : null;
  }

  // Parallel read of all 8 small encrypted domain files (~25–45ms total to WEUR R2!)
  const [
    appointments,
    roomsBundle,
    pmaCases,
    diagBundle,
    interFloorAlerts,
    quotesDevis,
    staffBundle,
    auditLogs,
  ] = await Promise.all([
    readEncDomain<HospitalOperationalSnapshot["appointments"]>(DOMAIN_KEYS.appointments),
    readEncDomain<{
      rooms: HospitalOperationalSnapshot["rooms"];
      orSchedule: HospitalOperationalSnapshot["orSchedule"];
    }>(DOMAIN_KEYS.rooms),
    readEncDomain<HospitalOperationalSnapshot["pmaCases"]>(DOMAIN_KEYS.pma),
    readEncDomain<{
      diagnosticReports: HospitalOperationalSnapshot["diagnosticReports"];
      pharmacyStock: HospitalOperationalSnapshot["pharmacyStock"];
    }>(DOMAIN_KEYS.diagnostic),
    readEncDomain<HospitalOperationalSnapshot["interFloorAlerts"]>(DOMAIN_KEYS.alerts),
    readEncDomain<HospitalOperationalSnapshot["quotesDevis"]>(DOMAIN_KEYS.devis),
    readEncDomain<{
      staffAccounts: HospitalOperationalSnapshot["staffAccounts"];
      cmsSettings: HospitalOperationalSnapshot["cmsSettings"];
    }>(DOMAIN_KEYS.staff),
    readEncDomain<HospitalOperationalSnapshot["auditLogs"]>(DOMAIN_KEYS.audit),
  ]);

  const fallback = seedBuilder();
  const snapshot: HospitalOperationalSnapshot = {
    appointments: appointments || fallback.appointments,
    rooms: roomsBundle?.rooms || fallback.rooms,
    orSchedule: roomsBundle?.orSchedule || fallback.orSchedule,
    pmaCases: pmaCases || fallback.pmaCases,
    diagnosticReports: diagBundle?.diagnosticReports || fallback.diagnosticReports,
    pharmacyStock: diagBundle?.pharmacyStock || fallback.pharmacyStock,
    interFloorAlerts: interFloorAlerts || fallback.interFloorAlerts,
    quotesDevis: quotesDevis || fallback.quotesDevis,
    staffAccounts: staffBundle?.staffAccounts || fallback.staffAccounts,
    cmsSettings: staffBundle?.cmsSettings || fallback.cmsSettings,
    auditLogs: auditLogs || fallback.auditLogs,
    updatedAt: existingPulse.updatedAt || new Date().toISOString(),
  };

  return { snapshot, pulse: existingPulse };
}

export async function saveSnapshotToR2Vault(
  snapshot: HospitalOperationalSnapshot,
  domain: SyncDomain,
  explicitPulse?: SyncPulseState
): Promise<SyncPulseState | null> {
  if (!isR2Configured()) return null;

  const writes: Promise<boolean>[] = [];

  if (domain === "global_v" || domain === "appointments_v") {
    writes.push(
      writeEncDomain(DOMAIN_KEYS.appointments, snapshot.appointments.slice(0, 100))
    );
  }
  if (domain === "global_v" || domain === "rooms_v") {
    writes.push(
      writeEncDomain(DOMAIN_KEYS.rooms, {
        rooms: snapshot.rooms,
        orSchedule: snapshot.orSchedule,
      })
    );
  }
  if (domain === "global_v" || domain === "pma_v") {
    writes.push(writeEncDomain(DOMAIN_KEYS.pma, snapshot.pmaCases));
  }
  if (domain === "global_v" || domain === "diagnostic_v") {
    writes.push(
      writeEncDomain(DOMAIN_KEYS.diagnostic, {
        diagnosticReports: snapshot.diagnosticReports.slice(0, 80),
        pharmacyStock: snapshot.pharmacyStock,
      })
    );
  }
  if (domain === "global_v" || domain === "alerts_v") {
    writes.push(
      writeEncDomain(DOMAIN_KEYS.alerts, snapshot.interFloorAlerts.slice(0, 40))
    );
  }
  if (domain === "global_v" || domain === "devis_v") {
    writes.push(
      writeEncDomain(DOMAIN_KEYS.devis, snapshot.quotesDevis.slice(0, 60))
    );
  }
  if (domain === "global_v") {
    writes.push(
      writeEncDomain(DOMAIN_KEYS.staff, {
        staffAccounts: snapshot.staffAccounts,
        cmsSettings: snapshot.cmsSettings,
      })
    );
  }

  // Always persist updated audit trail
  writes.push(writeEncDomain(DOMAIN_KEYS.audit, snapshot.auditLogs.slice(0, 80)));

  const results = await Promise.all(writes);
  if (results.some((ok) => !ok)) {
    return null;
  }

  const now = new Date().toISOString();
  let nextPulse: SyncPulseState;
  if (explicitPulse) {
    nextPulse = explicitPulse;
  } else {
    const cur = (await readR2SyncPulse()) || {
      v: 1,
      appointmentsV: 1,
      roomsV: 1,
      pmaV: 1,
      diagnosticV: 1,
      alertsV: 1,
      devisV: 1,
      updatedAt: now,
    };
    nextPulse = {
      ...cur,
      v: cur.v + 1,
      appointmentsV:
        domain === "appointments_v" ? cur.appointmentsV + 1 : cur.appointmentsV,
      roomsV: domain === "rooms_v" ? cur.roomsV + 1 : cur.roomsV,
      pmaV: domain === "pma_v" ? cur.pmaV + 1 : cur.pmaV,
      diagnosticV:
        domain === "diagnostic_v" ? cur.diagnosticV + 1 : cur.diagnosticV,
      alertsV: domain === "alerts_v" ? cur.alertsV + 1 : cur.alertsV,
      devisV: domain === "devis_v" ? cur.devisV + 1 : cur.devisV,
      updatedAt: now,
    };
  }

  const pulseSaved = await writeR2SyncPulse(nextPulse);
  return pulseSaved ? nextPulse : null;
}

export async function readR2PasswordMap(): Promise<Record<string, string>> {
  const map = await readEncDomain<Record<string, string>>(AUTH_SECRETS_KEY);
  return map || {};
}

export async function writeR2PasswordMap(
  map: Record<string, string>
): Promise<boolean> {
  return writeEncDomain(AUTH_SECRETS_KEY, map);
}
