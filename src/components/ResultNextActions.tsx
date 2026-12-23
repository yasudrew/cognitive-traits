"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { QuickInvite } from "./pair/QuickInvite";
import { track } from "@/lib/analytics";
import { useConsent } from "@/lib/consent";
import { localePath, type Lang } from "@/lib/i18n";
import { useLastResult } from "@/lib/last-result";
import { PAIR_TEXT } from "@/lib/pair-text";
import { resultRelation } from "@/lib/result-referral";

const noopSubscribe = () => () => {};
const TEXT = {
  ja: {
    title: "あなた自身の認知特性も調べてみませんか？",
    lead: "30問・無料。覚え方や情報の受け取り方の傾向を振り返ることができます。",
    solo: "自分の無料診断を始める",
    compare: "この結果と比べるために診断する",
    compareSaved: "前回の保存結果と比べる",
    optional: "2人の違いを比べてみる（任意）",
    noJudgment: "相性の良し悪しや能力を判定するものではありません。",
  },
  en: {
    title: "Curious about your own cognitive style?",
    lead: "30 questions, free of charge. Reflect on how you remember and take in information.",
    solo: "Start my free assessment",
    compare: "Take the assessment to compare",
    compareSaved: "Compare my previous saved result",
    optional: "Explore your differences (optional)",
    noJudgment: "This does not judge compatibility or ability.",
  },
} as const;

export function ResultNextActions({ lang, resultCode, inviteUrl }: { lang: Lang; resultCode: string; inviteUrl: string }) {
  const t = TEXT[lang];
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const saved = useLastResult();
  const consent = useConsent();
  const relation = resultRelation(resultCode, saved);
  const savedCode = saved?.split("?")[0] ?? null;
  const ref = useRef<HTMLElement>(null);
  const seen = useRef(false);

  useEffect(() => {
    if (!ready || consent !== "granted" || relation === "saved_match" || seen.current || !ref.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting) || seen.current) return;
      seen.current = true;
      // Only whether a matching stored response exists, never the actual result.
      track({ name: "result_referral_view", context: relation });
      observer.disconnect();
    }, { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ready, relation, consent]);

  if (relation === "saved_match") return <QuickInvite lang={lang} inviteUrl={inviteUrl} />;

  return (
    <section ref={ref} className="card result-next-actions" aria-labelledby="result-next-title">
      <h2 id="result-next-title" className="section-title">{t.title}</h2>
      <p>{t.lead}</p>
      <Link className="primary-btn" href={localePath(lang, "/quiz")} data-result-referral-action="solo_start">
        {t.solo} <span aria-hidden="true">→</span>
      </Link>
      <div className="result-next-compare">
        <h3>{t.optional}</h3>
        <p>{PAIR_TEXT[lang].comparisonPrivacy} {t.noJudgment}</p>
        <div className="result-next-buttons">
          <Link className="secondary-btn" href={localePath(lang, `/quiz?pair=${resultCode}`)} data-result-referral-action="compare_start">
            {t.compare}
          </Link>
          {relation === "saved_different" && savedCode && (
            <Link className="secondary-btn" href={localePath(lang, `/pair/${resultCode}/${savedCode}`)} data-result-referral-action="compare_existing">
              {t.compareSaved}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
