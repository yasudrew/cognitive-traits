"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";
import { localePath, type Lang } from "@/lib/i18n";
import { useLastResult } from "@/lib/last-result";
import { PAIR_TEXT } from "@/lib/pair-text";

/** 招待ページのボタン。前回の自分の結果が残っていれば、それで相性を見られるようにする */
export function PairInviteActions({ lang, inviter }: { lang: Lang; inviter: string }) {
  const t = PAIR_TEXT[lang];
  const last = useLastResult()?.split("?")[0] ?? null;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <p style={{ fontSize: 13, color: "var(--sub)", textAlign: "left", maxWidth: 560 }}>{t.comparisonPrivacy}</p>
      <Link className="primary-btn" href={localePath(lang, `/quiz?pair=${inviter}`)} onClick={() => track({ name: "pair_invite_action", action: "start" })}>
        {t.inviteStart}
        <span style={{ marginLeft: 8 }}>→</span>
      </Link>
      {last && last !== inviter && (
        <Link className="secondary-btn" href={localePath(lang, `/pair/${inviter}/${last}`)} onClick={() => track({ name: "pair_invite_action", action: "use_existing" })}>
          {t.inviteUseMine}
        </Link>
      )}
      <Link className="text-link" href={localePath(lang, "/quiz")}>{t.soloStart}</Link>
    </div>
  );
}
