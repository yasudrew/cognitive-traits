import assert from "node:assert/strict";
import { test } from "node:test";
import { resultRelation, isResultReferralAction } from "../src/lib/result-referral.ts";
import { track } from "../src/lib/analytics.ts";

const A = "2aaaaaaaaaaaaaaa";
const B = "2yyyyyyyyyyyyyyy";

test("result relation is a browser-saved equality hint, never an identity claim", () => {
  assert.equal(resultRelation(A, null), "no_saved");
  assert.equal(resultRelation(A, A), "saved_match");
  assert.equal(resultRelation(A, A + "?x=challenge"), "saved_match");
  assert.equal(resultRelation(A, B), "saved_different");
  assert.equal(resultRelation(A, B + "?x=challenge"), "saved_different");
});

test("only known action labels pass the referral event allowlist", () => {
  assert.equal(isResultReferralAction("solo_start"), true);
  assert.equal(isResultReferralAction("compare_start"), true);
  assert.equal(isResultReferralAction("compare_existing"), true);
  assert.equal(isResultReferralAction(A), false);
  assert.equal(isResultReferralAction(null), false);
  assert.equal(isResultReferralAction("https://example.com/r/" + B), false);
});

test("referral view and CTA carry only coarse labels and redacted URLs", () => {
  const calls = [];
  globalThis.window = {
    location: { href: "https://example.com/r/" + A + "?x=private&utm_source=copy&utm_medium=share", origin: "https://example.com" },
    gtag: (...args) => calls.push(args),
  };
  globalThis.document = { referrer: "https://example.com/pair/" + A + "/" + B };
  try {
    track({ name: "result_referral_view", context: "no_saved" });
    track({ name: "result_referral_action", action: "compare_existing" });
    const ctx = { page_location: "https://example.com/r/[code]?utm_source=copy&utm_medium=share", page_referrer: "https://example.com/pair/[a]/[b]" };
    assert.deepEqual(calls, [
      ["event", "result_referral_view", { context: "no_saved", ...ctx }],
      ["event", "result_referral_action", { action: "compare_existing", ...ctx }],
    ]);
    assert.equal(JSON.stringify(calls).includes(A), false);
    assert.equal(JSON.stringify(calls).includes(B), false);
  } finally { delete globalThis.window; delete globalThis.document; }
});
