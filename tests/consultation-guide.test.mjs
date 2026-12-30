import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildConsultationGuide,consultationProfileHints,consultationText,REQUESTS,REACTIONS,PACES} from "../src/lib/consultation-guide.ts";
test("all 60 combinations have actionable scripts, a repair, a pause and a week experiment",()=>{
  const descriptions=new Set();
  for(const {id:request} of REQUESTS) for(const {id:reaction} of REACTIONS) for(const {id:pace} of PACES) {
    const c={request,reaction,pace};const g=buildConsultationGuide(c);
    assert(g.speaker&&g.listener&&g.repair&&g.pause&&g.measure);
    assert.equal(g.experiment.length,3);
    const t=consultationText(c);
    assert(!t.includes("undefined"));
    descriptions.add(t);
  }
  assert.equal(descriptions.size,60);
});
test("the advice / listen conflict gives a concrete request and repair",()=>{
  const g=buildConsultationGuide({request:"listen",reaction:"advice",pace:"now"});
  assert.match(g.speaker,/解決策より、まず聞いてほしい/);
  assert.match(g.repair,/もう少しだけ/);
  assert.match(g.pause,/戻る|明日/);
});
test("component is local, scenario choices not sent or stored",()=>{
  const c=readFileSync(new URL("../src/components/ConsultationGuide.tsx",import.meta.url),"utf8");
  assert.doesNotMatch(c,/\bfetch\(|localStorage|sessionStorage|track\(|<form\b|URLSearchParams/);
  assert.match(c,/consultationText\(result\)/);
  assert.match(c,/navigator.clipboard.writeText\(text\)/);
});

test("profile hints distinguish actual preference and type hypotheses, including consent",()=>{
 const hints=consultationProfileHints({cognitive:"camera",personality:"INFP",affection:["words"]},{cognitive:"radio",personality:"ESTJ",affection:["touch"]});
 assert(hints.some(v=>v.includes("3つの枠")));
 assert(hints.some(v=>v.includes("声で説明")));
 assert(hints.some(v=>v.includes("タイプで決めず")));
 assert(hints.some(v=>v.includes("具体的に一言")));
 assert(hints.some(v=>v.includes("望まなければ距離を保つ")));
 assert.deepEqual(consultationProfileHints(),[]);
});

test("advice is not treated as the same mismatch when the speaker actually wants solutions",()=>{
 const g=buildConsultationGuide({request:"solve",reaction:"advice",pace:"later"});
 assert.match(g.hypothesis,/相談者も具体策を求めて/);
 assert.match(g.repair,/案を一緒に選びたい/);
 assert(!g.repair.includes("あとで聞きたい"));
});

test("direct consultation link works without a profile and uses separate consented events", () => {
  const component=readFileSync(new URL("../src/components/ConsultationGuide.tsx",import.meta.url),"utf8");
  const parent=readFileSync(new URL("../src/components/PersonalGuide.tsx",import.meta.url),"utf8");
  const analytics=readFileSync(new URL("../src/lib/analytics.ts",import.meta.url),"utf8");
  assert.match(parent,/href="#consultation"/);
  assert.match(component,/id="consultation"/);
  assert.match(component,/setResult\(\{\.\.\.choices\}\);onGenerated\(\)/);
  assert.match(parent,/consent==="granted" && GA_ID && !consultationCounted\.current/);
  assert.match(parent,/record\("consultation_guide_generate"\);\s*consultationCounted\.current=true/);
  assert.match(parent,/onGenerated=\{recordConsultationGeneration\} onCopied=\{\(\)=>\{record\("personal_guide_copy"\);record\("consultation_guide_copy"\);\}\}/);
  assert.match(component,/await navigator\.clipboard\.writeText\(text\);[^\n]+onCopied\(\)/);
  assert.match(analytics,/\{ name: "consultation_guide_generate" \| "consultation_guide_copy" \}/);
  assert.doesNotMatch(component,/\bfetch\(|localStorage|sessionStorage|\btrack\(/);
});
