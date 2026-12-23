/** Japanese-only adult practice hub. All analytics values are fixed, non-personal enums. */
export const PRACTICE_HUB_PATH = "/practice";
export const PRACTICE_WORKBOOK_PATH = "/practice-workbook.html";
export const COMMUNICATION_TOOL_PATH = "/communication-tool.html";

export const PRACTICE_CARDS = [
  { id: "card_01", title: "完成イメージのメモ", scene: "持ち物・準備を忘れたくない", method: "絵や位置で情報を整理する", minutes: "5分", href: PRACTICE_WORKBOOK_PATH + "#card-01" },
  { id: "card_02", title: "段取りを4コマでリハーサル", scene: "作業の順序や段取りに迷う", method: "手順を場面ごとに思い描く", minutes: "5分", href: PRACTICE_WORKBOOK_PATH + "#card-02" },
  { id: "card_03", title: "新しい用語を1場面に翻訳", scene: "新しい言葉・概念を覚えたい", method: "具体的な場面と結びつける", minutes: "6分", href: PRACTICE_WORKBOOK_PATH + "#card-03" },
  { id: "card_04", title: "ばらばらの情報を整える", scene: "依頼や会議の要点を整理したい", method: "目的・条件・期限を分ける", minutes: "5分", href: PRACTICE_WORKBOOK_PATH + "#card-04" },
  { id: "card_05", title: "1分の口頭まとめ", scene: "説明を聞いて覚えたい", method: "自分の言葉で説明し直す", minutes: "5分", href: PRACTICE_WORKBOOK_PATH + "#card-05" },
  { id: "card_06", title: "リズムで短い順番を覚える", scene: "短いリスト・順序を覚えたい", method: "言葉に区切りやリズムを付ける", minutes: "5分", href: PRACTICE_WORKBOOK_PATH + "#card-06" },
] as const;

export const PRACTICE_RESOURCES = [
  ...PRACTICE_CARDS.map((card) => card.id),
  "workbook",
  "seven_day",
  "communication_tool",
  "lab_preview",
  "lab_purchase",
] as const;

export const PRACTICE_THEMES = [
  { id: "learning", title: "学び直し・資格勉強", detail: "覚え方や理解の仕方を試したい" },
  { id: "work", title: "仕事の整理・段取り", detail: "会議・依頼・タスクの進め方を工夫したい" },
  { id: "daily", title: "暮らし・忘れ物の工夫", detail: "予定や持ち物を整理したい" },
  { id: "communication", title: "人に伝える・一緒に考える", detail: "説明や対話の工夫を試したい" },
] as const;

export type PracticeResource = (typeof PRACTICE_RESOURCES)[number];
export type PracticeTheme = (typeof PRACTICE_THEMES)[number]["id"];

/** Must not include form answers, result codes, user-supplied labels, or raw URLs. */
export function practiceResourceEvent(resource: unknown, permitted: boolean) {
  if (!permitted || !PRACTICE_RESOURCES.some((value) => value === resource)) return null;
  return { name: "practice_resource_open", resource: resource as PracticeResource } as const;
}

export function practiceInterestEvent(theme: unknown, permitted: boolean) {
  if (!permitted || !PRACTICE_THEMES.some((value) => value.id === theme)) return null;
  return { name: "practice_interest_submit", theme: theme as PracticeTheme } as const;
}
