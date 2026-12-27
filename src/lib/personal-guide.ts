import type { TypeId } from "./content";

export const GUIDE_PATH = "/personal-guide";
export const SCENES = ["学習", "仕事", "コミュニケーション", "恋愛・パートナー"] as const;
export const PERSONALITY_TYPES = ["ISTJ","ISFJ","INFJ","INTJ","ISTP","ISFP","INFP","INTP","ESTP","ESFP","ENFP","ENTP","ESTJ","ESFJ","ENFJ","ENTJ"] as const;
export type Personality = typeof PERSONALITY_TYPES[number];
export const AFFECTIONS = [
  {id:"words", label:"言葉", example:"「ありがとう」「助かった」と具体的に言葉にしてもらう"},
  {id:"time", label:"一緒に過ごす時間", example:"スマホを置いて、10分だけ一緒に話す時間をつくってもらう"},
  {id:"help", label:"手助け", example:"今何を手伝うと楽になるか聞いてもらい、一つ引き受けてもらう"},
  {id:"gifts", label:"贈り物", example:"好きなものを覚えてもらい、負担にならない小さな贈り物を受け取る"},
  {id:"touch", label:"触れ合い", example:"その時に自分が望んでいるか確認してもらい、手をつなぐ・ハグするなどの触れ合いをする"},
] as const;
export type Affection = typeof AFFECTIONS[number]["id"];
export type GuideProfile = { cognitive: TypeId | ""; personality: Personality | ""; affection: Affection[] };
export const EMPTY_PROFILE: GuideProfile = {cognitive:"",personality:"",affection:[]};
export const COGNITIVE_OPTIONS = [
  {id:"camera",label:"カメラタイプ"}, {id:"3d",label:"3Dタイプ"}, {id:"fantasy",label:"ファンタジータイプ"},
  {id:"dictionary",label:"辞書タイプ"}, {id:"radio",label:"ラジオタイプ"}, {id:"sound",label:"サウンドタイプ"},
] as const;

const cognitive: Record<TypeId, readonly string[]> = {
  camera:["図を見た後、閉じて自分で図を書き再現する","完成イメージのスクリーンショットに変更点を印で示す","話の要点を図や写真にして、認識が合うか確かめる","行きたい場所の写真や地図を見ながら休日の予定を相談する"],
  "3d":["模型や実演を見て、自分で手を動かして説明してみる","短い操作デモを見てから一つの作業を試す","位置関係や順番を身振り・簡単な実演で確かめる","予定を実際の動きや時間の流れに沿って一緒に思い描く"],
  fantasy:["覚えたい事実を自分の物語や場面に置き換え、元の事実と照合する","目的を使う人の具体的な場面で説明し、完成条件を確認する","たとえ話でイメージを合わせ、どこまで同じ意味か言い直す","理想の一日をお互いに描き、具体的な予定に落とし込む"],
  dictionary:["要点を3行にまとめ、見ずに文章で説明する","依頼の目的・期限・完了条件を箇条書きで受け取る","言葉の定義や前提を一つずつ確認する","何をしてほしいかを具体的な短い文で伝え合う"],
  radio:["要点を声に出して説明し、後で話せるか試す","口頭の説明を聞いたあと、次にやることを自分の言葉で確認する","途中で遮らず、聞いた内容を一度言い換えて確かめる","忙しいときも少し話す時間を決め、聞いてほしいことを伝え合う"],
  sound:["短いフレーズをリズムや区切りで覚え、後で内容を再生する","長い指示を短いまとまりに分けて、一つずつ確認する","短い言い回し・適切な間を入れて話し、理解を確かめる","長い説明より短い一言ずつ、落ち着いたペースで希望を伝える"],
};
const fallback = ["短い文章・図・音声を試し、後から思い出せるか比較する","目的・期限・完了条件を確認し、小さな作業から試す","具体例を示して、相手にどう伝わったか確認する","今日何を一緒にしたいか、無理のない希望を聞き合う"];
const axes: Record<string,readonly string[]> = {
  I:["一人で整理する時間を先に確保してから","考えを整理する時間と回答期限を確保してから","まず一人で考え、後から話す時間を決めて","気持ちを整理する余裕を持ってから"],
  E:["誰かと短く話しながら考えて","短い相談で方向を合わせてから","対話の中で考えを整理しながら","一緒に話す時間をつくって"],
  S:["具体例を一つ選び","実際の手順や制約を確かめ","具体的な出来事を一つ取り上げ","今日の実際の出来事から"],
  N:["全体のつながりや疑問を考えて","まず目的と全体像を確かめ","背景や可能性を話してから","これからの希望やイメージを話して"],
  T:["理解できた根拠を言葉にして","判断基準を共有して","理由を聞き、事実と解釈を分けて","解決策が必要か、まず気持ちを聞くか確認して"],
  F:["学ぶ意味や役立つ場面を考えて","関係者への影響を確認して","気持ちや大切にしたい点を互いに確認して","気持ちを受け止めてほしいか確認して"],
  J:["学ぶ範囲と終了時刻を決め","期限と中間確認の時刻を決め","話したい点を先に整理して","予定や約束を見える形で決めて"],
  P:["複数の方法から選んで試し","試行錯誤できる余白を残し","途中で考えが変わっても受け止め","予定を変更できる余地を残して"],
};
export function hasProfile(p: GuideProfile): boolean {
  return Boolean(p.cognitive || p.personality || p.affection.length);
}
export function buildGuide(p: GuideProfile) {
  return SCENES.map((scene,index)=>{
    const format = p.cognitive ? cognitive[p.cognitive][index] : fallback[index];
    // 自己申告の文字はヒントに過ぎない。場面ごとに試す環境を提案し、本人が合うか確認する。
    const order = index===0 ? [0,1] : index===1 ? [3,1] : index===2 ? [0,2] : [0,2];
    const conditions = p.personality ? order.map(n=>axes[p.personality[n]][index]) : [];
    const suggestion = [...conditions, format].join("、")+"。";
    const affection = index===3 ? AFFECTIONS.filter(a=>p.affection.includes(a.id)).map(a=>a.example+"。") : [];
    return {scene, suggestion, affection};
  });
}
export function guideText(p:GuideProfile, title:string) {
  return [title,"以下は自分に合うか試したい工夫です。合わないものは変えてください。",...buildGuide(p).flatMap(x=>["【"+x.scene+"】",x.suggestion,...x.affection.map(v=>"うれしい関わり方の例："+v)])].join("\n");
}

export function pairPrompt(a: GuideProfile, b: GuideProfile, index: number): string {
  if(index===3 && a.affection.length && b.affection.length) {
    const common = AFFECTIONS.filter(v=>a.affection.includes(v.id)&&b.affection.includes(v.id)).map(v=>v.label);
    return common.length ? "二人とも選んだ「"+common.join("・")+"」を、今日どんな形で受け取りたいか聞き合う。ほかの希望も大切にする。" :
      "二人が選んだ愛情表現は異なります。自分が自然にできることと相手が今うれしいことを一つずつ聞いてみる。";
  }
  if(index===2 && a.personality && b.personality && a.personality[0]!==b.personality[0]) {
    return "すぐに話したいときと考える時間がほしいときは、話し始める時間や返事の目安を先に決めてみる。";
  }
  if(a.cognitive && b.cognitive && a.cognitive!==b.cognitive && index<3) {
    return index===0 ? "同じ内容を、自分が選んだ方法と相手が選んだ方法で一度ずつ試し、思い出せた内容を比べる。" :
      index===1 ? "同じ依頼を二人が使いやすい形で用意し、完了条件の認識が合うか一緒に確認する。" :
      "お互いが選んだ形で説明し直し、伝わりやすかった部分を聞く。";
  }
  return ["どう説明すると覚えやすいか、二人で一つずつ試す。","お願いの伝え方と返事までの時間を決める。","話す前に考える時間が必要か、伝え方を確認する。","今日どんな関わり方がうれしいか、お互いに聞く。"][index];
}

export function pairGuideText(a: GuideProfile,b:GuideProfile) {
  return [guideText(a,"わたしの取扱説明書"),guideText(b,"相手が試したい工夫"),"【二人で決めること】",...SCENES.map((scene,i)=>scene+"："+pairPrompt(a,b,i))].join("\n\n");
}
