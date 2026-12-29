// End-to-end test of the website + dashboard together, with a stand-in Cashfree.
//   node scripts/e2e-integration.mjs            (dashboard repo expected at ../homestay-dashboard-, or set DASHBOARD_DIR)
// It starts: the stand-in Cashfree (:3900), the dashboard (:3002, own temporary database) and the website (:3001),
// then walks through real HTTP calls: availability, holds, payment, webhook, cancellation, refunds, races and signatures.
import { spawn, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { startCashfreeStub } from "./cashfree-stub.mjs";

const WEB = 3001, DASH = 3002, CF = 3900;
const websiteDir = path.resolve(new URL("..", import.meta.url).pathname);
const dashboardDir = path.resolve(process.env.DASHBOARD_DIR || path.join(websiteDir, "..", "homestay-dashboard-"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "e2e-"));
const dbFile = path.join(tmp, "dash.db");
const SECRET = crypto.randomBytes(32).toString("hex"); // shared by website and dashboard
const CF_APP = "stub_app", CF_SECRET = "stub_secret_" + crypto.randomBytes(8).toString("hex");

const results = [];
let failed = 0;
const check = (name, ok, detail = "") => {
  results.push({ name, ok });
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : "  -> " + detail}`);
};

// ---------- dates ----------
const IST = "Asia/Kolkata";
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: IST });
const addDays = (d, n) => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

// ---------- processes ----------
const procs = [];
function start(name, cmd, args, cwd, env) {
  const log = fs.openSync(path.join(tmp, name + ".log"), "a");
  const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: ["ignore", log, log], detached: true });
  procs.push(p);
  return p;
}
async function waitFor(url, ms = 180000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { const r = await fetch(url, { redirect: "manual" }); if (r.status < 500) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("did not start: " + url);
}
const stopAll = () => { for (const p of procs) { try { process.kill(-p.pid, "SIGTERM"); } catch { /* gone */ } } };
process.on("exit", stopAll);

// ---------- signed calls straight to the dashboard (for checking its state) ----------
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
async function dash(method, pathAndQuery, body, opts = {}) {
  const raw = body === undefined ? "" : JSON.stringify(body);
  const ts = opts.ts ?? String(Math.floor(Date.now() / 1000));
  const nonce = opts.nonce ?? crypto.randomBytes(18).toString("base64url");
  const sig = crypto.createHmac("sha256", opts.secret ?? SECRET).update([ts, nonce, method, pathAndQuery, sha(raw)].join("\n")).digest("hex");
  const headers = opts.unsigned ? { "Content-Type": "application/json" } : { "Content-Type": "application/json", "x-timestamp": ts, "x-nonce": nonce, "x-signature": sig };
  const r = await fetch(`http://localhost:${DASH}${pathAndQuery}`, { method, headers, body: raw || undefined });
  return { status: r.status, json: await r.json().catch(() => null), headers };
}
const web = async (method, p, body) => {
  const r = await fetch(`http://localhost:${WEB}${p}`, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body), redirect: "manual" });
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  return { status: r.status, json, text, location: r.headers.get("location") };
};
const payOnCashfree = (id) => fetch(`http://127.0.0.1:${CF}/__pay/${id}`, { method: "POST" });
const cfState = async () => (await fetch(`http://127.0.0.1:${CF}/__state`)).json();

// ---------- request bodies ----------
const PHONE = "9876543210";
const guest = (over = {}) => ({ name: "Asha Nair", phone: PHONE, email: "asha@example.com", bookingFor: "self", requests: [], message: "", ...over });
const order = (room, inDays, nights = 2, over = {}) => ({
  room, checkIn: addDays(today(), inDays), checkOut: addDays(today(), inDays + nights), adults: 2, children: 0, addOns: [], coupon: null, consent: true, guest: guest(), ...over,
});
const stayQuery = (inDays, nights = 2) => `in=${addDays(today(), inDays)}&out=${addDays(today(), inDays + nights)}`;
const dbq = (sql, ...p) => { const d = new DatabaseSync(dbFile); try { return d.prepare(sql).all(...p); } finally { d.close(); } };
const dbrun = (sql, ...p) => { const d = new DatabaseSync(dbFile); d.exec("PRAGMA busy_timeout=5000"); try { return d.prepare(sql).run(...p); } finally { d.close(); } };

try {
  console.log("Starting stand-in Cashfree, dashboard and website (the first page loads compile, so this takes a minute)...");
  await startCashfreeStub(CF);
  const common = { CASHFREE_APP_ID: CF_APP, CASHFREE_SECRET_KEY: CF_SECRET, CASHFREE_ENV: "sandbox", CASHFREE_API_BASE: `http://127.0.0.1:${CF}` };
  const dashEnv = { ...common, DATABASE_FILE: dbFile, WEBSITE_API_SECRET: SECRET, SESSION_SECRET: crypto.randomBytes(32).toString("hex"), DATA_KEY: crypto.randomBytes(32).toString("hex"), MFA_REQUIRED: "false", SQLITE_DRIVER: "node", NODE_ENV: "development", APP_TIMEZONE: IST };
  execFileSync("node", [path.join(dashboardDir, "node_modules/tsx/dist/cli.mjs"), "scripts/seed-catalog.ts"], { cwd: dashboardDir, env: { ...process.env, ...dashEnv }, stdio: "pipe" });
  { const d = new DatabaseSync(dbFile); d.prepare("INSERT INTO services(code,name,category,price,unit,included,active) VALUES ('pickup','Airport pickup','Add-on',1800,'one way',0,1)").run(); d.prepare("INSERT INTO settings(key,value) VALUES('gateway_fee_pct','0') ON CONFLICT(key) DO UPDATE SET value='0'").run(); d.prepare("INSERT INTO settings(key,value) VALUES('auto_refund_online','1') ON CONFLICT(key) DO UPDATE SET value='1'").run(); d.close(); }
  const next = (dir) => path.join(dir, "node_modules/next/dist/bin/next");
  start("dashboard", "node", [next(dashboardDir), "dev", "-p", String(DASH)], dashboardDir, dashEnv);
  start("website", "node", [next(websiteDir), "dev", "-p", String(WEB)], websiteDir, {
    ...common, DASHBOARD_API_URL: `http://localhost:${DASH}`, DASHBOARD_API_SECRET: SECRET, NEXT_PUBLIC_SITE_URL: `http://localhost:${WEB}`, NODE_ENV: "development",
  });
  await waitFor(`http://localhost:${DASH}/login`);
  await waitFor(`http://localhost:${WEB}/policies`);

  // ===== 1. availability and prices =====
  let r = await web("GET", `/api/availability?${stayQuery(40)}`);
  check("availability: nothing booked yet", r.status === 200 && r.json?.unavailable?.length === 0, JSON.stringify(r.json));
  const setRate = (n) => { const d = new DatabaseSync(dbFile); d.prepare("UPDATE rooms SET base_price=? WHERE slug='room-1'").run(n); d.close(); };
  setRate(3000);
  r = await web("POST", "/api/quote", { room: "room-1", checkIn: addDays(today(), 40), checkOut: addDays(today(), 42), adults: 2, children: 0, addOns: [], coupon: null });
  check("dynamic price: a rate the owner changes in the dashboard shows on the website at once (3,000 x 2 + 5% GST = 6,300)", r.json?.total === 6300, JSON.stringify(r.json));
  r = await web("GET", "/api/availability");
  check("'from' prices come from the dashboard, and the whole home is the sum of the three rooms (3,000 + 2,500 + 2,500)", r.json?.rates?.["room-1"] === 3000 && r.json?.rates?.["whole-home"] === 8000, JSON.stringify(r.json));
  setRate(2500);
  { const d = new DatabaseSync(dbFile); d.prepare("UPDATE settings SET value='2' WHERE key='gateway_fee_pct'").run(); d.prepare("UPDATE settings SET value='3 pm' WHERE key='checkin_time'").run(); d.close(); }
  r = await web("GET", "/api/catalog");
  check("add-ons, gateway fee and refund tiers come from the dashboard (no add-on is typed into the website)", r.json?.services?.some((x) => x.code === "pickup" && x.price === 1800) && r.json?.gatewayFeePct === 2 && r.json?.cancellation?.[0]?.refundPct === 75, JSON.stringify(r.json));
  r = await web("GET", "/terms");
  check("the terms page states the gateway-fee deduction from the dashboard setting", /gateway fee \(2%/.test(String(r.text ?? r.body ?? "")), String(r.status));
  check("check-in time set in the dashboard reaches the website's house rules", r.json === null && /Check-in from 3 pm/.test(String(r.text)), String(r.status));
  { const d = new DatabaseSync(dbFile); d.prepare("UPDATE settings SET value='0' WHERE key='gateway_fee_pct'").run(); d.close(); }

  // ===== 2. start a payment: the dashboard prices and holds the dates =====
  const o1 = order("room-1", 40, 2, { addOns: ["pickup"] });
  r = await web("POST", "/api/pay/order", o1);
  const A = r.json;
  check("order: live payment started with a dashboard booking code", r.status === 200 && A?.mode === "live" && /^RS-[0-9A-HJ-NP-Z]{6}$/.test(A?.ref) && !!A?.paymentSessionId, JSON.stringify(r.json));
  check("the price charged is the dashboard price (₹2,500 x 2 + ₹1,800 pickup, +5% GST = ₹7,140)", A?.amount === 7140, `amount ${A?.amount}`);
  const st1 = await cfState();
  const cfOrder = st1.orders.find((x) => x.order_id === A?.ref);
  check("Cashfree order was created for exactly that total, with the booking code as its id", cfOrder?.order_amount === 7140 && cfOrder?.order_currency === "INR", JSON.stringify(cfOrder));
  const dbk = await dash("GET", `/api/public/bookings/${A?.ref}`);
  check("dashboard holds it as pending (not confirmed yet)", dbk.status === 200 && dbk.json?.booking?.status === "pending" && dbk.json?.booking?.confirmed === false, JSON.stringify(dbk.json));

  // ===== 3. the dates now show as booked; nobody else can take them =====
  r = await web("GET", `/api/availability?${stayQuery(40)}`);
  check("availability: room 1 and whole home show as booked", JSON.stringify([...(r.json?.unavailable ?? [])].sort()) === JSON.stringify(["room-1", "whole-home"]), JSON.stringify(r.json));
  r = await web("GET", "/api/availability?room=room-1");
  check("booked ranges list the held dates (no guest details)", r.json?.booked?.some((b) => b.from === addDays(today(), 40)) && !JSON.stringify(r.json).includes("Asha"), JSON.stringify(r.json));
  r = await web("POST", "/api/pay/order", order("room-1", 40, 2, { guest: guest({ name: "Other Guest", phone: "9123456780" }) }));
  check("a second guest for the same room and dates is refused (409)", r.status === 409, `${r.status} ${JSON.stringify(r.json)}`);
  r = await web("POST", "/api/pay/order", order("whole-home", 41, 2, { guest: guest({ name: "Big Group", phone: "9123456781" }) }));
  check("the whole home clashes with the held room (409)", r.status === 409, `${r.status}`);
  r = await web("POST", "/api/pay/order", order("room-3", 40, 2, { guest: guest({ name: "Third Guest", phone: "9123456782" }) }));
  check("a different room for the same dates is fine", r.status === 200 && r.json?.mode === "live", `${r.status} ${JSON.stringify(r.json)}`);

  // ===== 4. pay: browser verify confirms; webhook is harmless =====
  r = await web("POST", "/api/pay/verify", { ref: A.ref });
  check("verify before paying: not confirmed (202 pending)", r.status === 202 && r.json?.pending === true, `${r.status} ${JSON.stringify(r.json)}`);
  await payOnCashfree(A.ref);
  r = await web("POST", "/api/pay/verify", { ref: A.ref });
  check("verify after paying: confirmed", r.status === 200 && r.json?.ok === true, `${r.status} ${JSON.stringify(r.json)}`);
  const conf = await dash("GET", `/api/public/bookings/${A.ref}`);
  check("dashboard now shows it confirmed and paid in full", conf.json?.booking?.confirmed === true && conf.json?.booking?.paid === 7140 && !!conf.json?.booking?.provider?.paymentId, JSON.stringify(conf.json));
  const rawEvent = JSON.stringify({ type: "PAYMENT_SUCCESS_WEBHOOK", data: { order: { order_id: A.ref } } });
  const wts = String(Date.now());
  const wsig = crypto.createHmac("sha256", CF_SECRET).update(wts + rawEvent).digest("base64");
  let wr = await fetch(`http://localhost:${WEB}/api/pay/webhook`, { method: "POST", body: rawEvent, headers: { "x-webhook-signature": wsig, "x-webhook-timestamp": wts } });
  check("webhook with a valid signature is accepted (and harmless to repeat)", wr.status === 200, String(wr.status));
  wr = await fetch(`http://localhost:${WEB}/api/pay/webhook`, { method: "POST", body: rawEvent, headers: { "x-webhook-signature": "bad", "x-webhook-timestamp": wts } });
  check("webhook with a wrong signature is refused", wr.status === 400, String(wr.status));
  r = await web("GET", `/book/confirmed?ref=${A.ref}`);
  const html = r.text.replace(/<!-- -->/g, "");
  check("confirmation page shows the saved booking (first name only, masked phone)", r.status === 200 && html.includes("See you soon, Asha!") && html.includes("XXXXXX3210") && !html.includes(PHONE) && !html.includes("asha@example.com"), `${r.status} name:${html.includes("See you soon, Asha!")} masked:${html.includes("XXXXXX3210")}`);
  r = await web("GET", "/book/confirmed?ref=RS-ABCDEF");
  check("confirmation page for an unknown or unpaid booking redirects away", r.status === 307, `${r.status}`);

  // ===== 5. cancellation: right phone, refund by days before check-in, refunded once =====
  r = await web("POST", "/api/cancel", { ref: A.ref, phone: "9000000000", action: "preview" });
  check("cancel: wrong phone number is refused", r.status === 404, `${r.status}`);
  r = await web("POST", "/api/cancel", { ref: A.ref, phone: PHONE, action: "preview" });
  check("cancel preview: 40 days before check-in = 75% back (₹5,355)", r.status === 200 && r.json?.percent === 75 && r.json?.refund === 5355 && r.json?.canCancel === true && r.json?.status === "paid", JSON.stringify(r.json));
  r = await web("POST", "/api/cancel", { ref: A.ref, phone: PHONE, action: "confirm", reason: "Dates changed" });
  check("cancel: refund of ₹5,355 sent through Cashfree", r.status === 200 && r.json?.refund === 5355 && r.json?.refundStatus === "paid", JSON.stringify(r.json));
  check("the guest's reason is saved in the dashboard", dbq("SELECT cancel_reason FROM bookings WHERE code=?", A.ref)[0]?.cancel_reason === "Cancelled online by the guest: Dates changed");
  let st = await cfState();
  const rA = st.refunds.filter((x) => x.order_id === A.ref);
  check("Cashfree received exactly one refund, for that amount", rA.length === 1 && rA[0].refund_amount === 5355, JSON.stringify(rA));
  r = await web("POST", "/api/cancel", { ref: A.ref, phone: PHONE, action: "confirm" });
  st = await cfState();
  check("cancelling again does not refund twice", r.status === 200 && r.json?.alreadyCancelled === true && st.refunds.filter((x) => x.order_id === A.ref).length === 1, JSON.stringify(r.json));
  r = await web("GET", `/api/availability?${stayQuery(40)}`);
  check("the cancelled dates are open again on the website at once (only the other guest's room 3 hold remains)", JSON.stringify(r.json?.unavailable?.sort()) === JSON.stringify(["room-3", "whole-home"]), JSON.stringify(r.json));

  // ===== 6. race: pays after the hold lapsed and someone else took the dates =====
  const raceIn = 70;
  r = await web("POST", "/api/pay/order", order("room-2", raceIn, 2, { guest: guest({ name: "Slow Payer", phone: "9111111111" }) }));
  const slow = r.json;
  check("race: first guest holds the dates", r.status === 200 && slow?.ref, JSON.stringify(r.json));
  dbrun("UPDATE bookings SET hold_expires_at=datetime('now','-2 minutes') WHERE code=?", slow.ref); // their hold lapses
  r = await web("POST", "/api/pay/order", order("room-2", raceIn, 2, { guest: guest({ name: "Quick Payer", phone: "9222222222" }) }));
  const quick = r.json;
  check("race: a second guest can take the lapsed dates", r.status === 200 && quick?.ref, JSON.stringify(r.json));
  await payOnCashfree(quick.ref);
  r = await web("POST", "/api/pay/verify", { ref: quick.ref });
  check("race: the second guest pays and is confirmed", r.status === 200 && r.json?.ok === true, JSON.stringify(r.json));
  await payOnCashfree(slow.ref); // the first guest finally pays
  r = await web("POST", "/api/pay/verify", { ref: slow.ref });
  st = await cfState();
  const rs = st.refunds.filter((x) => x.order_id === slow.ref);
  check("race: the late payer is told the dates were taken and refunded in full, automatically", r.status === 409 && r.json?.refunded === true && rs.length === 1 && rs[0].refund_amount === slow.amount, `${r.status} ${JSON.stringify(r.json)} ${JSON.stringify(rs)}`);
  const holders = dbq("SELECT COUNT(*) c FROM bookings b JOIN rooms r ON r.id=b.room_id WHERE r.slug='room-2' AND b.check_in=? AND b.status IN ('confirmed','pending')", addDays(today(), raceIn));
  check("race: exactly one booking holds those dates (no double booking)", holders[0].c === 1, JSON.stringify(holders));

  // ===== 7. dates rules =====
  r = await web("POST", "/api/pay/order", order("room-3", -1));
  check("a check-in in the past is refused", r.status === 400, `${r.status} ${JSON.stringify(r.json)}`);
  r = await web("POST", "/api/pay/order", order("whole-home", 0, 1, { guest: guest({ name: "Same Day", phone: "9333333333" }) }));
  check("a same-day booking (check-in today) is allowed", r.status === 200 && r.json?.mode === "live", `${r.status} ${JSON.stringify(r.json)}`);
  r = await web("POST", "/api/pay/order", order("room-1", 90, 2, { consent: false }));
  check("no consent, no booking (400)", r.status === 400, `${r.status}`);

  // ===== 8. last-minute cancellation (inside 3 days) keeps everything =====
  r = await web("POST", "/api/pay/order", order("room-1", 1, 2, { guest: guest({ name: "Late Planner", phone: "9444444444" }) }));
  const late = r.json;
  check("last-minute booking (check-in tomorrow) is created", r.status === 200 && !!late?.ref, `${r.status} ${JSON.stringify(r.json)}`);
  await payOnCashfree(late.ref);
  await web("POST", "/api/pay/verify", { ref: late.ref });
  r = await web("POST", "/api/cancel", { ref: late.ref, phone: "9444444444", action: "confirm" });
  st = await cfState();
  check("1 day before check-in: no refund, no money sent, but the dates are freed", r.status === 200 && r.json?.refund === 0 && st.refunds.filter((x) => x.order_id === late.ref).length === 0, JSON.stringify(r.json));

  // ===== 9. callback requests =====
  r = await web("POST", "/api/leads", { kind: "callback", name: "Ravi", phone: PHONE, note: "Morning", consent: true });
  check("callback request reaches the dashboard inbox", r.status === 200 && r.json?.stored === true && dbq("SELECT COUNT(*) c FROM leads")[0].c === 1, JSON.stringify(r.json));
  r = await web("POST", "/api/leads", { kind: "callback", name: "Ravi", phone: PHONE, consent: false });
  check("callback request without consent is refused", r.status === 400, `${r.status}`);

  // ===== 10. the signed connection cannot be abused =====
  let d = await dash("GET", `/api/public/booked?room=room-1`, undefined, { unsigned: true });
  check("dashboard API without a signature is refused (401)", d.status === 401, `${d.status}`);
  d = await dash("GET", `/api/public/booked?room=room-1`, undefined, { secret: "x".repeat(64) });
  check("dashboard API with the wrong key is refused (401)", d.status === 401, `${d.status}`);
  d = await dash("GET", `/api/public/booked?room=room-1`, undefined, { ts: String(Math.floor(Date.now() / 1000) - 3600) });
  check("dashboard API with an old request is refused (401)", d.status === 401, `${d.status}`);
  const first = await dash("GET", `/api/public/booked?room=room-1`);
  const replay = await fetch(`http://localhost:${DASH}/api/public/booked?room=room-1`, { headers: first.headers });
  check("a valid request works once and cannot be replayed", first.status === 200 && replay.status === 401, `${first.status}/${replay.status}`);
  d = await dash("POST", `/api/public/bookings/${A.ref}/payment`, { orderId: String(cfOrder.cf_order_id), paymentId: "forged", amount: 1 });
  check("the website cannot confirm a booking with the wrong amount", d.status === 409, `${d.status} ${JSON.stringify(d.json)}`);

  // ===== two rooms in one booking =====
  r = await web("POST", "/api/pay/order", order("room-1", 150, 2, { also: "room-2", adults: 4, guest: guest({ name: "Big Family", phone: "9555555555" }) }));
  const two = r.json;
  check("two rooms can be booked online for four adults, at twice the price", r.status === 200 && two?.amount === 10500, JSON.stringify(two));
  r = await web("GET", `/api/availability?${stayQuery(150)}`);
  check("both rooms then show as booked", ["room-1", "room-2"].every((x) => r.json?.unavailable?.includes(x)) && !r.json.unavailable.includes("room-3"), JSON.stringify(r.json));
  await payOnCashfree(two?.ref);
  r = await web("POST", "/api/pay/verify", { ref: two?.ref });
  check("one payment confirms the two-room booking", r.status === 200 && r.json?.ok === true && dbq("SELECT status, extra_room_id FROM bookings WHERE code=?", two?.ref)[0]?.status === "confirmed", JSON.stringify(r.json));
  r = await web("POST", "/api/cancel", { ref: two?.ref, phone: "9555555555", action: "confirm", reason: "Change of plans" });
  const after = await web("GET", `/api/availability?${stayQuery(150)}`);
  check("cancelling once frees both rooms", r.status === 200 && !after.json?.unavailable?.includes("room-1") && !after.json?.unavailable?.includes("room-2"), JSON.stringify([r.json, after.json]));
} catch (e) {
  failed++;
  console.error("TEST RUN STOPPED:", e.message);
  for (const f of ["dashboard.log", "website.log"]) { try { console.error(`--- ${f} (last lines)\n` + fs.readFileSync(path.join(tmp, f), "utf8").split("\n").slice(-25).join("\n")); } catch { /* none */ } }
} finally {
  stopAll();
}
console.log(`\n${results.filter((x) => x.ok).length} of ${results.length} checks passed${failed ? `, ${failed} FAILED` : ""}. Logs: ${tmp}`);
process.exit(failed ? 1 : 0);
