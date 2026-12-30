"use client";

import { useState } from "react";
import { buildConsultationGuide, consultationProfileHints, consultationText, PACES, REACTIONS, REQUESTS, type ConsultationChoices } from "@/lib/consultation-guide";

import type { GuideProfile } from "@/lib/personal-guide";

type Props = { me?:GuideProfile; other?:GuideProfile|null; onGenerated: ()=>void; onCopied: ()=>void };

export function ConsultationGuide({me,other,onGenerated,onCopied}:Props) {
  const [choices,setChoices]=useState<ConsultationChoices>({request:"listen",reaction:"unknown",pace:"now"});
  const [result,setResult]=useState<ConsultationChoices|null>(null);
  const g=result?buildConsultationGuide(result):null;
  const hints=consultationProfileHints(me,other);
  const [copyStatus,setCopyStatus]=useState("");
  const [fallback,setFallback]=useState("");
  async function copyGuide() {
    if(!result)return;
    const text=[consultationText(result),...(hints.length?["【選んだプロフィールから試す工夫】",...hints]:[])].join("\n");
    setFallback("");
    try {await navigator.clipboard.writeText(text);setCopyStatus("コピーしました。共有する前に内容を確認してください。");onCopied();}
    catch {setFallback(text);setCopyStatus("自動コピーできませんでした。文章を選択してコピーできます。");}
  }
  function setChoice<K extends keyof ConsultationChoices>(key:K,value:ConsultationChoices[K]) {
    setChoices(prev=>({...prev,[key]:value}));setResult(null);setCopyStatus("");setFallback("");
  }
  return <section id="consultation" className="card guide-scene consultation-guide">
    <p className="eyebrow">実践編 01・恋愛と日常の会話</p>
    <h2>相談したいだけなのに、<br/>話がすれ違ってしまう。</h2>
    <p>タイプの組み合わせだけで答えを決めるのではなく、実際の場面に合わせて一緒に試すルールをつくります。パートナー以外の関係でも使えます。上のプロフィール入力や診断は必要ありません。</p>
    <div className="consultation-fields">
      <label className="guide-field">相談するとき、本当は何をしてほしい？
        <select value={choices.request} onChange={e=>setChoice("request",e.target.value as ConsultationChoices["request"])}>
          {REQUESTS.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
      </label>
      <label className="guide-field">よくある相手の反応は？
        <select value={choices.reaction} onChange={e=>setChoice("reaction",e.target.value as ConsultationChoices["reaction"])}>
          {REACTIONS.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
      </label>
      <label className="guide-field">会話しやすいタイミング・方法は？
        <select value={choices.pace} onChange={e=>setChoice("pace",e.target.value as ConsultationChoices["pace"])}>
          {PACES.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
      </label>
      <button type="button" className="primary-btn guide-wide" onClick={()=>{setResult({...choices});onGenerated();}}>この場面の説明書を作る →</button>
    </div>
    {g&&result&&<div className="consultation-result" aria-live="polite">
      <p className="eyebrow">ふたりで試す、相談のルール</p>
      <h3>今回めざすこと</h3><p>{g.goal}</p>
      <h3>01. どうしてすれ違うのか</h3><p>{g.hypothesis}</p>
      <p className="guide-dialogue"><strong>避けたいこと：</strong>{g.avoid}</p>
      <h3>02. 次に使う言葉</h3>
      <div className="guide-person"><strong>相談する側</strong><p>{g.speaker}</p></div>
      <div className="guide-person"><strong>聞く側</strong><p>{g.listener}</p></div>
      <div className="guide-person"><strong>途中で話がずれたら</strong><p>{g.repair}</p></div>
      <p className="guide-dialogue"><strong>話を終えるとき：</strong>{g.next}</p>
      <h3>03. 二人で合意すること</h3><p>{g.agreement}</p>
      <div className="guide-person"><strong>疲れているとき・余裕がないとき</strong><p>{g.pause}</p></div>
      {hints.length>0&&<div className="guide-person"><strong>選んだプロフィールから試してみる工夫</strong><ul>{hints.map(v=><li key={v}>{v}</li>)}</ul></div>}
      <h3>04. 一週間だけ試す</h3>
      <ol>{g.experiment.map(v=><li key={v}>{v}</li>)}</ol>
      <div className="guide-person"><strong>振り返る問い</strong><p>{g.measure}</p><p>日付／試したこと／自分の感想（1〜5）／相手の感想（任意）／次に変えること</p></div>
      <p className="guide-small">{g.note} この提案は試すための例です。相手をタイプで決めつけたり、相性を判定したりするものではありません。</p>
      <button type="button" className="primary-btn guide-wide" onClick={()=>void copyGuide()}>この相談ルールをコピー</button>
      <p role="status" className="guide-small">{copyStatus}</p>{fallback&&<textarea aria-label="コピー用相談ルール" readOnly value={fallback} rows={8}/>}
    </div>}
  </section>;
}
