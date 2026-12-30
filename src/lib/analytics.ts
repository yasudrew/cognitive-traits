import type { TypeId } from "./content";
import type { ResultReferralAction } from "./result-referral";
import type { PracticeResource, PracticeTheme } from "./practice-hub";

type Gtag = (...args: unknown[]) => void;

/** どこからのシェアか（診断結果／相性診断への招待／相性の結果） */
export type ShareContext = "result" | "invite" | "pair" | "mini_experience";

export type ShareMethod = "x" | "line" | "copy" | "native" | "image";

/** Quiz entry context; never send the invitation code. */
export type QuizContext = "solo" | "invite";
export const QUIZ_MILESTONES = [5, 10, 15, 20, 25] as const;
export type QuizMilestone = (typeof QUIZ_MILESTONES)[number];

/** Result/invite path segments contain answers: normalize explicit tracked links. */
export const analyticsPathname = (path: string): string => {
  const parts = path.split("/");
  const offset = parts[1] === "en" || parts[1] === "ja" ? 2 : 1;
  if (parts[offset] === "r" && parts[offset + 1]) parts[offset + 1] = "[code]";
  if (parts[offset] === "pair" && parts[offset + 1]) {
    parts[offset + 1] = "[a]";
    if (parts[offset + 2]) parts[offset + 2] = "[b]";
  }
  return parts.join("/");
};

/** 結果画面で、どこまで読まれたかを測る区切り（ResultView の id と同じ） */
export const RESULT_SECTIONS = ["profile", "scores", "categories", "guide", "details", "challenge", "share"] as const;
export type ResultSection = (typeof RESULT_SECTIONS)[number];

/** 計測イベント。GA未設定・同意前でも呼んでよい（Consent Mode が送信を制御する） */
export type AnalyticsEvent =
  | { name: "worksheet_open" }
  | { name: "personal_guide_complete" | "personal_guide_copy" | "personal_guide_share" | "personal_guide_quiz_click" }
  | { name: "consultation_guide_generate" | "consultation_guide_copy" }
  | { name: "mini_experience_complete" }
  | { name: "mini_experience_quiz_click" }
  | { name: "practice_workbook_open"; context: "result" | "type_guide" }
  | { name: "communication_tool_open" }
  | { name: "practice_resource_open"; resource: PracticeResource }
  | { name: "practice_interest_submit"; theme: PracticeTheme }
  | { name: "quiz_start"; quiz_context: QuizContext }
  | { name: "quiz_resume"; answered: number; quiz_context: QuizContext }
  | { name: "quiz_progress"; answered: QuizMilestone; quiz_context: QuizContext }
  | { name: "quiz_complete"; top_type: TypeId; profile: string; consistency: number; quiz_context: QuizContext }
  | { name: "pair_invite_action"; action: "start" | "use_existing" }
  | { name: "invite_cta_click"; action: "copy" | "details" }
  | { name: "share"; method: ShareMethod; context: ShareContext }
  | { name: "pair_view"; match: number; kind: string }
  | { name: "challenge_start" }
  | { name: "challenge_complete"; rotation: number; memory: number }
  | { name: "affiliate_click"; type_id: TypeId; item: string }
  | { name: "result_referral_view"; context: "saved_different" | "no_saved" }
  | { name: "result_referral_action"; action: ResultReferralAction }
  | { name: "result_view"; top_type: TypeId; has_challenge: boolean }
  | { name: "result_section"; section: ResultSection }
  | { name: "result_link_click"; link_path: string }
  | { name: "classroom_slides_open" }
  | { name: "classroom_qr_handout_open" }
  | { name: "classroom_pdf_download"; resource: "worksheet" | "slides" | "qr_handout" };

/** Preserve campaign attribution, but never collect result or invite codes in URLs. */
const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"] as const;
export const analyticsLocation = (raw: string, siteOrigin: string): string => {
  if (!raw) return "";
  try {
    const url = new URL(raw, siteOrigin);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (url.origin !== siteOrigin) return url.origin + "/";
    const clean = new URL(analyticsPathname(url.pathname), url.origin);
    for (const key of CAMPAIGN_KEYS) {
      const value = url.searchParams.get(key);
      if (value && /^[a-zA-Z0-9_.-]{1,80}$/.test(value) && !/^2[a-y]{15}$/.test(value)) clean.searchParams.set(key, value);
    }
    return clean.toString();
  } catch { return ""; }
};

export type PageAnalyticsContext = { page_location: string; page_referrer: string };
export const currentAnalyticsContext = (): PageAnalyticsContext | undefined => {
  if (typeof window === "undefined" || !window.location) return undefined;
  const current = analyticsLocation(window.location.href, window.location.origin);
  const saved = (window as unknown as { ctAnalyticsPage?: PageAnalyticsContext }).ctAnalyticsPage;
  const previous = saved?.page_location === current ? saved.page_referrer : saved?.page_location;
  const referrer = previous ?? analyticsLocation(document.referrer, window.location.origin);
  return { page_location: current, page_referrer: referrer };
};

export const track = (e: AnalyticsEvent) => {
  if (typeof window === "undefined") return;
  const g = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof g !== "function") return;
  const { name, ...params } = e;
  g("event", name, { ...params, ...currentAnalyticsContext() });
};

/**
 * シェアするURLに、どの方法でどこから共有されたかの印（utm）を付ける。
 * LINE やコピーで渡ったリンクは参照元が残らず GA4 で「Direct」になるため、ここで見分けられるようにする。
 */
export const withShareUtm = (url: string, method: Exclude<ShareMethod, "image">, context: ShareContext): string => {
  const u = new URL(url);
  u.searchParams.set("utm_source", method);
  u.searchParams.set("utm_medium", "share");
  u.searchParams.set("utm_campaign", context);
  return u.toString();
};

/**
 * 運営者本人のアクセスを GA4 で除外するための印。
 * どのページでも ?internal=1 を付けて開くとこのブラウザを「内部」として覚え、?internal=0 で解除する。
 * GA4 側は「データフィルタ：内部トラフィック」（traffic_type=internal）を有効にすると除外される。
 */
export const INTERNAL_TRAFFIC_KEY = "ct-internal-traffic";
