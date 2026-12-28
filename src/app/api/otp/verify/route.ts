import { NextResponse } from "next/server";
import { checkCode, otpEnabled } from "@/lib/otp";

export async function POST(req: Request) {
  const { email, code } = ((await req.json().catch(() => ({}))) ?? {}) as { email?: string; code?: string };
  if (!otpEnabled()) return NextResponse.json({ ok: false, error: "Verification is not switched on." }, { status: 404 });
  if (!email || email.length > 120 || !/^\S+@\S+\.\S+$/.test(email) || !code || !/^\d{6}$/.test(code)) return NextResponse.json({ ok: false, error: "Enter the 6-digit code." }, { status: 400 });
  const token = checkCode(email.trim().toLowerCase(), code);
  return token ? NextResponse.json({ ok: true, token }) : NextResponse.json({ ok: false, error: "That code didn't work." }, { status: 400 });
}
