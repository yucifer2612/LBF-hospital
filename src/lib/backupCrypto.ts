import crypto from "crypto";
import zlib from "zlib";

/**
 * AES-256-GCM + Gzip encrypted backup envelope for LBF Private Hospital.
 * Format: [4B magic "LBF1"][12B IV][16B AuthTag][Ciphertext]
 */

const MAGIC = Buffer.from("LBF1", "ascii");

function deriveBackupKey(): Buffer {
  const raw =
    process.env.BACKUP_ENCRYPTION_KEY?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "lbf-private-hospital-backup-vault-tipaza-2026";
  return crypto.createHash("sha256").update(raw, "utf8").digest();
}

export function encryptBackupPayload(data: unknown): Buffer {
  const jsonBuf = Buffer.from(JSON.stringify(data), "utf8");
  const compressed = zlib.gzipSync(jsonBuf, { level: 9 });
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", deriveBackupKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([MAGIC, iv, authTag, ciphertext]);
}

export function decryptBackupPayload(encrypted: Buffer): unknown {
  if (encrypted.length < 32 || !encrypted.subarray(0, 4).equals(MAGIC)) {
    throw new Error("Invalid LBF backup envelope");
  }
  const iv = encrypted.subarray(4, 16);
  const authTag = encrypted.subarray(16, 32);
  const ciphertext = encrypted.subarray(32);
  const decipher = crypto.createDecipheriv("aes-256-gcm", deriveBackupKey(), iv);
  decipher.setAuthTag(authTag);
  const compressed = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  const jsonBuf = zlib.gunzipSync(compressed);
  return JSON.parse(jsonBuf.toString("utf8"));
}
