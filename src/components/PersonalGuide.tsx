"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ConsultationGuide } from "./ConsultationGuide";
import { track } from "@/lib/analytics";
import { useConsent } from "@/lib/consent";
import { GA_ID } from "@/lib/monetize-config";
import { AFFECTIONS, buildGuide, COGNITIVE_OPTIONS, EMPTY_PROFILE, GUIDE_PATH, guideText, hasProfile, pairPrompt, pairGuideText, PERSONALITY_TYPES, type GuideProfile, type Personality } from "@/lib/personal-guide";

function ProfileForm({label, profile, onChange}: {label:string;profile:GuideProfile;onChange:(p:GuideProfile)=>void}) {
  return <fieldset className="guide-profile card">
    <legend>{label}</legend>
    <label className="guide-field">認知特性（わかる人だけ）
      <select value={profile.cognitive} onChange={e=>onChange({...profile,cognitive:e.target.value as GuideProfile["cognitive"]})}>
        <option value="">未選択・わからない</option>{COGNITIVE_OPTIONS.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
      </select>
    </label>
    <label className="guide-field">性格の16タイプ（自己申告・任意）
      <select value={profile.personality} onChange={e=>onChange({...profile,personality:e.target.value as Personality|""})}>
        <option value="">未選択・わからない</option>{PERSONALITY_TYPES.map(t=><option key={t}>{t}</option>)}
      </select>
    </label>
    <fieldset className="guide-affection">
      <legend>うれしい愛情表現（複数選択可・任意）</legend>
      {AFFECTIONS.map(a=><label key={a.id} className="guide-choice"><input type="checkbox" checked={profile.affection.includes(a.id)} onChange={e=>onChange({...profile,affection:e.target.checked?[...profile.affection,a.id]:profile.affection.filter(x=>x!==a.id)})}/><span>{a.label}</span></label>)}
    </fieldset>
  </fieldset>;
}

export function PersonalGuide() {
  const [me,setMe]=useState<GuideProfile>(EMPTY_PROFILE);
  const [other,setOther]=useState<GuideProfile>(EMPTY_PROFILE);
  const [two,setTwo]=useState(false);
  const [result,setResult]=useState<{me:GuideProfile;other:GuideProfile|null}|null>(null);
  const [copyStatus,setCopyStatus]=useState("");
  const [copyFallback,setCopyFallback]=useState("");
  const counted=useRef(false);
  const consultationCounted=useRef(false);
  const resultRef=useRef<HTMLElement>(null);
  const consent=useConsent();
  const record=(name:"personal_guide_complete"|"personal_guide_copy"|"personal_guide_share"|"personal_guide_quiz_click"|"consultation_guide_generate"|"consultation_guide_copy")=>{
    if(consent==="granted" && GA_ID) track({name});
  };
  function recordConsultationGeneration() {
    if(consent==="granted" && GA_ID && !consultationCounted.current){
      record("consultation_guide_generate");
      consultationCounted.current=true;
    }
  }
  function create() {
    if(!hasProfile(me) || (two && !hasProfile(other))) return;
    setResult({me,other:two?other:null});setCopyStatus("");setCopyFallback("");
    if(!counted.current){record("personal_guide_complete");counted.current=true;}
    requestAnimationFrame(()=>resultRef.current?.scrollIntoView({behavior:"auto",block:"start"}));
  }
  async function copy(text:string,name:"personal_guide_copy"|"personal_guide_share") {
    setCopyFallback("");
    try {await navigator.clipboard.writeText(text);setCopyStatus("コピーしました。送りたい相手にだけ、ご自身で共有してください。");record(name);}
    catch {setCopyFallback(text);setCopyStatus("自動コピーできませんでした。下の文章を選択してコピーできます。");}
  }
  const a=result?buildGuide(result.me):[];
  const b=result?.other?buildGuide(result.other):null;
  return <article className="guide-page fadein">
    <header className="guide-hero">
      <p className="eyebrow">ミツケの実践室・無料ベータ</p>
      <h1>自分と相手の<br/>取扱説明書</h1>
      <p>覚え方、考え方、うれしい愛情表現。違いをきっかけに、学び方や伝え方を一緒に考えよう。</p>
      <p className="guide-small">診断を受けなくても作れます。各項目は任意で、結果は能力・適職・相性を判定するものではありません。</p>
      <a href="#consultation" className="secondary-btn guide-wide">プロフィール不要：相談のすれ違いを解く実践編へ ↓</a>
    </header>
    <div className="guide-mode" role="group" aria-label="作る説明書">
      <button type="button" aria-pressed={!two} onClick={()=>{setTwo(false);setOther(EMPTY_PROFILE);setResult(null);setCopyFallback("");setCopyStatus("")}}>自分だけ</button>
      <button type="button" aria-pressed={two} onClick={()=>{setTwo(true);setResult(null);setCopyFallback("");setCopyStatus("")}}>二人で比べる</button>
    </div>
    <p className="guide-small">16タイプは、本人がすでに知っている場合だけ選んでください。これは公式MBTI®の検査ではありません。愛情表現は一つに決める必要はありません。相手の項目は本人と一緒に選び、推測で決めつけないでください。</p>
    <ProfileForm label="01 自分の好み" profile={me} onChange={p=>{setMe(p);setResult(null);setCopyFallback("");setCopyStatus("")}}/>
    {two&&<ProfileForm label="02 相手の好み（本人に確認）" profile={other} onChange={p=>{setOther(p);setResult(null);setCopyFallback("");setCopyStatus("")}}/>}
    <button className="primary-btn guide-wide" type="button" disabled={!hasProfile(me)||(two&&!hasProfile(other))} onClick={create}>取扱説明書を作る →</button>
    <p className="guide-small">入力内容はこの画面にある間だけ保持し、サーバー送信・保存・URLへの埋め込みはしません。アクセス解析に同意した場合も利用操作のみ計測します。</p>
    <section ref={resultRef} aria-live="polite" aria-label="取扱説明書の結果" className="guide-results">
      {result&&<><header className="guide-result-header"><p className="eyebrow">試して、合うものを残す</p><h2>{result.other?"ふたりの取扱説明書":"わたしの取扱説明書"}</h2><p>すべてが当てはまるとは限りません。まず一つ選び、実際に試したら言葉を変えてみましょう。</p></header>
      {a.map((x,i)=><section className="card guide-scene" key={x.scene}><h3><span>0{i+1}</span> {x.scene}</h3>
        <div className="guide-person"><strong>自分が試したい工夫</strong><p>{x.suggestion}</p>{x.affection.length>0&&<><strong>うれしい関わり方の例</strong><ul>{x.affection.map(y=><li key={y}>{y}</li>)}</ul></>}</div>
        {b&&<div className="guide-person"><strong>相手に確認しながら試す工夫</strong><p>{b[i].suggestion}</p>{b[i].affection.length>0&&<><strong>相手がうれしい関わり方の例</strong><ul>{b[i].affection.map(y=><li key={y}>{y}</li>)}</ul></>}</div>}
        {result.other&&<p className="guide-dialogue">一緒に決める：{pairPrompt(result.me,result.other,i)}</p>}
      </section>)}
      <button type="button" className="primary-btn guide-wide" onClick={()=>copy(result.other?pairGuideText(result.me,result.other):guideText(result.me,"わたしの取扱説明書"),"personal_guide_copy")}>説明書の文章をコピー</button>
      <p className="guide-small">コピーした文章には選んだ好みに応じた工夫が含まれます。二人分の場合は相手にも共有の同意を確認してください。</p></>}
    </section>
    <ConsultationGuide me={result?.me} other={result?.other} onGenerated={recordConsultationGeneration} onCopied={()=>{record("personal_guide_copy");record("consultation_guide_copy");}}/>
    <section className="card guide-share"><h2>相手にも試してもらう</h2><p>あなたの入力や結果は含まれない共通のリンクをコピーします。離れた相手とはそれぞれ作って文章を見せ合えます。</p>
      <button type="button" className="secondary-btn guide-wide" onClick={()=>copy(new URL(GUIDE_PATH+"?utm_source=copy&utm_medium=share&utm_campaign=personal_guide",window.location.origin).toString(),"personal_guide_share")}>体験リンクをコピー</button>
      <p role="status" className="guide-small">{copyStatus}</p>{copyFallback&&<textarea aria-label="コピー用テキスト" readOnly value={copyFallback} rows={5}/>}
    </section>
    <section className="card guide-share"><h2>認知特性も知ってみる</h2><p>どんな情報の受け取り方が好みか、30問の無料診断で振り返れます。</p><Link href="/quiz" className="secondary-btn guide-wide" onClick={()=>record("personal_guide_quiz_click")}>認知特性診断へ →</Link></section>
    <details className="guide-small"><summary>この機能について</summary><p>認知特性・性格・愛情表現は別の観点です。組み合わせた助言は検証済みの心理尺度に基づく予測ではなく、日常で試すための例です。MBTI®は商標です。本サイトは公式機関と提携していません。愛情表現の好みが一致すれば関係が良くなると保証するものではありません。</p></details>
  </article>;
}
