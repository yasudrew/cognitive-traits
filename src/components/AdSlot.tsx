"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { useConsent } from "@/lib/consent";
import type { Lang } from "@/lib/i18n";
import { ADSENSE_CLIENT, ADSENSE_SLOT, ADSENSE_SERVING_ENABLED } from "@/lib/monetize-config";

type AdsQueue = unknown[] & { requestNonPersonalizedAds?: 0 | 1 };

/** AdSense の広告枠。IDが未設定なら何も描画しない */
export function AdSlot({ lang }: { lang: Lang }) {
  const consent = useConsent();
  const pushed = useRef(false);

  useEffect(() => {
    if (!ADSENSE_SERVING_ENABLED || !ADSENSE_CLIENT || !ADSENSE_SLOT || consent !== "granted" || pushed.current) return;
    const w = window as unknown as { adsbygoogle?: AdsQueue };
    const queue: AdsQueue = w.adsbygoogle ?? [];
    // Only run after opt-in, and request non-personalized delivery.
    queue.requestNonPersonalizedAds = 1;
    w.adsbygoogle = queue;
    try {
      queue.push({});
      pushed.current = true;
    } catch (e) {
      console.error("AdSense push failed", e);
    }
  }, [consent]);

  if (!ADSENSE_SERVING_ENABLED || !ADSENSE_CLIENT || !ADSENSE_SLOT || consent !== "granted") return null;
  return (
    <aside className="ad-slot" aria-label={lang === "ja" ? "広告" : "Advertisement"}>
      <Script id="adsense" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} strategy="afterInteractive" crossOrigin="anonymous" />
      <span className="ad-label">{lang === "ja" ? "広告" : "Advertisement"}</span>
      <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={ADSENSE_SLOT} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
