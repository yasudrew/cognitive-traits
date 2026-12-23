"use client";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { useConsent } from "@/lib/consent";
import { GA_ID } from "@/lib/monetize-config";
import { practiceResourceEvent } from "@/lib/practice-hub";
import { PRACTICE_LAB_NOTE_URL, PRACTICE_LAB_PATH, PRACTICE_LAB_PRICE, labPurchaseUrl } from "@/lib/practice-lab";
export function PracticeLabPreviewLink() {
  const consent = useConsent();
  return <Link href={PRACTICE_LAB_PATH} referrerPolicy="no-referrer" className="secondary-btn" onClick={() => {
    const event = practiceResourceEvent("lab_preview", consent === "granted" && Boolean(GA_ID));
    if (event) track(event);
  }}>14日間の実践ラボの詳細を見る →</Link>;
}
export function PracticeLabPurchase() {
  const consent = useConsent();
  const href = labPurchaseUrl(PRACTICE_LAB_NOTE_URL);
  if (!href) return <div role="status" className="card" style={{background:"var(--brand-soft)"}}><strong>販売準備中です</strong><p style={{fontSize:14, marginTop:8}}>現在、購入することはできません。下の無料体験や実践ノートからお試しください。</p><Link href="/practice#practice-interest-title" className="secondary-btn" style={{marginTop:12}}>関心のあるテーマを回答する</Link></div>;
  return <div className="card" style={{background:"var(--brand-soft)"}}><p style={{fontSize:14}}>買い切り・noteで販売</p><p style={{fontSize:28,fontWeight:750}}>{PRACTICE_LAB_PRICE.toLocaleString("ja-JP")}円</p><a href={href} referrerPolicy="no-referrer" rel="noopener noreferrer" className="primary-btn" style={{marginTop:12}} onClick={() => {
    const event = practiceResourceEvent("lab_purchase", consent === "granted" && Boolean(GA_ID));
    if (event) track(event);
  }}>noteで購入内容を確認する →</a><p style={{fontSize:12,marginTop:12,color:"var(--muted)"}}>決済はnote上で行います。購入後、有料記事内から教材ZIPをダウンロードできます。動作環境・販売条件はnoteをご確認ください。</p></div>;
}
