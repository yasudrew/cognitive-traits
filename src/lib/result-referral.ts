/** The browser's latest stored response is only an equality hint, not proof of identity. */
export type ResultRelation = "saved_match" | "saved_different" | "no_saved";
export const resultRelation = (resultCode: string, saved: string | null): ResultRelation =>
  !saved ? "no_saved" : saved.split("?")[0] === resultCode ? "saved_match" : "saved_different";

export const RESULT_REFERRAL_ACTIONS = ["solo_start", "compare_start", "compare_existing"] as const;
export type ResultReferralAction = (typeof RESULT_REFERRAL_ACTIONS)[number];
export const isResultReferralAction = (value: string | null): value is ResultReferralAction =>
  (RESULT_REFERRAL_ACTIONS as readonly (string | null)[]).includes(value);
