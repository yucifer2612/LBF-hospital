import crypto from "crypto";

/**
 * Zero-dependency Cloudflare R2 (S3-compatible) Private Medical Vault using AWS Signature V4.
 * - Direct browser PUT & GET via short-lived Presigned URLs = 0 bytes of Vercel Egress!
 * - Cloudflare R2 Free Tier: 10 GB storage, UNLIMITED ($0) Egress, 1M writes/mo, 10M reads/mo.
 */

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  endpointHost: string;
}

export const MAX_MEDICAL_FILE_BYTES = 5 * 1024 * 1024; // 5 MB strict hospital quota guardrail
export const ALLOWED_MEDICAL_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function getR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim() || "lbf-medical-vault";

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
    endpointHost: `${accountId}.r2.cloudflarestorage.com`,
  };
}

export function isR2Configured(): boolean {
  return Boolean(getR2Config());
}

function sha256Hex(data: string | Buffer): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmac(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function encodeRfc3986(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function encodeObjectPath(bucket: string, key: string): string {
  const segments = key
    .split("/")
    .filter(Boolean)
    .map((s) => encodeRfc3986(s))
    .join("/");
  return `/${encodeRfc3986(bucket)}/${segments}`;
}

function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return {
    amzDate: iso.slice(0, 15) + "Z",
    dateStamp: iso.slice(0, 8),
  };
}

function deriveSigningKey(
  secretAccessKey: string,
  dateStamp: string,
  region = "auto",
  service = "s3"
): Buffer {
  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  return hmac(kService, "aws4_request");
}

/**
 * Generates a short-lived Presigned URL (PUT for direct upload, GET for 120s private patient download).
 */
export function createR2PresignedUrl(params: {
  method: "PUT" | "GET";
  key: string;
  expiresSeconds: number;
  contentType?: string;
  downloadFilename?: string;
}): string | null {
  const cfg = getR2Config();
  if (!cfg) return null;

  const now = new Date();
  const { amzDate, dateStamp } = formatAmzDate(now);
  const region = "auto";
  const service = "s3";
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const canonicalUri = encodeObjectPath(cfg.bucket, params.key);

  const queryParams: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${cfg.accessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(Math.max(30, Math.min(900, params.expiresSeconds))),
    "X-Amz-SignedHeaders": "host",
  };

  if (params.method === "GET" && params.downloadFilename) {
    const safeName = params.downloadFilename.replace(/["\r\n]/g, "");
    queryParams["response-content-disposition"] = `inline; filename="${safeName}"`;
  }

  const sortedQuery = Object.keys(queryParams)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(queryParams[k])}`)
    .join("&");

  const canonicalHeaders = `host:${cfg.endpointHost}\n`;
  const canonicalRequest = [
    params.method,
    canonicalUri,
    sortedQuery,
    canonicalHeaders,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = deriveSigningKey(cfg.secretAccessKey, dateStamp, region, service);
  const signature = crypto
    .createHmac("sha256", signingKey)
    .update(stringToSign, "utf8")
    .digest("hex");

  return `https://${cfg.endpointHost}${canonicalUri}?${sortedQuery}&X-Amz-Signature=${signature}`;
}

/**
 * Signed server-side request helper for R2 (used for automated daily encrypted backups & quota check).
 */
async function signedR2Fetch(params: {
  method: "PUT" | "GET" | "DELETE";
  path: string;
  query?: Record<string, string>;
  body?: Buffer;
  contentType?: string;
}): Promise<Response | null> {
  const cfg = getR2Config();
  if (!cfg) return null;

  const now = new Date();
  const { amzDate, dateStamp } = formatAmzDate(now);
  const region = "auto";
  const service = "s3";
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const payloadHash = sha256Hex(params.body || Buffer.alloc(0));

  const queryObj = params.query || {};
  const canonicalQuery = Object.keys(queryObj)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(queryObj[k])}`)
    .join("&");

  const headersToSign: Record<string, string> = {
    host: cfg.endpointHost,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (params.contentType) {
    headersToSign["content-type"] = params.contentType;
  }

  const sortedHeaderKeys = Object.keys(headersToSign).sort();
  const canonicalHeaders = sortedHeaderKeys
    .map((k) => `${k}:${headersToSign[k]}\n`)
    .join("");
  const signedHeaders = sortedHeaderKeys.join(";");

  const canonicalRequest = [
    params.method,
    params.path,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = deriveSigningKey(cfg.secretAccessKey, dateStamp, region, service);
  const signature = crypto
    .createHmac("sha256", signingKey)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${cfg.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const url = `https://${cfg.endpointHost}${params.path}${
    canonicalQuery ? `?${canonicalQuery}` : ""
  }`;

  const fetchHeaders: Record<string, string> = {
    Authorization: authorization,
    "x-amz-date": amzDate,
    "x-amz-content-sha256": payloadHash,
  };
  if (params.contentType) {
    fetchHeaders["Content-Type"] = params.contentType;
  }

  return fetch(url, {
    method: params.method,
    headers: fetchHeaders,
    body: params.body ? new Uint8Array(params.body) : undefined,
    cache: "no-store",
  });
}

export async function putR2Object(
  key: string,
  payload: Buffer,
  contentType = "application/octet-stream"
): Promise<boolean> {
  const cfg = getR2Config();
  if (!cfg) return false;
  const res = await signedR2Fetch({
    method: "PUT",
    path: encodeObjectPath(cfg.bucket, key),
    body: payload,
    contentType,
  });
  return Boolean(res && res.ok);
}

export async function getR2Object(key: string): Promise<Buffer | null> {
  const cfg = getR2Config();
  if (!cfg) return null;
  const res = await signedR2Fetch({
    method: "GET",
    path: encodeObjectPath(cfg.bucket, key),
  });
  if (!res || !res.ok) return null;
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

export async function uploadEncryptedBackupToR2(
  key: string,
  payload: Buffer
): Promise<boolean> {
  return putR2Object(key, payload, "application/octet-stream");
}

export async function listR2Objects(
  prefix = ""
): Promise<{ key: string; size: number; lastModified: string }[] | null> {
  const cfg = getR2Config();
  if (!cfg) return null;
  const query: Record<string, string> = { "list-type": "2", "max-keys": "1000" };
  if (prefix) query.prefix = prefix;

  const res = await signedR2Fetch({
    method: "GET",
    path: `/${encodeRfc3986(cfg.bucket)}`,
    query,
  });
  if (!res || !res.ok) return null;
  const xml = await res.text();
  const items: { key: string; size: number; lastModified: string }[] = [];
  const blocks = xml.match(/<Contents>[\s\S]*?<\/Contents>/g) || [];
  for (const block of blocks) {
    const key = block.match(/<Key>([^<]+)<\/Key>/)?.[1];
    const size = Number(block.match(/<Size>(\d+)<\/Size>/)?.[1] || 0);
    const lastModified = block.match(/<LastModified>([^<]+)<\/LastModified>/)?.[1] || "";
    if (key) {
      items.push({ key, size, lastModified });
    }
  }
  return items;
}

export async function deleteR2Object(key: string): Promise<boolean> {
  const cfg = getR2Config();
  if (!cfg) return false;
  const res = await signedR2Fetch({
    method: "DELETE",
    path: encodeObjectPath(cfg.bucket, key),
  });
  return Boolean(res && (res.ok || res.status === 204));
}

export function buildSafeMedicalObjectKey(
  accessCode: string,
  fileName: string
): string {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const cleanCode = accessCode.replace(/[^A-Za-z0-9-]/g, "").toUpperCase();
  const extMatch = fileName.toLowerCase().match(/\.(pdf|jpg|jpeg|png|webp)$/);
  const ext = extMatch ? extMatch[1] : "pdf";
  const rand = crypto.randomBytes(4).toString("hex");
  return `reports/${yyyy}/${mm}/${cleanCode}-${rand}.${ext}`;
}
