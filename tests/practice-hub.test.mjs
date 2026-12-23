import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PRACTICE_CARDS,
  PRACTICE_RESOURCES,
  PRACTICE_THEMES,
  practiceInterestEvent,
  practiceResourceEvent,
} from "../src/lib/practice-hub.ts";
import { track } from "../src/lib/analytics.ts";

test("each of six exercises and seven-day resource resolves to real existing workbook markup", () => {
  const workbook = readFileSync(new URL("../public/practice-workbook.html", import.meta.url), "utf8");
  assert.equal(PRACTICE_CARDS.length, 6);
  for (const card of PRACTICE_CARDS) {
    const anchor = card.href.split("#")[1];
    assert(workbook.includes(`id="${anchor}"`));
  }
  assert(workbook.includes('id="seven-day"'));
  assert.doesNotMatch(workbook, /<form\b|fetch\s*\(|XMLHttpRequest|localStorage|gtag\s*\(/);
});

test("interest/resource event allowlists reject denied consent, crafted values, URLs and result codes", () => {
  for (const { id } of PRACTICE_THEMES) {
    assert.equal(practiceInterestEvent(id, false), null);
    assert.deepEqual(practiceInterestEvent(id, true), { name: "practice_interest_submit", theme: id });
  }
  for (const resource of PRACTICE_RESOURCES) {
    assert.equal(practiceResourceEvent(resource, false), null);
    assert.deepEqual(practiceResourceEvent(resource, true), { name: "practice_resource_open", resource });
  }
  for (const bad of ["https://example.com/r/private", "2abcdefghijklmno", "", undefined, { id: "work" }]) {
    assert.equal(practiceResourceEvent(bad, true), null);
    assert.equal(practiceInterestEvent(bad, true), null);
  }
});

test("practice events pass through the existing URL sanitizer; no private data/answer fields", () => {
  const calls = [];
  globalThis.window = {
    location: { href: "https://example.com/practice?token=private-value&utm_source=note", origin: "https://example.com" },
    gtag: (...args) => calls.push(args),
  };
  globalThis.document = { referrer: "https://example.com/r/2abcdefghijklmno?token=private-value" };
  try {
    track(practiceInterestEvent("learning", true));
    track(practiceResourceEvent("card_01", true));
    assert.deepEqual(calls, [
      ["event", "practice_interest_submit", { theme: "learning", page_location: "https://example.com/practice?utm_source=note", page_referrer: "https://example.com/r/[code]" }],
      ["event", "practice_resource_open", { resource: "card_01", page_location: "https://example.com/practice?utm_source=note", page_referrer: "https://example.com/r/[code]" }],
    ]);
  } finally { delete globalThis.window; delete globalThis.document; }
});

test("feedback has no native form submission or personal-input fields", () => {
  const component = readFileSync(new URL("../src/components/PracticeHub.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(component, /<form\b|type="submit"|type="text"|type="email"|<textarea\b|localStorage|sessionStorage/);
  assert.match(component, /consent === "granted" && Boolean\(GA_ID\)/);
  assert.match(component, /finished\.current/);
  assert.match(component, /有料版を含む/);
  assert.match(component, /現在は販売していません/);
  assert.match(component, /購入の申込み・予約・有料契約ではありません/);
});
