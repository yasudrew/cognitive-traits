import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { languageSwitch } from "../src/lib/i18n.ts";

test("Japanese-only paths link explicitly to the English home instead of a 404", () => {
  for (const path of ["/articles", "/articles/memory-style-comparison", "/ja/articles/teachers-guide", "/practice/", "/practice-lab", "/personal-guide", "/sns"]) {
    assert.deepEqual(languageSwitch("ja", path), {lang:"en",href:"/en",label:"English home"},path);
  }
});
test("existing bilingual routes preserve the current page", () => {
  for (const path of ["/types/radio","/mini-experience","/about","/quiz","/r/example","/pair/example/other","/challenge"]) {
    assert.deepEqual(languageSwitch("ja", "/ja"+path), {lang:"en",href:"/en"+path,label:"English"});
    assert.deepEqual(languageSwitch("en", "/en"+path), {lang:"ja",href:path,label:"日本語"});
  }
  assert.equal(languageSwitch("ja","/").href,"/en");
  assert.equal(languageSwitch("en","/en").href,"/");
});
test("manual article ad pilot excludes every other article including teacher guide", () => {
  const page = readFileSync("src/app/[lang]/articles/[slug]/page.tsx", "utf8");
  assert.equal((page.match(/<AdSlot\b/g)||[]).length,1);
  assert.match(page,/a\.slug === "memory-style-comparison" && <AdSlot/);
});
