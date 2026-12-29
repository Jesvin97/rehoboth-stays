import "server-only";
import crypto from "node:crypto";
import { NextResponse } from "next/server";

/**
 * Fixed-window rate limiting for the public API routes, counted in memory per server instance (the website has no database).
 * shortcut: per-instance counters, so a determined attacker could spread across instances; add Vercel Firewall or Cloudflare rate limiting for a hard limit.
 * Keys are hashed, so raw IP addresses and phone numbers are never kept.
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

async function hit(key: string, windowSec: number): Promise<number> {
  return hitMemory(key, windowSec, Date.now());
}

/**
 * The caller's IP. On Vercel its own headers can be trusted. Elsewhere a visitor can send any header, so only the
 * last x-forwarded-for entry is used: the one our web server's proxy appends.
 * shortcut: assumes one proxy in front; if a CDN is added, everyone shares its address, so read the CDN's IP header instead.
 */
export function clientIp(req: Request): string {
  const h = req.headers;
  const vercel = process.env.VERCEL ? h.get("x-vercel-forwarded-for")?.split(",")[0].trim() : undefined;
  return vercel || h.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
}

/** Counts one hit against every rule. Returns a 429 response if any limit is exceeded, otherwise null. */
export async function rateLimit(rules: Rule[]): Promise<NextResponse | null> {
  for (const r of rules) {
    const n = await hit(`${r.name}:${hash(r.key)}`, r.windowSec);
    if (n > r.max) {
      return NextResponse.json(
        { ok: false, error: "Too many attempts. Please wait a few minutes and try again, or call us." },
        { status: 429, headers: { "Retry-After": String(r.windowSec), "Cache-Control": "no-store" } },
      );
    }
  }
  return null;
}
