import { test } from "node:test";
import assert from "node:assert/strict";
import { labPurchaseUrl } from "../src/lib/practice-lab.ts";
import { practiceResourceEvent } from "../src/lib/practice-hub.ts";
test("paid CTA is gated until a verified official note article URL is configured", () => {
  assert.equal(labPurchaseUrl(null), null);
  for (const invalid of [null,"https://note.com/fit_kiwi5347/n/n0001","https://editor.note.com/notes/n0001/edit/","https://note.com/ninchi_type","https://note.com.evil.test/ninchi_type/n/n0001"]) assert.equal(labPurchaseUrl(invalid),null);
  assert.equal(labPurchaseUrl("https://note.com/ninchi_type/n/n0001?private=1#x"),"https://note.com/ninchi_type/n/n0001?utm_source=cognitive_traits&utm_medium=referral&utm_campaign=practice_lab");
});
test("preview and purchase click analytics have only the fixed resource; consent required", () => {
  for (const r of ["lab_preview","lab_purchase"]) { assert.equal(practiceResourceEvent(r,false),null); assert.deepEqual(practiceResourceEvent(r,true),{name:"practice_resource_open",resource:r}); }
});
