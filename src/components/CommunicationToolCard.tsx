"use client";

import { track } from "@/lib/analytics";

/** The tool itself is an offline static page; only the outbound, consent-controlled intent is tracked. */
export function CommunicationToolCard() {
  return (
    <section className="card" aria-labelledby="communication-tool-title" style={{ background: "var(--brand-soft)", marginTop: 24 }}>
      <p style={{ fontSize: 12, color: "var(--brand)", fontWeight: 700, marginBottom: 4 }}>ミツケの実験室・無料</p>
      <h2 id="communication-tool-title" className="section-title">伝え方の翻訳室（ベータ版）</h2>
      <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 16 }}>
        同じ指示を図解・手順・具体例など6通りの形に整えて、相手と一緒に比べられます。入力内容は外部へ送信しません。
      </p>
      <a className="primary-btn" href="/communication-tool.html" referrerPolicy="no-referrer" onClick={() => track({ name: "communication_tool_open" })}>
        無料ツールを開く →
      </a>
    </section>
  );
}
