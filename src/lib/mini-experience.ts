import type { Lang } from "./i18n";

export const MINI_PATH = "/mini-experience";
export const MINI_OPTIONS = ["map", "steps", "both"] as const;
export type MiniOption = (typeof MINI_OPTIONS)[number];

export const MINI_TEXT = {
  ja: {
    badge: "ミツケの1問ちがい体験",
    title: "同じ道案内、どちらが分かりやすい？",
    description: "ミツケと一緒に、いつもの生活の中にある考え方のちがいを見つけよう。1問だけ、約30秒。",
    lead: "初めて行く場所を教えてもらったとき、あなたならどちらの案内が使いやすそう？",
    mapTitle: "A　地図で見る",
    mapAlt: "駅から上へ進み、本屋で右へ曲がり、カフェの先に目的地がある地図。",
    station: "駅", bookshop: "本屋", cafe: "カフェ", destination: "目的地",
    stepsTitle: "B　手順で読む",
    steps: ["駅からまっすぐ進む。", "本屋で右に曲がる。", "カフェを通り過ぎたら目的地。"],
    both: "どちらも同じくらい／その他",
    feedbackTitle: "ミツケの気づき",
    feedback: {
      map: "道順を全体の形として見たいときは、地図が役立つかもしれません。同行者には、同じ道順を言葉でも伝えてみるとどうでしょう？",
      steps: "順番にたどれる説明があると、安心して進めることがあります。同行者には、簡単な図も添えてみるとどうでしょう？",
      both: "その日の状況や道の複雑さによって、使いやすい案内は変わります。図と言葉を組み合わせるのも一つの方法です。",
    },
    insight: "同じ情報でも、表し方によって受け取りやすさは変わります。まず相手に「どう伝えると分かりやすい？」と聞いてみよう。",
    caveat: "正解・不正解はありません。この1問は好みを振り返る体験で、認知特性や能力を判定するものではありません。",
    ctaTitle: "自分の傾向をもう少し知りたい？",
    ctaLead: "30問の無料の認知特性診断で、日常の受け取り方や考え方の傾向を振り返ってみよう。",
    cta: "無料の診断を始める",
    shareTitle: "身近な人にも同じ質問を",
    shareLead: "回答内容ではなく、この体験のリンクだけを共有します。",
    shareText: "同じ道案内でも、分かりやすさは人それぞれ。あなたはどちら？",
    homeTitle: "ミツケと一緒に、考え方のちがいを発見",
    homeLead: "同じ道案内でも、受け取りやすさは人それぞれ。",
    homeCta: "30秒・1問だけ体験する",
  },
  en: {
    badge: "One-question discovery with Mitsuke",
    title: "Same directions. Which are easier to follow?",
    description: "Join Mitsuke to notice everyday differences in how we think. One question, about 30 seconds.",
    lead: "Imagine getting directions to a new place. Which version would be easier for you to use?",
    mapTitle: "A  See a map",
    mapAlt: "A map: go straight from the station, turn right at the bookshop, and go past the café to your destination.",
    station: "Station", bookshop: "Books", cafe: "Café", destination: "Goal",
    stepsTitle: "B  Read the steps",
    steps: ["Go straight from the station.", "Turn right at the bookshop.", "Go past the café to your destination."],
    both: "Both equally / Something else",
    feedbackTitle: "Mitsuke’s observation",
    feedback: {
      map: "A map can help when you want to see the shape of the whole route. What if you also described it in words to someone going with you?",
      steps: "A sequence of steps can make directions easier to follow. What if you also sketched a simple map for someone going with you?",
      both: "The easiest format can change with the situation or complexity of the route. Combining a diagram and words is another option.",
    },
    insight: "The same information can feel different depending on how we present it. Try asking someone, “What would make this easier to understand?”",
    caveat: "There is no right or wrong answer. This activity invites reflection on a preference; it does not determine a cognitive trait or ability.",
    ctaTitle: "Curious about your tendencies?",
    ctaLead: "Reflect on how you take in and think about everyday information with the free 30-question self-assessment.",
    cta: "Start the free self-assessment",
    shareTitle: "Ask someone close to you",
    shareLead: "Your answer is not shared; only a link to this activity is shared.",
    shareText: "Same directions, different preferences. Which would you choose?",
    homeTitle: "Notice everyday differences with Mitsuke",
    homeLead: "The same directions can feel different to different people.",
    homeCta: "Try one question in 30 seconds",
  },
} satisfies Record<Lang, {
  badge: string; title: string; description: string; lead: string;
  mapTitle: string; mapAlt: string; station: string; bookshop: string; cafe: string; destination: string;
  stepsTitle: string; steps: string[]; both: string; feedbackTitle: string; feedback: Record<MiniOption, string>;
  insight: string; caveat: string; ctaTitle: string; ctaLead: string; cta: string; shareTitle: string; shareLead: string;
  shareText: string; homeTitle: string; homeLead: string; homeCta: string;
}>;
