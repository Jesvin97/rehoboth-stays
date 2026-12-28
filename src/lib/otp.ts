import crypto from "node:crypto";

/**
 * Email OTP with no database: the 6-digit code is an HMAC of the email and a 10-minute window, and a successful check returns a
 * signed token the payment route requires. Off (checkout works without it) until ZEPTOMAIL_TOKEN, OTP_FROM and OTP_SECRET are set. Mail goes out through Zoho ZeptoMail.
 * shortcut: attempt and send limits live in memory, so they hold per server instance only; add a shared store or Cloudflare rate limiting if abused.
 */
const { ZEPTOMAIL_TOKEN, OTP_FROM, OTP_SECRET } = process.env;
const ZEPTO_URL = process.env.ZEPTOMAIL_URL ?? "https://api.zeptomail.in/v1.1/email"; // .in for Zoho's India data centre, .com otherwise
export const otpEnabled = () => Boolean(ZEPTOMAIL_TOKEN && OTP_FROM && OTP_SECRET && OTP_SECRET.length >= 32);

const mac = (s: string) => crypto.createHmac("sha256", OTP_SECRET ?? "").update(s).digest();
const code = (id: string, win: number) => String(mac(`otp:${id}:${win}`).readUInt32BE(0) % 1_000_000).padStart(6, "0");
const WINDOW = 10 * 60_000;
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Cost and abuse guard: every send costs a few paise, so cap per email (3 an hour) and in total per day.
const sends = new Map<string, number[]>();
const tries = new Map<string, number>();
let day = { d: "", n: 0 };
const DAILY_CAP = Number(process.env.OTP_DAILY_CAP ?? 100);

export async function sendCode(email: string): Promise<{ ok: boolean; error?: string }> {
  const now = Date.now();
  const recent = (sends.get(email) ?? []).filter((t) => now - t < 3_600_000);
  const today = new Date().toISOString().slice(0, 10);
  if (day.d !== today) day = { d: today, n: 0 };
  if (recent.length >= 3) return { ok: false, error: "Too many codes requested. Please try again in an hour or call us." };
  if (day.n >= DAILY_CAP) return { ok: false, error: "Verification is busy right now. Please call us to book." };
  const c = code(email, Math.floor(now / WINDOW));
  const r = await fetch(ZEPTO_URL, {
    method: "POST",
    headers: { Authorization: `Zoho-enczapikey ${ZEPTOMAIL_TOKEN}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      from: { address: OTP_FROM, name: "Ambattu Rehoboth Stays" },
      to: [{ email_address: { address: email } }],
      subject: `Your verification code: ${c}`,
      textbody: `Your code is ${c}. It works for 10 minutes. If you did not ask for it, ignore this email.`,
    }),
  }).catch(() => null);
  if (!r?.ok) return { ok: false, error: "Couldn't send the email. Check the address and try again." };
  sends.set(email, [...recent, now]); day.n++;
  return { ok: true };
}

/** Returns a 1-hour token on a correct code (5 wrong tries per email per window, then locked until the code expires). */
export function checkCode(email: string, given: string): string | null {
  const win = Math.floor(Date.now() / WINDOW);
  const k = `${email}:${win}`;
  const n = (tries.get(k) ?? 0) + 1;
  tries.set(k, n);
  if (tries.size > 5000) tries.clear();
  if (n > 5) return null;
  if (!(same(given, code(email, win)) || same(given, code(email, win - 1)))) return null;
  const exp = Date.now() + 3_600_000;
  return `${exp}.${mac(`ok:${email}:${exp}`).toString("hex")}`;
}

export function tokenValid(email: string, token: unknown): boolean {
  if (typeof token !== "string") return false;
  const [exp, sig] = token.split(".");
  return Number(exp) > Date.now() && !!sig && same(sig, mac(`ok:${email}:${exp}`).toString("hex"));
}
