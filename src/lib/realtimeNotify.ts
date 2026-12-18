import crypto from "crypto";

/**
 * Optional Zero-Dependency Pusher Channels HTTP Trigger (Sandbox Free: 100 sockets, 200k msgs/day, 0 Vercel CPU).
 * Silently no-ops when Pusher env vars are not configured; Smart Delta Pulse handles sync automatically.
 */

export function isPusherConfigured(): boolean {
  return Boolean(
    process.env.PUSHER_APP_ID?.trim() &&
      process.env.PUSHER_KEY?.trim() &&
      process.env.PUSHER_SECRET?.trim() &&
      process.env.PUSHER_CLUSTER?.trim()
  );
}

export async function triggerClinicRealtime(
  domain: string,
  version: number
): Promise<void> {
  const appId = process.env.PUSHER_APP_ID?.trim();
  const key = process.env.PUSHER_KEY?.trim();
  const secret = process.env.PUSHER_SECRET?.trim();
  const cluster = process.env.PUSHER_CLUSTER?.trim();
  if (!appId || !key || !secret || !cluster) return;

  try {
    const body = JSON.stringify({
      name: "clinic-delta",
      channel: "lbf-clinic-sync",
      data: JSON.stringify({ domain, v: version, ts: Date.now() }),
    });
    const bodyMd5 = crypto.createHash("md5").update(body).digest("hex");
    const authTimestamp = String(Math.floor(Date.now() / 1000));
    const path = `/apps/${appId}/events`;
    const queryStr = `auth_key=${key}&auth_timestamp=${authTimestamp}&auth_version=1.0&body_md5=${bodyMd5}`;
    const toSign = `POST\n${path}\n${queryStr}`;
    const authSignature = crypto
      .createHmac("sha256", secret)
      .update(toSign)
      .digest("hex");

    await fetch(
      `https://api-${cluster}.pusher.com${path}?${queryStr}&auth_signature=${authSignature}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        cache: "no-store",
      }
    );
  } catch {
    // Non-fatal: Smart Delta Pulse ensures eventual consistency
  }
}
