"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Room } from "@/lib/rooms";
import { inr } from "@/lib/pricing";
import { useCatalog } from "@/lib/use-catalog";
import { tiersFrom } from "@/lib/cancellation";
import { useQuote } from "@/lib/use-quote";
import { addDays, nightsBetween, todayIST } from "@/lib/dates";
import { RefundTimeline } from "../ui/RefundTimeline";
import { houseRulesFor } from "@/lib/content";
import { site, whatsappLink } from "@/lib/site";
import { selectionQuery, type BookingSelection } from "@/lib/booking-params";
import type { CheckoutRequest } from "@/lib/booking-schema";
import { loadCashfree, openCashfree } from "@/lib/cashfree-client";
import { Consent } from "../ui/Consent";
import { cleanPhone, isValidMobile } from "@/lib/phone";
import { useUnavailableRooms } from "@/lib/use-availability";
import { Stepper } from "../ui/Stepper";
import { ChevronLeft, Lock } from "../ui/Icons";
import { PriceSummary } from "./PriceSummary";
import { MockGateway } from "./MockGateway";

const KINDS = ["Family or friends", "Group booking", "Company booking", "Campus or college trip"];
const STEPS = ["Mobile number", "Email", "Your name", "Your stay", "Pay"];
const REQUESTS = ["Early check-in", "Late check-out", "Celebrating something", "Airport pickup", "Ground-floor room"];

type OrderResponse =
  | { mode: "mock"; ref: string; orderId: string; amount: number }
  | { mode: "live"; ref: string; paymentSessionId: string; env: "sandbox" | "production"; amount: number };

export function Checkout({ room, initial }: { room: Room; initial: BookingSelection }) {
  const router = useRouter();
  const today = todayIST();

  // Trip
  const [checkIn, setCheckIn] = useState(initial.checkIn);
  const [checkOut, setCheckOut] = useState(initial.checkOut);
  const [adultsWanted, setAdults] = useState(initial.adults);
  const [childrenWanted, setChildren] = useState(initial.children);
  const adults = Math.min(adultsWanted, room.maxAdults);
  const children = Math.min(childrenWanted, room.maxChildren);
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState(KINDS[0]);
  const [twoRooms, setTwoRooms] = useState(false);
  const [coupon, setCoupon] = useState<string | null>(null);

  // Guest
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpOn, setOtpOn] = useState(false); // only when the owner has connected WhatsApp
  const [otpToken, setOtpToken] = useState("");
  const verified = !otpOn || otpToken !== "";
  useEffect(() => { fetch("/api/otp/send").then((r) => r.json()).then((d) => setOtpOn(d.enabled === true)).catch(() => {}); }, []);
  const [otpError, setOtpError] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [bookingFor, setBookingFor] = useState<"self" | "other">("self");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otherName, setOtherName] = useState("");
  const [otherPhone, setOtherPhone] = useState("");
  const [gst, setGst] = useState(false);
  const [gstin, setGstin] = useState("");
  const [company, setCompany] = useState("");
  const [requests, setRequests] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  // Agree + pay
  const [agree, setAgree] = useState(false);
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [mock, setMock] = useState<OrderResponse | null>(null);

  const digits = phone; // already cleaned to at most 10 digits as the guest types
  const catalog = useCatalog();
  const tiers = catalog ? tiersFrom(catalog.cancellation) : undefined;
  const { q } = useQuote({ roomSlug: room.slug, checkIn, checkOut, adults, children, addOns: initial.addOns, coupon });
  const datesValid = nightsBetween(checkIn, checkOut) >= 1 && checkIn >= today;
  const guestLabel = `${adults} ${adults === 1 ? "adult" : "adults"}${children ? `, ${children} ${children === 1 ? "child" : "children"}` : ""}`;

  const { unavailable } = useUnavailableRooms(datesValid ? checkIn : "", datesValid ? checkOut : "");
  const datesBooked = unavailable.includes(room.slug);

  const missing: string[] = [];
  if (!datesValid || !q) missing.push("valid dates");
  if (datesBooked) missing.push("dates that are still available");
  if (!isValidMobile(digits)) missing.push("a valid 10-digit mobile number");
  if (otpOn && !otpToken) missing.push("email verification");
  if (name.trim().length < 2) missing.push("your name");
  if (bookingFor === "other" && otherName.trim().length < 2) missing.push("the guest's name");
  if (bookingFor === "other" && otherPhone && !isValidMobile(otherPhone)) missing.push("a valid 10-digit mobile number for the guest");
  if (!agree) missing.push("agreeing to the house rules");
  if (!consent) missing.push("consent to the privacy notice");

  // The rooms are identical: "1" books any free one, "3" books the whole home. Two needs the host (dashboard books one or all).
  const singles = ["room-1", "room-2", "room-3"];
  const rooms = twoRooms ? 2 : room.slug === "whole-home" ? 3 : 1;
  const askHost = kind !== KINDS[0] || twoRooms;
  function pickRooms(n: number) {
    setTwoRooms(n === 2);
    if (n === 2) return;
    const slug = n === 3 ? "whole-home" : singles.find((x) => !unavailable.includes(x)) ?? singles[0];
    router.replace(`/book?${selectionQuery({ room: slug, checkIn, checkOut, adults, children, addOns: initial.addOns })}`, { scroll: false });
  }

  const emailOk = email.trim() === "" ? !otpOn : /^\S+@\S+\.\S+$/.test(email.trim()) && verified;
  const stepError = [
    isValidMobile(digits) ? "" : "Enter a valid 10-digit mobile number.",
    emailOk ? "" : otpOn ? "Enter your email and verify the code." : "Check the email address, or leave it empty.",
    name.trim().length < 2 ? "Enter your name." : bookingFor === "other" && otherName.trim().length < 2 ? "Enter the guest's name." : bookingFor === "other" && otherPhone && !isValidMobile(otherPhone) ? "Check the guest's mobile number." : "",
    !datesValid || !q ? "Choose valid dates." : datesBooked ? "Those dates are booked. Choose other dates or fewer rooms." : "",
    "",
  ][step];
  function next(e: React.FormEvent) {
    e.preventDefault();
    if (stepError) return setTried(true);
    setTried(false);
    setStep(step + 1);
  }
  function back() {
    setTried(false);
    setStep(step - 1);
  }

  async function sendOtp() {
    setOtpError("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setOtpError("Enter a valid email address first.");
    setOtpBusy(true);
    const res = await fetch("/api/otp/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim() }) }).catch(() => null);
    setOtpBusy(false);
    const data = await res?.json().catch(() => null);
    if (!res?.ok || !data?.ok) return setOtpError(data?.error ?? "Couldn't send the code. Try again.");
    setOtpSent(true);
  }

  async function verifyOtp() {
    setOtpError("");
    setOtpBusy(true);
    const res = await fetch("/api/otp/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), code: otp }) }).catch(() => null);
    setOtpBusy(false);
    const data = await res?.json().catch(() => null);
    if (!res?.ok || !data?.ok) return setOtpError(data?.error ?? "That code didn't work.");
    setOtpToken(data.token);
  }

  function confirmedUrl(ref: string) {
    const p = new URLSearchParams({
      ref,
      room: room.slug,
      in: checkIn,
      out: checkOut,
      adults: String(adults),
      children: String(children),
      total: String(q?.total ?? 0),
      booked: today,
    });
    return `/book/confirmed?${p.toString()}`;
  }

  /** Asks the server to confirm the payment with Cashfree. */
  async function confirmWithServer(order: OrderResponse): Promise<{ ok: boolean; message?: string }> {
    const res = await fetch("/api/pay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order.mode === "mock" ? { ref: order.ref, mockOrderId: order.orderId } : { ref: order.ref }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    // `refunded` means the dates were taken while the guest paid: they are refunded automatically.
    return { ok: Boolean(res?.ok && data?.ok), message: data?.refunded ? String(data.error) : undefined };
  }

  async function verifyAndFinish(order: OrderResponse) {
    const r = await confirmWithServer(order);
    if (!r.ok) {
      setPaying(false);
      setPayError(r.message ?? `We couldn't confirm the payment yet. If money was deducted, don't pay again: contact us on ${site.phone} with reference ${order.ref}.`);
      return;
    }
    router.push(confirmedUrl(order.ref));
  }

  async function pay() {
    setPayError("");
    if (missing.length) {
      setTried(true);
      return;
    }
    setPaying(true);
    const body: CheckoutRequest = {
      room: room.slug,
      checkIn,
      checkOut,
      adults,
      children,
      addOns: initial.addOns,
      coupon,
      consent,
      otpToken,
      guest: {
        name: name.trim(),
        phone: digits,
        email: email.trim(),
        bookingFor,
        otherName: bookingFor === "other" ? otherName.trim() : undefined,
        otherPhone: bookingFor === "other" ? otherPhone.trim() : undefined,
        gstin: gst ? gstin.trim().toUpperCase() : undefined,
        company: gst ? company.trim() : undefined,
        requests,
        message: message.trim(),
      },
    };
    const res = await fetch("/api/pay/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const order = (await res?.json().catch(() => null)) as (OrderResponse & { error?: string }) | null;
    if (!res?.ok || !order || order.error) {
      setPaying(false);
      setPayError(order?.error ?? "We couldn't start the payment. Check your connection and try again.");
      return;
    }

    if (order.mode === "mock") {
      setMock(order);
      return;
    }

    const loaded = await loadCashfree();
    if (!loaded) {
      setPaying(false);
      setPayError("The payment window didn't load. Check your connection and try again.");
      return;
    }
    const result = await openCashfree(order.paymentSessionId, order.env).catch(() => undefined);
    if (result?.error) {
      // Window closed or payment failed. Check once in case the payment actually went through.
      const r = await confirmWithServer(order);
      if (r.ok) return router.push(confirmedUrl(order.ref));
      setPaying(false);
      if (r.message) return setPayError(r.message);
      setPayError("Payment didn't go through and no money was taken. Your dates are held for a few minutes, try again.");
      return;
    }
    await verifyAndFinish(order);
  }

  const chip = (on: boolean) =>
    `min-h-[38px] rounded-full border-[1.5px] px-3.5 text-sm font-medium transition-colors ${on ? "border-accent bg-accent-tint text-accent-dark" : "border-line-mid bg-white text-ink hover:border-accent"}`;
  const heading = "font-display text-xl uppercase text-center";
  const alert = "rounded-[3px] bg-error-bg px-3.5 py-3 text-sm text-error-ink";

  return (
    <div className="min-h-[70vh] pb-10">
      <div className="mx-auto flex max-w-[600px] flex-col gap-3 px-4 pt-8">
        <h1 className="h2 ornament text-center">Book your stay</h1>
        <div className="flex items-center justify-between gap-3">
          {step ? (
            <button type="button" onClick={back} className="inline-flex min-h-9 items-center gap-1.5 font-semibold"><ChevronLeft size={18} /> Back</button>
          ) : (
            <Link href="/rooms" className="inline-flex min-h-9 items-center gap-1.5 font-semibold no-underline"><ChevronLeft size={18} /> Rooms</Link>
          )}
          <span className="text-sm text-muted">Step {step + 1} of {STEPS.length}</span>
        </div>
        <div role="progressbar" aria-label="Booking progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} className="h-2 overflow-hidden rounded-full bg-mist">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>

        <form key={step} onSubmit={next} noValidate className="card animate-fade-up mt-2 gap-4">
          {step === 0 ? (
            <label className="field-label">
              <span className={heading}>What is your mobile number?</span>
              <input autoFocus className="field" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(cleanPhone(e.target.value))} />
            </label>
          ) : null}

          {step === 1 ? (
            <>
              <label className="field-label">
                <span className={heading}>Your email{otpOn ? "" : " (optional)"}</span>
                <input autoFocus className="field" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setOtpToken(""); setOtpSent(false); }} />
              </label>
              {otpOn && verified ? <p className="text-sm font-semibold text-accent">✓ Verified</p> : null}
              {otpOn && !verified ? (
                <div className="flex flex-col gap-3">
                  <button type="button" className="btn-outline self-start" onClick={sendOtp} disabled={otpBusy}>{otpSent ? "Resend code" : "Email me a code"}</button>
                  {otpSent ? (
                    <div className="flex flex-wrap items-end gap-2.5">
                      <label className="field-label flex-[1_1_160px]">
                        6-digit code
                        <input className="field font-semibold tracking-[0.4em]" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                      </label>
                      <button type="button" className="btn-primary min-h-[46px] rounded-[3px]" onClick={verifyOtp} disabled={otp.length !== 6 || otpBusy}>Verify</button>
                    </div>
                  ) : null}
                  {otpError ? <span role="alert" className="text-sm text-error-ink">{otpError}</span> : null}
                </div>
              ) : null}
            </>
          ) : null}

          {step === 2 ? (
            <>
              <label className="field-label">
                <span className={heading}>Your full name</span>
                <input autoFocus className="field" type="text" autoComplete="name" placeholder="As on your ID" value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className="flex min-h-9 cursor-pointer items-center gap-2.5">
                <input type="checkbox" checked={bookingFor === "other"} onChange={(e) => setBookingFor(e.target.checked ? "other" : "self")} className="h-5 w-5 accent-accent" />
                I am booking for someone else
              </label>
              {bookingFor === "other" ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="field-label">Guest&apos;s full name<input className="field" type="text" value={otherName} onChange={(e) => setOtherName(e.target.value)} /></label>
                  <label className="field-label">Guest&apos;s mobile<input className="field" type="tel" inputMode="numeric" value={otherPhone} onChange={(e) => setOtherPhone(cleanPhone(e.target.value))} /></label>
                </div>
              ) : null}
            </>
          ) : null}

          {step === 3 ? (
            <>
              <h2 className={heading}>Is this your stay?</h2>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Type of booking">
                {KINDS.map((k) => <button key={k} type="button" aria-pressed={kind === k} className={chip(kind === k)} onClick={() => setKind(k)}>{k}</button>)}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="field-label">
                  Check-in
                  <input className="field" type="date" min={today} value={checkIn} onChange={(e) => { const v = e.target.value; setCheckIn(v); if (nightsBetween(v, checkOut) < 1) setCheckOut(addDays(v, 1)); }} />
                </label>
                <label className="field-label">
                  Check-out
                  <input className="field" type="date" min={addDays(checkIn, 1)} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                </label>
              </div>
              <Stepper label="Rooms" value={rooms} min={1} max={3} onChange={pickRooms} />
              <Stepper label="Adults" hint="10+ years" value={adults} min={1} max={room.maxAdults} onChange={setAdults} />
              <Stepper label="Children" hint="Under 10" value={children} min={0} max={room.maxChildren} onChange={setChildren} />
              {askHost ? (
                <div role="status" className="flex flex-col gap-3 rounded-xl bg-accent-wash p-4">
                  <p>For {twoRooms && kind === KINDS[0] ? "two rooms" : "group, company and campus bookings"}, please talk to {site.name} directly.</p>
                  <div className="flex flex-wrap gap-2.5">
                    <a className="btn-primary" href={whatsappLink(`Hello, I am ${name.trim()}. ${kind}, ${rooms} room(s), ${adults} adults, ${children} children, ${checkIn} to ${checkOut}.`)}>WhatsApp us</a>
                    <a className="btn-outline" href={site.phoneHref}>Call {site.phone}</a>
                  </div>
                </div>
              ) : (
                <details>
                  <summary className="cursor-pointer font-semibold">Add a request or GST invoice (optional)</summary>
                  <div className="mt-3 flex flex-col gap-3">
                    <div className="flex flex-wrap gap-2">
                      {REQUESTS.map((r) => {
                        const on = requests.includes(r);
                        return <button key={r} type="button" aria-pressed={on} className={chip(on)} onClick={() => setRequests((x) => (on ? x.filter((y) => y !== r) : [...x, r]))}>{on ? `✓ ${r}` : r}</button>;
                      })}
                    </div>
                    <label className="field-label">Message your host<textarea className="field" rows={2} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
                    <label className="flex min-h-9 cursor-pointer items-center gap-2.5">
                      <input type="checkbox" checked={gst} onChange={(e) => setGst(e.target.checked)} className="h-5 w-5 accent-accent" />
                      I need a GST invoice
                    </label>
                    {gst ? (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="field-label">GSTIN<input className="field uppercase" type="text" value={gstin} onChange={(e) => setGstin(e.target.value)} /></label>
                        <label className="field-label">Company name<input className="field" type="text" value={company} onChange={(e) => setCompany(e.target.value)} /></label>
                      </div>
                    ) : null}
                  </div>
                </details>
              )}
              {datesBooked ? <p role="alert" className={alert}>Sorry, those dates are already booked.</p> : null}
            </>
          ) : null}

          {step === 4 ? (
            <>
              <h2 className={heading}>Check and pay</h2>
              <p className="text-ink-soft">{name.trim()} · {digits}{email.trim() ? ` · ${email.trim()}` : ""}</p>
              <PriceSummary room={room} checkIn={checkIn} checkOut={checkOut} guestLabel={guestLabel} q={q} coupon={coupon} onCoupon={setCoupon} />
              <details>
                <summary className="cursor-pointer font-semibold">Cancellation policy and house rules</summary>
                <div className="mt-3 flex flex-col gap-3">
                  <RefundTimeline checkIn={checkIn} today={today} tiers={tiers} />
                  <p className="text-sm text-muted">{catalog && catalog.gatewayFeePct > 0 ? `The payment gateway fee (${catalog.gatewayFeePct}% of what you paid) is deducted from any refund. ` : ""}Refunds are approved by the homestay and go back through Cashfree to the original payment method in 10 days. Times in IST.</p>
                  <ul className="pl-5 text-sm text-ink-soft [&>li]:list-disc">{houseRulesFor(catalog?.property).map((r) => <li key={r}>{r}</li>)}</ul>
                </div>
              </details>
              <label className="flex cursor-pointer items-start gap-2.5">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-accent" />
                <span>I agree to the house rules, the <Link href="/terms#cancellation" target="_blank">cancellation policy</Link> and the <Link href="/terms" target="_blank">Terms &amp; Conditions</Link>.</span>
              </label>
              <Consent id="checkout-consent" checked={consent} onChange={setConsent} purpose="my name, phone, email and any GST details to manage this booking, and share them with Cashfree to take payment" />
              {tried && missing.length ? <div role="alert" className={alert}>Almost there, still needed: {missing.join(", ")}.</div> : null}
              {payError ? <div role="alert" className={alert}>{payError}</div> : null}
              <button type="button" onClick={pay} disabled={paying} className="btn-primary min-h-14 rounded-xl text-[17px]">
                {paying ? "Opening Cashfree…" : `Pay ${q ? inr(q.total) : ""} securely`}
              </button>
              <p className="flex items-center gap-2 text-[13px] text-muted"><Lock size={16} /> Paid on Cashfree. We never ask for payment over WhatsApp, phone or email.</p>
            </>
          ) : (
            <>
              {tried && stepError ? <p role="alert" className={alert}>{stepError}</p> : null}
              {step === 3 && askHost ? null : <button type="submit" className="btn-primary min-h-12 rounded-xl text-[17px]">Continue</button>}
            </>
          )}
        </form>
      </div>

      {mock ? (
        <MockGateway
          amount={mock.amount}
          description={`${room.name}, ${q?.nights} nights`}
          onClose={() => {
            setMock(null);
            setPaying(false);
          }}
          onFail={() => {
            setMock(null);
            setPaying(false);
            setPayError("Payment didn't go through and no money was taken. Your dates are still available, try again.");
          }}
          onSuccess={() => verifyAndFinish(mock)}
        />
      ) : null}
    </div>
  );
}
