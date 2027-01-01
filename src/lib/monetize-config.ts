/**
 * 計測・広告・アフィリエイトの設定。どれも環境変数で有効化し、未設定なら何も読み込まない。
 * - NEXT_PUBLIC_GA_ID            … Google アナリティクス 4 の測定ID（G-XXXXXXX）
 * - NEXT_PUBLIC_ADSENSE_CLIENT   … AdSense のパブリッシャーID（ca-pub-XXXXXXXXXXXXXXXX）
 * - NEXT_PUBLIC_ADSENSE_SLOT     … AdSense の広告ユニットID（数字）
 * - NEXT_PUBLIC_AMAZON_TAG       … Amazonアソシエイトのトラッキングタグ（xxxx-22）
 * - GOOGLE_SITE_VERIFICATION     … Google サーチコンソールの所有確認コード（HTMLタグの content の値）
 */
const env = (v: string | undefined): string | null => (v && v.trim() ? v.trim() : null);

export const GA_ID = env(process.env.NEXT_PUBLIC_GA_ID);
export const ADSENSE_CLIENT = env(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
// Production site's public publisher verification record. It does not enable ad delivery.
// Parent domain maro-create.com already publishes this owner-verified publisher in ads.txt.
export const ADSENSE_VERIFICATION_CLIENT = ADSENSE_CLIENT ?? (
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") === "https://cognitive-traits.maro-create.com"
    ? "ca-pub-3253036254640658"
    : null
);
export const ADSENSE_SLOT = env(process.env.NEXT_PUBLIC_ADSENSE_SLOT);
// Explicit serving switch: keep verification separate from loading third-party ads.
export const ADSENSE_SERVING_ENABLED = Boolean(ADSENSE_CLIENT && ADSENSE_SLOT && process.env.NEXT_PUBLIC_ADSENSE_SERVING_ENABLED === "true");
export const AMAZON_TAG = env(process.env.NEXT_PUBLIC_AMAZON_TAG);
export const GOOGLE_SITE_VERIFICATION = env(process.env.GOOGLE_SITE_VERIFICATION);

/** Cookie同意の保存キー（localStorage） */
export const CONSENT_STORAGE_KEY = "cognitive-traits:consent";

/** Cookieの同意を聞く必要がある外部サービスが1つでも有効か */
export const NEEDS_CONSENT = Boolean(GA_ID || ADSENSE_SERVING_ENABLED);
