"use client";

import { useState } from "react";
import { track, withShareUtm } from "@/lib/analytics";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  ja: { heading: "身近な人と、受け取り方を比べてみる", lead: "友だちや家族に招待リンクを送ると、お互いへの伝え方のヒントが見つかります。", copy: "招待リンクをコピー", copied: "招待リンクをコピーしました", failed: "コピーできませんでした。下のリンクから共有方法を選べます。", more: "ほかの招待方法を見る" },
  en: { heading: "Compare how you and someone close to you take in information", lead: "Send an invite to a friend or family member to discover ways to communicate with each other.", copy: "Copy invite link", copied: "Invite link copied", failed: "Couldn't copy. Choose another sharing method below.", more: "Other ways to invite" },
} as const;

export function QuickInvite({ lang, inviteUrl }: { lang: Lang; inviteUrl: string }) {
  const t = TEXT[lang];
  const [status, setStatus] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(withShareUtm(inviteUrl, "copy", "invite"));
      track({ name: "share", method: "copy", context: "invite" });
      track({ name: "invite_cta_click", action: "copy" });
      setStatus(t.copied);
    } catch {
      setStatus(t.failed);
    }
  };
  return (
    <section className="card" aria-labelledby="quick-invite-title" style={{ background: "var(--brand-soft)" }}>
      <h2 id="quick-invite-title" className="section-title">{t.heading}</h2>
      <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 16 }}>{t.lead}</p>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <button type="button" className="primary-btn" onClick={copy}>{t.copy}</button>
        <a href="#invite-share" className="text-link" onClick={() => track({ name: "invite_cta_click", action: "details" })}>{t.more}</a>
      </div>
      {status && <p role="status" style={{ fontSize: 13, marginTop: 8 }}>{status}</p>}
    </section>
  );
}
