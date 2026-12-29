import test from "node:test";
import assert from "node:assert/strict";
import { clientIp } from "../src/lib/rate-limit";

const ip = (headers: Record<string, string>) => clientIp(new Request("http://x", { headers }));

test("off Vercel, headers a visitor can fake are ignored", () => {
  delete process.env.VERCEL;
  assert.equal(ip({ "x-vercel-forwarded-for": "1.1.1.1", "x-real-ip": "2.2.2.2", "x-forwarded-for": "3.3.3.3, 4.4.4.4" }), "4.4.4.4");
});

test("on Vercel its own header is used", () => {
  process.env.VERCEL = "1";
  assert.equal(ip({ "x-vercel-forwarded-for": "1.1.1.1", "x-forwarded-for": "4.4.4.4" }), "1.1.1.1");
});
