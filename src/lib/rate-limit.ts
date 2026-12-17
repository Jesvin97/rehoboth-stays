import "server-only";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { d1, d1Configured } from "./d1";

/**
 * Fixed-window rate limiting for the public API routes.
 *
 * Counters live in the D1 table `rate_limits` (see db/migrations/005-rate-limits.sql), so the limit
 * holds across all serverless instances. If D1 is not configured, or a query fails (for example the
 * migration has not been run yet), it falls back to a per-instance in-memory counter: weaker, but a
 * database problem never blocks guests, and never leaves a route unprotected.
 * Keys are hashed, so raw IP addresses and phone numbers are never stored.
 */
/** `memoryOnly` skips the database: for cheap, high-volume routes where an extra query per call is not worth it. */
export type Rule = { name: string; max: number; windowSec: number; key: string; memoryOnly?: boolean };

const memory = new Map<string, { count: number; resetAt: number }>();

function hash(s: string) {
  return crypto.createHash("sha256").update(s).digest("hex").slice(0, 32);
}

function hitMemory(key: string, windowSec: number, now: number) {
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
  const cur = memory.get(key);
  if (!cur || cur.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    return 1;
  }
  cur.count += 1;
  return cur.count;
}

async function hit(key: string, windowSec: number, memoryOnly = false): Promise<number> {
  const now = Date.now();
  if (!memoryOnly && d1Configured()) {
    try {
      const resetAt = now + windowSec * 1000;
      const r = await d1<{ count: number }>(
        `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN reset_at <= ? THEN 1 ELSE count + 1 END,
           reset_at = CASE WHEN reset_at <= ? THEN ? ELSE reset_at END
         RETURNING count`,
        [key, resetAt, now, now, resetAt],
      );
      const n = Number(r.results[0]?.count);
      if (Number.isFinite(n)) return n;
    } catch (err) {
      console.error("rate limit store unavailable, using in-memory counter:", (err as Error).message);
    }
  }
  return hitMemory(key, windowSec, now);
}

/** The caller's IP as set by the hosting platform (Vercel overwrites these headers, so they can't be spoofed). */
export function clientIp(req: Request): string {
  const h = req.headers;
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

/** Counts one hit against every rule. Returns a 429 response if any limit is exceeded, otherwise null. */
export async function rateLimit(rules: Rule[]): Promise<NextResponse | null> {
  for (const r of rules) {
    const n = await hit(`${r.name}:${hash(r.key)}`, r.windowSec, r.memoryOnly);
    if (n > r.max) {
      return NextResponse.json(
        { ok: false, error: "Too many attempts. Please wait a few minutes and try again, or call us." },
        { status: 429, headers: { "Retry-After": String(r.windowSec), "Cache-Control": "no-store" } },
      );
    }
  }
  return null;
}
