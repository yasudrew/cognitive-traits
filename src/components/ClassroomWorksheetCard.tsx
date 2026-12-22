"use client";

import { track } from "@/lib/analytics";

export function ClassroomWorksheetCard() {
  return (
    <section className="card" aria-labelledby="classroom-worksheet-title" style={{ background: "var(--brand-soft)", marginBottom: 24 }}>
      <h2 id="classroom-worksheet-title" className="section-title">無料の授業用ワークシート</h2>
      <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 16 }}>
        A4の生徒用ワークシートと先生用の進行シートの2枚組です。診断を受けなくても参加でき、印刷やPDF保存に対応しています。
      </p>
      <a className="primary-btn" href="/classroom-worksheet.html" onClick={() => track({ name: "worksheet_open" })}>
        ワークシートを開く →
      </a>
    </section>
  );
}
