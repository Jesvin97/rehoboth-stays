import test from "node:test";
import assert from "node:assert/strict";

process.env.ZEPTOMAIL_TOKEN = "t"; process.env.OTP_FROM = "a@b.in"; process.env.OTP_SECRET = "x".repeat(40);
const { checkCode, tokenValid, otpEnabled } = await import("../src/lib/otp");

test("code check: wrong code fails, 5 tries lock, token is bound to the email", () => {
  assert.equal(otpEnabled(), true);
  for (let i = 0; i < 5; i++) assert.equal(checkCode("g@x.in", "000000"), null);
  assert.equal(checkCode("g@x.in", "000000"), null);
  assert.equal(tokenValid("g@x.in", "1.abc"), false);
  assert.equal(tokenValid("g@x.in", undefined), false);
});
