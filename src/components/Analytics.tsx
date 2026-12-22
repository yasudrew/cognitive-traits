"use client";

import Script from "next/script";
import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useConsent } from "@/lib/consent";
import { ADSENSE_CLIENT, GA_ID } from "@/lib/monetize-config";
import { INTERNAL_TRAFFIC_KEY, currentAnalyticsContext, type PageAnalyticsContext } from "@/lib/analytics";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  ctAnalyticsPage?: PageAnalyticsContext;
  ctAnalyticsRoute?: string;
  ctAnalyticsInitialized?: boolean;
};

/** Manual SPA pageviews. GA4 property must disable history-based pageviews and outbound clicks. */
function PageAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const route = pathname + (searchParams.size ? `?${searchParams.toString()}` : "");
  useEffect(() => {
    if (!GA_ID) return;
    const w = window as AnalyticsWindow;
    const current = currentAnalyticsContext();
    if (!current) return;
    let internal = false;
    const q = new URLSearchParams(window.location.search).get("internal");
    try {
      if (q === "1") localStorage.setItem(INTERNAL_TRAFFIC_KEY, "1");
      if (q === "0") localStorage.removeItem(INTERNAL_TRAFFIC_KEY);
      internal = localStorage.getItem(INTERNAL_TRAFFIC_KEY) === "1";
    } catch { internal = q === "1"; }
    // Store only normalized URLs; raw route is kept in component state, not as a GA parameter.
    const next = { ...current };
    const traffic = internal ? { traffic_type: "internal" } : {};
    w.dataLayer ??= [];
    if (!w.gtag) {
      // Google's tag snippet queues the Arguments object, not a spread call.
      // eslint-disable-next-line prefer-rest-params
      w.gtag = function () { w.dataLayer!.push(arguments); };
    }
    const g = w.gtag;
    if (!w.ctAnalyticsInitialized) {
      g("js", new Date());
      g("config", GA_ID, { send_page_view: false, ...next, ...traffic });
      w.ctAnalyticsInitialized = true;
    }
    g("set", { ...next, traffic_type: internal ? "internal" : "" });
    w.ctAnalyticsPage = next;
    // Store this route only locally to avoid duplicate pageviews from React remounts.
    // Use the sanitized URL rather than the raw URL: different private codes with the same route may be counted as one view.
    if (w.ctAnalyticsRoute === next.page_location) return;
    w.ctAnalyticsRoute = next.page_location;
    g("event", "page_view", { ...next, ...traffic, page_title: document.title });
  }, [route]);
  return null;
}

/** GA4 は同意後だけ読み込む。AdSense の既存動作は維持する。 */
export function Analytics() {
  const consent = useConsent();
  return (
    <>
      {GA_ID && consent === "granted" && (
        <>
          <Suspense fallback={null}><PageAnalytics /></Suspense>
          <Script id="ga" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        </>
      )}
      {ADSENSE_CLIENT && (
        <Script
          id="adsense"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      )}
    </>
  );
}
