/** Change only after the paid article is publicly verified on the dedicated account. */
export const PRACTICE_LAB_PATH = "/practice-lab";
export const PRACTICE_LAB_PRICE = 980;
export const PRACTICE_LAB_NOTE_URL: string | null = "https://note.com/ninchi_type/n/nedd430d8b50d";
export function labPurchaseUrl(publishedUrl: string | null): string | null {
  if (!publishedUrl) return null;
  try {
    const url = new URL(publishedUrl);
    if (url.origin !== "https://note.com" || !/^\/ninchi_type\/n\/n[a-z0-9]+\/?$/.test(url.pathname)) return null;
    url.search = "";
    url.hash = "";
    url.searchParams.set("utm_source", "cognitive_traits");
    url.searchParams.set("utm_medium", "referral");
    url.searchParams.set("utm_campaign", "practice_lab");
    return url.toString();
  } catch { return null; }
}
