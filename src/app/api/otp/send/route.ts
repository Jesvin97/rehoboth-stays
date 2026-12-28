import { NextResponse } from "next/server";
import { otpEnabled, sendCode } from "@/lib/otp";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** Tells the checkout whether WhatsApp verification is switched on. */
export const GET = () => NextResponse.json({ enabled: otpEnabled() });

/** Sends the code on WhatsApp. */
export async function POST(req: Request) {
  const limitedIp = await rateLimit([{ name: "otp-send-ip", max: 10, windowSec: 3600, key: clientIp(req) }]);
  if (limitedIp) return limitedIp;
  const { email } = ((await req.json().catch(() => ({}))) ?? {}) as { email?: string };
  if (!otpEnabled()) return NextResponse.json({ ok: false, error: "Verification is not switched on." }, { status: 404 });
  if (!email || email.length > 120 || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  const r = await sendCode(email.trim().toLowerCase());
  return NextResponse.json(r, { status: r.ok ? 200 : 429 });
}
