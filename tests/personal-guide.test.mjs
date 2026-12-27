import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildGuide,guideText,pairPrompt,hasProfile,EMPTY_PROFILE,COGNITIVE_OPTIONS,PERSONALITY_TYPES,AFFECTIONS,SCENES} from "../src/lib/personal-guide.ts";
test("all six x sixteen combinations produce four concrete scene suggestions",()=>{
  for(const {id} of COGNITIVE_OPTIONS) for(const personality of PERSONALITY_TYPES) {
    const p={cognitive:id,personality,affection:[]};
    const g=buildGuide(p);
    assert.deepEqual(g.map(v=>v.scene),SCENES);
    assert(g.every(v=>v.suggestion.length>20&&!v.suggestion.includes("undefined")));
  }
});
test("each of sixteen types changes the guidance, optional axes remain usable",()=>{
  assert.equal(new Set(PERSONALITY_TYPES.map(personality=>guideText({cognitive:"camera",personality,affection:[]},"test"))).size,16);
  assert.equal(hasProfile(EMPTY_PROFILE),false);
  assert.equal(hasProfile({...EMPTY_PROFILE,cognitive:"camera"}),true);
  assert.equal(hasProfile({...EMPTY_PROFILE,personality:"INFP"}),true);
  assert.equal(hasProfile({...EMPTY_PROFILE,affection:["time"]}),true);
});
test("multiple affection preferences and consent to touch remain explicit",()=>{
  const g=buildGuide({...EMPTY_PROFILE,affection:AFFECTIONS.map(v=>v.id)});
  assert.equal(g[3].affection.length,5);
  assert(g[3].affection.some(v=>v.includes("望んでいるか確認")));
  assert(g.slice(0,3).every(v=>v.affection.length===0));
});
test("pair guidance responds to differences and overlap, without scores",()=>{
  const a={cognitive:"camera",personality:"INFP",affection:["time"]};
  const b={cognitive:"radio",personality:"ESTJ",affection:["time","words"]};
  assert.match(pairPrompt(a,b,3),/一緒に過ごす時間/);
  assert.match(pairPrompt(a,{...b,affection:["words"]},3),/異なります/);
  assert.match(pairPrompt(a,b,2),/考える時間/);
});
test("no storage, external form or type data in tracking or sharing",()=>{
  const c=readFileSync(new URL("../src/components/PersonalGuide.tsx",import.meta.url),"utf8");
  assert.doesNotMatch(c,/\bfetch\(|localStorage|sessionStorage|<form\b/);
  assert.match(c,/track\(\{name\}\)/);
  assert.match(c,/consent==="granted" && GA_ID/);
  assert.match(c,/GUIDE_PATH\+"\?utm_source=copy&utm_medium=share&utm_campaign=personal_guide"/);
});
