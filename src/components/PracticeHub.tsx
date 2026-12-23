"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { useConsent } from "@/lib/consent";
import { GA_ID } from "@/lib/monetize-config";
import { PracticeLabPreviewLink } from "@/components/PracticeLabPurchase";
import { PRACTICE_LAB_NOTE_URL } from "@/lib/practice-lab";
import {
  COMMUNICATION_TOOL_PATH,
  PRACTICE_CARDS,
  PRACTICE_THEMES,
  PRACTICE_WORKBOOK_PATH,
  practiceInterestEvent,
  practiceResourceEvent,
  type PracticeResource,
  type PracticeTheme,
} from "@/lib/practice-hub";

function ResourceLink({ href, resource, children, onOpen, secondary = false }: {
  href: string;
  resource: PracticeResource;
  children: ReactNode;
  onOpen: (resource: PracticeResource) => void;
  secondary?: boolean;
}) {
  return (
    <a
      className={secondary ? "secondary-btn" : "primary-btn"}
      referrerPolicy="no-referrer"
      href={href}
      onClick={() => onOpen(resource)}
      style={{ textAlign: "center", whiteSpace: "normal" }}
    >
      {children}
    </a>
  );
}

export function PracticeHub() {
  const consent = useConsent();
  const permitted = consent === "granted" && Boolean(GA_ID);
  const [theme, setTheme] = useState<PracticeTheme | null>(null);
  const [submitted, setSubmitted] = useState<"shared" | "local" | null>(null);
  const finished = useRef(false);

  function open(resource: PracticeResource) {
    const event = practiceResourceEvent(resource, permitted);
    if (event) track(event);
  }

  function submit() {
    if (!theme || finished.current) return;
    finished.current = true;
    const response = practiceInterestEvent(theme, permitted);
    if (response) {
      track(response);
      setSubmitted("shared");
    } else {
      setSubmitted("local");
    }
  }

  return (
    <article className="fadein" style={{ paddingTop: 32, paddingBottom: 24 }}>
      <header className="card" style={{ background: "var(--brand-soft)", padding: 24 }}>
        <p className="eyebrow" style={{ marginBottom: 12 }}>ミツケの実践室・無料</p>
        <div style={{ display: "flex", alignItems: "center", gap: 16, justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 28, lineHeight: 1.4 }}>ちがいを活かす<br />実践ノート</h1>
          <Image src="/mitsuke-avatar.svg" width={88} height={88} alt="" style={{ flexShrink: 0 }} />
        </div>
        <p style={{ marginTop: 12, fontSize: 15 }}>
          仕事、学び直し、日々の暮らし。自分に合う覚え方や伝え方を、小さな実験で見つけてみませんか。
        </p>
        <p style={{ marginTop: 10, fontSize: 13, color: "var(--muted)" }}>
          診断結果がなくてもOK。6つのワークカードと7日間の記録シートは無料で使えます。
        </p>
        <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 10 }}>
          <ResourceLink onOpen={open} href={PRACTICE_WORKBOOK_PATH} resource="workbook">ノート全3ページを開く →</ResourceLink>
          <ResourceLink onOpen={open} href={PRACTICE_WORKBOOK_PATH + "#seven-day"} resource="seven_day" secondary>7日間の記録へ</ResourceLink>
        </div>
      </header>

      <section className="home-section">
        <h2 className="home-h2">まずは、困っている場面から選ぼう</h2>
        <p className="home-lead">自分の診断タイプに限定せず、試したい工夫を1つ選んでください。リンク先は印刷・PDF保存もできます。</p>
        <div className="type-grid">
          {PRACTICE_CARDS.map((card, index) => (
            <a
              className="type-link-card"
              key={card.id}
              href={card.href}
              referrerPolicy="no-referrer"
              onClick={() => open(card.id)}
              style={{ alignItems: "flex-start" }}
            >
              <span aria-hidden="true" style={{ color: "var(--brand)", fontWeight: 700, fontSize: 17, background: "var(--brand-soft)", borderRadius: 8, minWidth: 38, lineHeight: "38px", textAlign: "center" }}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{card.scene}</p>
                <h3 style={{ fontSize: 16, marginTop: 2 }}>{card.title}</h3>
                <p style={{ color: "var(--sub)", fontSize: 13 }}>{card.method}・約{card.minutes}</p>
              </div>
              <span aria-hidden="true" style={{ color: "var(--brand)", alignSelf: "center" }}>›</span>
            </a>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-h2">7日間、少しずつ試す</h2>
        <div className="card">
          <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 16 }}>毎日5〜10分。いつもと違うやり方を使って、覚えやすさと実際に思い出せた内容を分けて観察します。</p>
          <ol style={{ paddingLeft: 22, fontSize: 14, marginBottom: 20, lineHeight: 1.85 }}>
            <li><strong>1〜4日目：</strong>いつもの方法と、別の方法を試す。10分後・翌日に思い出せた内容を振り返る。</li>
            <li><strong>5〜6日目：</strong>仕事や暮らしの実際の場面に、小さな工夫を取り入れる。</li>
            <li><strong>7日目：</strong>役に立った工夫を自分の言葉でまとめ、次に試すことを決める。</li>
          </ol>
          <ResourceLink onOpen={open} href={PRACTICE_WORKBOOK_PATH + "#seven-day"} resource="seven_day">7日間の記録シートを開く →</ResourceLink>
          <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 14 }}>休んだり、順番を変えたりしても大丈夫。記録内容はこのサイトに送信されません。</p>
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-h2">「伝わらない」を工夫したいとき</h2>
        <div className="card">
          <h3 style={{ fontSize: 17, marginBottom: 6 }}>伝え方の翻訳室（ベータ版・無料）</h3>
          <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 16 }}>
            同じ依頼や説明を、図解・手順・具体例・チェック表・話し言葉・短い区切りの6形式で比べられます。
            相手がどの形を使いやすいか、直接確認しながら調整するためのツールです。
          </p>
          <ResourceLink onOpen={open} href={COMMUNICATION_TOOL_PATH} resource="communication_tool" secondary>伝え方の翻訳室を開く →</ResourceLink>
        </div>
      </section>

      <aside className="card" aria-labelledby="practice-interest-title" style={{ marginTop: 48 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: "var(--brand)", marginBottom: 6 }}>大人の方向け・任意のアンケート</p>
        <h2 id="practice-interest-title" className="section-title">もっと試したいワークはありますか？</h2>
        <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 12 }}>
          ミツケでは追加の実践ガイド（有料版を含む）を開発しています。{!PRACTICE_LAB_NOTE_URL && "現在は販売していません。"}関心があるテーマを1つ教えてください。
        </p>
        <div style={{marginBottom:16}}><PracticeLabPreviewLink/></div>
        <div>
          <fieldset disabled={Boolean(submitted)} style={{ border: 0, padding: 0, display: "grid", gap: 8, minWidth: 0 }}>
            <legend className="section-title" style={{ fontSize: 14, marginBottom: 10 }}>どんなテーマに興味がありますか？</legend>
            {PRACTICE_THEMES.map((item) => (
              <label key={item.id} className="type-link-card" style={{ cursor: submitted ? "default" : "pointer", borderColor: theme === item.id ? "var(--brand)" : "var(--border)", background: theme === item.id ? "var(--brand-soft)" : "var(--surface)" }}>
                <input type="radio" name="practice-theme" value={item.id} checked={theme === item.id} onChange={() => setTheme(item.id)} required style={{ accentColor: "var(--brand)", width: 18, height: 18, flexShrink: 0 }} />
                <span>
                  <span style={{ display: "block", fontSize: 15, fontWeight: 700 }}>{item.title}</span>
                  <span style={{ display: "block", fontSize: 13, color: "var(--muted)" }}>{item.detail}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <p id="practice-interest-privacy" style={{ margin: "16px 0", fontSize: 12, color: "var(--muted)" }}>
            アクセス解析に同意している場合のみ、選んだテーマを集計します。メール・氏名・診断結果・ワークの記入内容は送信しません。
              回答は任意で、購入の申込み・予約・有料契約ではありません。
          </p>
          {!submitted && (
            <button
              className="secondary-btn"
              type="button"
              onClick={submit}
              disabled={!theme}
              aria-describedby="practice-interest-privacy"
              style={{ opacity: theme ? 1 : .5, cursor: theme ? "pointer" : "not-allowed" }}
            >
              テーマに回答する
            </button>
          )}
          <p role="status" aria-live="polite" style={{ fontSize: 14, color: "var(--brand)", marginTop: submitted ? 12 : 0 }}>
            {submitted === "shared" && "ご回答ありがとうございます。今後の企画の参考にします。"}
            {submitted === "local" && "選択ありがとうございます。今回はアクセス解析に送信していません。"}
          </p>
        </div>
      </aside>
      <p style={{ padding: "8px 0", fontSize: 12, color: "var(--muted)" }}>
        このノートは自分のやり方を観察するためのものです。医学的・心理学的な診断、能力の測定、効果の保証ではありません。特定のタイプに合うとされる方法が、必ず学習成果を高めるわけではありません。
      </p>
    </article>
  );
}
