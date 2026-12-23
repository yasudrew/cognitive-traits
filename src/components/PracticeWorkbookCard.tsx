"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";

export function PracticeWorkbookCard({ context }: { context: "result" | "type_guide" }) {
  return (
    <section className="card" aria-labelledby="practice-workbook-title" style={{ background: "var(--brand-soft)", marginBottom: 24 }}>
      <p className="eyebrow" style={{ marginBottom: 6 }}>ミツケの無料実践ノート</p>
      <h2 id="practice-workbook-title" className="section-title">タイプを知ったら、自分に合う工夫を試してみよう</h2>
      <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 16, lineHeight: 1.8 }}>
        6タイプ別の短いワークと7日間の振り返りシート。自分のタイプ以外も試せます。診断結果の記入は不要です。ブラウザで入力、またはA4で印刷できます。
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <a className="primary-btn" href="/practice-workbook.html" referrerPolicy="no-referrer" onClick={() => track({ name: "practice_workbook_open", context })}>
          無料ワークを開く →
        </a>
        <Link className="secondary-btn" href="/practice" referrerPolicy="no-referrer">困りごとからワークを選ぶ →</Link>
      </div>
    </section>
  );
}
