/**
 * Zero-dependency Turso Cloud (libSQL) Hrana v2 HTTP client.
 * - Stateless HTTP requests: ZERO idle TCP sockets, never exhausts connection pools on Vercel Serverless.
 * - No inactivity auto-pause on Turso Starter Free Tier (5 GB, 500M reads/mo, 10M writes/mo).
 */

export type SqlArg =
  | { type: "null" }
  | { type: "text"; value: string }
  | { type: "integer"; value: string }
  | { type: "float"; value: number };

export interface TursoQueryResult {
  cols: string[];
  rows: Record<string, string | number | null>[];
}

export function getTursoConfig(): { url: string; token: string } | null {
  const rawUrl =
    process.env.TURSO_DATABASE_URL?.trim() ||
    process.env.LIBSQL_URL?.trim();
  const token =
    process.env.TURSO_AUTH_TOKEN?.trim() ||
    process.env.LIBSQL_AUTH_TOKEN?.trim();
  if (!rawUrl || !token) return null;
  const httpUrl = rawUrl
    .replace(/^libsql:\/\//i, "https://")
    .replace(/\/$/, "");
  return { url: `${httpUrl}/v2/pipeline`, token };
}

export function isTursoConfigured(): boolean {
  return Boolean(getTursoConfig());
}

export function toSqlArg(val: string | number | boolean | null | undefined): SqlArg {
  if (val === null || val === undefined) return { type: "null" };
  if (typeof val === "boolean") return { type: "integer", value: val ? "1" : "0" };
  if (typeof val === "number") {
    return Number.isInteger(val)
      ? { type: "integer", value: String(val) }
      : { type: "float", value: val };
  }
  return { type: "text", value: String(val) };
}

interface HranaValue {
  type?: string;
  value?: string | number | null;
}

interface HranaPipelineEntry {
  type?: string;
  response?: {
    type?: string;
    result?: {
      cols?: { name?: string }[];
      rows?: HranaValue[][];
    };
  };
  error?: { message?: string };
}

function parseHranaCell(cell: HranaValue | undefined): string | number | null {
  if (!cell || cell.type === "null" || cell.value === undefined || cell.value === null) {
    return null;
  }
  if (cell.type === "integer") {
    const n = Number(cell.value);
    return Number.isFinite(n) ? n : String(cell.value);
  }
  if (cell.type === "float") {
    const n = Number(cell.value);
    return Number.isFinite(n) ? n : 0;
  }
  return String(cell.value);
}

export async function tursoBatch(
  statements: { sql: string; args?: (string | number | boolean | null | undefined)[] }[]
): Promise<TursoQueryResult[] | null> {
  const cfg = getTursoConfig();
  if (!cfg) return null;

  const requests = [
    ...statements.map((st) => ({
      type: "execute",
      stmt: {
        sql: st.sql,
        ...(st.args && st.args.length > 0
          ? { args: st.args.map((a) => toSqlArg(a)) }
          : {}),
      },
    })),
    { type: "close" },
  ];

  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.token}`,
      },
      body: JSON.stringify({ requests }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: HranaPipelineEntry[] };
    const rawResults = data.results || [];
    const parsed: TursoQueryResult[] = [];

    for (let i = 0; i < statements.length; i += 1) {
      const entry = rawResults[i];
      if (!entry || entry.type === "error" || entry.error) {
        return null;
      }
      const resObj = entry.response?.result;
      const cols = (resObj?.cols || []).map((c, idx) => c.name || `col_${idx}`);
      const rows = (resObj?.rows || []).map((r) => {
        const obj: Record<string, string | number | null> = {};
        cols.forEach((colName, cIdx) => {
          obj[colName] = parseHranaCell(r[cIdx]);
        });
        return obj;
      });
      parsed.push({ cols, rows });
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function tursoQuery(
  sql: string,
  args?: (string | number | boolean | null | undefined)[]
): Promise<TursoQueryResult | null> {
  const res = await tursoBatch([{ sql, args }]);
  return res ? res[0] : null;
}

const SCHEMA_STATEMENTS: { sql: string }[] = [
  {
    sql: `CREATE TABLE IF NOT EXISTS staff_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name_fr TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      title_fr TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      role TEXT NOT NULL,
      specialty_id TEXT,
      doctor_profile_id TEXT,
      floor_fr TEXT NOT NULL,
      floor_ar TEXT NOT NULL,
      avatar TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      last_login TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      specialty_id TEXT NOT NULL,
      specialty_fr TEXT NOT NULL,
      specialty_ar TEXT NOT NULL,
      doctor_id TEXT,
      doctor_name TEXT,
      preferred_day TEXT NOT NULL,
      day_key TEXT,
      time_slot TEXT NOT NULL,
      specific_time TEXT,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      notes TEXT,
      clinical_note TEXT,
      allergies TEXT,
      pre_anesthesia_cleared INTEGER NOT NULL DEFAULT 0,
      is_urgent INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE INDEX IF NOT EXISTS idx_appointments_status_created ON appointments(status, created_at DESC)`,
  },
  {
    sql: `CREATE INDEX IF NOT EXISTS idx_appointments_specialty ON appointments(specialty_id)`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS soap_notes (
      id TEXT PRIMARY KEY,
      appointment_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      motif TEXT NOT NULL,
      observations TEXT NOT NULL,
      plan TEXT NOT NULL,
      follow_up TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE INDEX IF NOT EXISTS idx_soap_appointment ON soap_notes(appointment_id, created_at DESC)`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS hospital_rooms (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL UNIQUE,
      floor INTEGER NOT NULL,
      tier TEXT NOT NULL,
      label_fr TEXT NOT NULL,
      label_ar TEXT NOT NULL,
      status TEXT NOT NULL,
      preparing_since TEXT,
      patient_initials TEXT,
      attending_doctor TEXT,
      service_fr TEXT,
      service_ar TEXT,
      updated_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS or_schedule (
      id TEXT PRIMARY KEY,
      block_name_fr TEXT NOT NULL,
      block_name_ar TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      procedure_fr TEXT NOT NULL,
      procedure_ar TEXT NOT NULL,
      surgeon TEXT NOT NULL,
      anesthetist TEXT NOT NULL,
      patient_code TEXT NOT NULL,
      status TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS pma_cases (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      couple_initials TEXT NOT NULL,
      lead_doctor TEXT NOT NULL,
      embryologist TEXT NOT NULL,
      protocol_fr TEXT NOT NULL,
      protocol_ar TEXT NOT NULL,
      stage TEXT NOT NULL,
      next_milestone_fr TEXT NOT NULL,
      next_milestone_ar TEXT NOT NULL,
      cryo_stored INTEGER NOT NULL DEFAULT 0,
      priority TEXT NOT NULL,
      cycle_day INTEGER NOT NULL DEFAULT 1,
      amh TEXT NOT NULL,
      estradiol TEXT NOT NULL,
      follicles_count INTEGER NOT NULL DEFAULT 0,
      witness_primary TEXT NOT NULL,
      witness_secondary TEXT NOT NULL,
      witness_verified INTEGER NOT NULL DEFAULT 0,
      witness_verified_at TEXT,
      cryo_json TEXT,
      updated_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS diagnostic_reports (
      id TEXT PRIMARY KEY,
      access_code TEXT NOT NULL UNIQUE,
      birth_date TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      category TEXT NOT NULL,
      exam_title_fr TEXT NOT NULL,
      exam_title_ar TEXT NOT NULL,
      equipment TEXT NOT NULL,
      validated_by TEXT NOT NULL,
      summary_fr TEXT NOT NULL,
      summary_ar TEXT NOT NULL,
      status TEXT NOT NULL,
      file_key TEXT,
      file_name TEXT,
      file_size INTEGER,
      file_mime TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE INDEX IF NOT EXISTS idx_reports_code ON diagnostic_reports(access_code)`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS pharmacy_stock (
      id TEXT PRIMARY KEY,
      name_fr TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      category_fr TEXT NOT NULL,
      category_ar TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit TEXT NOT NULL,
      min_threshold INTEGER NOT NULL,
      expiry TEXT NOT NULL,
      status TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS interfloor_alerts (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      from_floor TEXT NOT NULL,
      to_floor TEXT NOT NULL,
      title_fr TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      detail_fr TEXT NOT NULL,
      detail_ar TEXT NOT NULL,
      severity TEXT NOT NULL,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      acknowledged_by TEXT
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS quotes_devis (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      pole_fr TEXT NOT NULL,
      pole_ar TEXT NOT NULL,
      items_json TEXT NOT NULL,
      total_dzd INTEGER NOT NULL,
      status TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS cms_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action_fr TEXT NOT NULL,
      action_ar TEXT NOT NULL,
      target TEXT NOT NULL,
      severity TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp DESC)`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS rate_limits (
      rl_key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      reset_at TEXT NOT NULL
    )`,
  },
  {
    sql: `CREATE TABLE IF NOT EXISTS sync_versions (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      global_v INTEGER NOT NULL DEFAULT 1,
      appointments_v INTEGER NOT NULL DEFAULT 1,
      rooms_v INTEGER NOT NULL DEFAULT 1,
      pma_v INTEGER NOT NULL DEFAULT 1,
      diagnostic_v INTEGER NOT NULL DEFAULT 1,
      alerts_v INTEGER NOT NULL DEFAULT 1,
      devis_v INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      last_backup_at TEXT,
      last_backup_key TEXT
    )`,
  },
];

const globalDbState = globalThis as unknown as {
  __lbfRelationalSchemaReady?: boolean;
};

export async function ensureRelationalSchema(): Promise<boolean> {
  if (!isTursoConfigured()) return false;
  if (globalDbState.__lbfRelationalSchemaReady) return true;
  const res = await tursoBatch(SCHEMA_STATEMENTS);
  if (res) {
    globalDbState.__lbfRelationalSchemaReady = true;
    return true;
  }
  return false;
}

export async function bumpSyncVersion(
  domain:
    | "appointments_v"
    | "rooms_v"
    | "pma_v"
    | "diagnostic_v"
    | "alerts_v"
    | "devis_v"
    | "global_v"
): Promise<void> {
  if (!(await ensureRelationalSchema())) return;
  const now = new Date().toISOString();
  const colUpdate =
    domain === "global_v"
      ? "global_v = global_v + 1"
      : `global_v = global_v + 1, ${domain} = ${domain} + 1`;

  await tursoBatch([
    {
      sql: `INSERT INTO sync_versions (id, global_v, appointments_v, rooms_v, pma_v, diagnostic_v, alerts_v, devis_v, updated_at)
            VALUES (1, 1, 1, 1, 1, 1, 1, 1, ?)
            ON CONFLICT(id) DO UPDATE SET ${colUpdate}, updated_at = excluded.updated_at`,
      args: [now],
    },
  ]);
}
