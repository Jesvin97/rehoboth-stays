import "server-only";
import crypto from "node:crypto";

/**
 * Talks to the Homestay Desk dashboard, which owns rooms, prices, availability, bookings, payments and refunds.
 * The website never touches the database: it asks the dashboard through SIGNED requests made from this server.
 *
 * Env: DASHBOARD_API_URL (e.g. http://localhost:3002) and DASHBOARD_API_SECRET (>= 32 characters, the SAME value as
 * WEBSITE_API_SECRET on the dashboard). Each request carries x-timestamp, x-nonce and
 *   x-signature = hex(HMAC-SHA256(secret, timestamp \n nonce \n METHOD \n path+query \n sha256hex(body))).
 */
export function dashboardConfigured() {
  return Boolean(process.env.DASHBOARD_API_URL && (process.env.DASHBOARD_API_SECRET?.length ?? 0) >= 32);
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

const sha256hex = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function dashboard<T = Record<string, unknown>>(method: "GET" | "POST", path: string, body?: unknown): Promise<ApiResult<T>> {
  if (!dashboardConfigured()) return { ok: false, status: 503, error: "The booking system is not connected." };
  const base = process.env.DASHBOARD_API_URL!.replace(/\/+$/, "");
  const raw = body === undefined ? "" : JSON.stringify(body);
  const ts = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomBytes(18).toString("base64url");
  const sig = crypto.createHmac("sha256", process.env.DASHBOARD_API_SECRET!).update([ts, nonce, method, path, sha256hex(raw)].join("\n")).digest("hex");
  try {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", "x-timestamp": ts, "x-nonce": nonce, "x-signature": sig },
      body: raw || undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const json = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
    if (!res.ok) return { ok: false, status: res.status, error: json?.error ?? `The booking system answered ${res.status}.` };
    return { ok: true, data: json as T };
  } catch (e) {
    console.error("dashboard call failed", method, path, (e as Error).message);
    return { ok: false, status: 0, error: "The booking system could not be reached." };
  }
}

/** A failure worth retrying later (network trouble or a server error), as opposed to a refusal. */
export const isTransient = (r: { ok: false; status: number }) => r.status === 0 || r.status >= 500;

/** The booking code format the dashboard issues, e.g. RS-AB12CD. */
export const DASHBOARD_CODE = /^[A-Z0-9]{1,4}-[0-9A-HJ-NP-Z]{6}$/;
