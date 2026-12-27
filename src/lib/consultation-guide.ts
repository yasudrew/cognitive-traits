/** A concrete situation, not a personality prediction. All choices are self-reported. */
export const REQUESTS = [
  {id:"listen",label:"気持ちを聞いてもらいたい"},
  {id:"organize",label:"一緒に頭の中を整理したい"},
  {id:"solve",label:"具体的な解決策を考えたい"},
  {id:"unsure",label:"まだ自分でもわからない"},
] as const;
export const REACTIONS = [
  {id:"advice",label:"すぐにアドバイスしてくれる"},
  {id:"silence",label:"黙って考える・返事が遅い"},
  {id:"questions",label:"細かい質問が続く"},
  {id:"comfort",label:"励ましてくれるが、話が終わってしまう"},
  {id:"unknown",label:"決まった反応はない・わからない"},
] as const;
export const PACES = [
  {id:"now",label:"その場で短く話したい"},
  {id:"later",label:"落ち着いてから話したい"},
  {id:"written",label:"先に文章で整理したい"},
] as const;
type Request = typeof REQUESTS[number]["id"];
type Reaction = typeof REACTIONS[number]["id"];
type Pace = typeof PACES[number]["id"];
export type ConsultationChoices = {request:Request; reaction:Reaction; pace:Pace};

const requests:Record<Request,{goal:string; speaker:string; listener:string; next:string; measure:string}> = {
  listen:{
    goal:"問題を解決する前に、何がつらかったかを受け止めてもらう。",
    speaker:"「今日は解決策より、まず聞いてほしい。何があったか話してもいい？」",
    listener:"「それは大変だったね。いちばん引っかかっているのは、どの部分？」と一度だけ確認し、相手の答えを待つ。",
    next:"「何かしてほしいことはある？」と最後に尋ねる。今は不要なら、助言を出さずに終えてよい。",
    measure:"話す前より、気持ちを理解してもらえたと感じたか。",
  },
  organize:{
    goal:"事実、気持ち、まだ決めていないことを分ける。",
    speaker:"「自分でも何に困っているかわからない。一緒に整理してほしい。結論は急がなくていいよ」",
    listener:"「起きたこと」「それをどう感じたか」「まだわからないこと」を一つずつ聞く。相手の言葉を言い換え、認識を確かめる。",
    next:"最後に「今日わかったことは何？」を一文にする。決める必要がなければ、そこで終了。",
    measure:"何が問題なのか、自分の言葉で一つ説明できるようになったか。",
  },
  solve:{
    goal:"実行できる選択肢を出し、相談者自身が一つ選ぶ。",
    speaker:"「今日は具体的にどうしたらいいか、一緒に考えてほしい。まず状況を説明するね」",
    listener:"「どこまでなら自分で変えられそう？」と確認し、選択肢を二つまで挙げる。相手の代わりに結論を出さない。",
    next:"相談者が選んだ次の一歩と、それを試すタイミングを一緒に確認する。",
    measure:"負担が大きすぎず、実行できる次の一歩が決まったか。",
  },
  unsure:{
    goal:"今必要な関わり方を知る。答えを出さなくてよい。",
    speaker:"「何をしてほしいかまだわからないけど、少し話したい。途中で変わったら言うね」",
    listener:"「まず聞く？ 一緒に整理する？ 具体策を考える？」と聞き、わからなければ短く話すことに同意する。",
    next:"話した後に、続ける・今日は終える・別の方法を試す、のどれがよいか確認する。",
    measure:"自分が求めていた関わり方を一つでも言葉にできたか。",
  },
};
const reactions:Record<Reaction,{hypothesis:string; avoid:string; repair:string}> = {
  advice:{
    hypothesis:"聞き手は役に立とうとして提案しているのかもしれません。一方、相談者は提案された瞬間に、話がまだ途中だと感じる場合があります。善意の有無ではなく、会話の目的が合っているかを確認します。",
    avoid:"「なんでいつもそうなの」と性格への批判に広げない。提案の内容が正しいかどうかを先に争わない。",
    repair:"「案を出してくれてありがとう。その話はあとで聞きたい。今はもう少しだけ、起きたことを話させて」",
  },
  silence:{
    hypothesis:"沈黙は無関心とは限りません。理解のために考えている場合も、疲れて答えられない場合もあります。反応を急かす前に、その人に必要な時間を聞きます。",
    avoid:"「無視しているんでしょ」と気持ちを決めつけない。返事がないまま質問を重ねない。",
    repair:"「考えてる途中かな？ 今すぐ答えなくていいよ。いつなら少し話せそう？」",
  },
  questions:{
    hypothesis:"聞き手は状況を正確に把握したいのかもしれません。ただ、細部を毎回答えることが負担になれば、相談者は取り調べのように感じることがあります。",
    avoid:"質問攻めにせず、まず聞き取った話を一文で返す。必要な質問は一度に一つまで。",
    repair:"「細かいところは後で答えるね。先に何がつらかったかを話して、それから確認してもいい？」",
  },
  comfort:{
    hypothesis:"励ましは力になることもありますが、気持ちや事情を理解してもらう前に話を締めくくられると、取り残されたように感じる場合があります。",
    avoid:"「大丈夫」「気にしすぎ」だけで終えない。明るい方向に変えることを急がない。",
    repair:"「励ましてくれてありがとう。でも、もう少し話してから元気になりたい。今は聞いてくれる？」",
  },
  unknown:{
    hypothesis:"どこで会話がずれるか、今はわかりません。次の会話で、どの言葉のあとに理解された・されなかったと感じるかを観察します。",
    avoid:"診断タイプだけで、相手はこう反応するはずだと決めない。",
    repair:"「意図がすれ違ったかもしれない。今どういうつもりで話しているか、聞いてもいい？」",
  },
};
const paces:Record<Pace,{agreement:string; pause:string}> = {
  now:{
    agreement:"まず5分だけ話す。5分後に、続けるか、今日は終えるかを二人で決める。聞く余裕があるかは始める前に確認する。",
    pause:"余裕がなくなったら「今はちゃんと聞けそうにない。明日夕食のあと10分話せる？」のように、断る理由と戻る目安をセットで伝える。",
  },
  later:{
    agreement:"落ち着く時間を先に取る。「今晩の夕食後に10分」「明日の朝」など、二人が合意できる再開時刻を決める。",
    pause:"約束の時刻にも余裕がなければ、その時点で次の候補を提案する。一方だけがずっと待ち続けるルールにしない。",
  },
  written:{
    agreement:"相談者が先に「起きたこと・困っていること・今ほしい関わり方」を短い文章でまとめる。返事の期限を二人で決め、長文の即答を求めない。",
    pause:"文章では意図が伝わらないと感じたら、それ以上送り続けず、落ち着いて話せる時間を決める。",
  },
};

export function buildConsultationGuide(c:ConsultationChoices) {
  const request=requests[c.request], reaction=reactions[c.reaction], pace=paces[c.pace];
  // The same reaction can be helpful or unhelpful depending on the actual request.
  const adviceAndSolve=c.reaction==="advice"&&c.request==="solve";
  const repairOverrides:Partial<Record<Request,string>>={
    organize:"「その案もありそう。先に何が問題なのかを一緒に整理してから、案を比べたい」",
    solve:"「案を出してくれてありがとう。先に条件を確認して、できそうな案を一緒に選びたい」",
    unsure:"「ありがとう。今はまだ何がほしいか決まっていないから、いったん聞いてもらえる？」",
  };
  return {
    goal:request.goal,
    hypothesis:adviceAndSolve?"今回は相談者も具体策を求めています。すれ違いは、助言そのものより、十分に話す前に結論が出ることかもしれません。何を変えたいか、どんな制約があるか確認してから案を比較しましょう。":reaction.hypothesis,
    avoid:reaction.avoid,
    speaker:request.speaker,
    listener:request.listener,
    repair:c.reaction==="advice"?(repairOverrides[c.request]??reaction.repair):reaction.repair,
    next:request.next,
    agreement:pace.agreement,
    pause:pace.pause,
    measure:request.measure,
    experiment:[
      "1〜2日目：いつもの相談で、会話が楽になった／難しくなった一言を覚えておく。",
      "3〜5日目：始める前に「聞いてほしい／整理したい／解決策を考えたい」を伝える。聞く側も余裕を確認する。",
      "6〜7日目：自然にできた点を一つ残し、負担だった点を一つ変える。相談の機会がなければ無理に作らなくてよい。",
    ],
    note:"相手がどんな関わりを選ぶかは本人が決めること。不安や危険を感じる関係で、無理に話し合いや共有をする必要はありません。",
  };
}
export function consultationText(c:ConsultationChoices) {
  const g=buildConsultationGuide(c);
  return [
    "相談するときの取扱説明書（お試し合意）",
    "【今回の目的】"+g.goal,
    "【起きているかもしれないすれ違い】"+g.hypothesis,
    "【避けたいこと】"+g.avoid,
    "【相談する側の一言】"+g.speaker,
    "【聞く側の一言・行動】"+g.listener,
    "【ずれたときの言い直し】"+g.repair,
    "【終え方】"+g.next,
    "【二人で決めるルール】"+g.agreement,
    "【余裕がないとき】"+g.pause,
    "【一週間の実験】",...g.experiment,
    "【振り返り】"+g.measure,
    "日付｜試したこと｜自分の感想（1〜5）｜相手の感想（同意があれば）｜次に変えること",
    g.note,
  ].join("\n");
}

import type { GuideProfile } from "./personal-guide";
const formats = {
  camera:"紙に「起きたこと→気持ち→希望」を3つの枠で書いて見せる",
  "3d":"困った場面を順番に振り返り、どの時点で話がずれたかを示す",
  fantasy:"具体的な場面を一緒に思い浮かべ、そのとき何を望んでいたか話す",
  dictionary:"「起きたこと・自分の受け止め方・お願い」を3文に分ける",
  radio:"一度声で説明し、聞く側が自分の言葉で要点を返す",
  sound:"一文ずつ短く区切り、言葉や沈黙の間を確認する",
} as const;
const aftercare = {
  words:"話が終わったら、理解できた部分や感謝を具体的に一言伝える",
  time:"気持ちが落ち着いたら、スマホを置いて短い時間を一緒に過ごす",
  help:"どんな手助けなら負担が減るか聞き、望まれたことを一つだけ手伝う",
  gifts:"後日、無理のない小さな気遣いをする（贈り物で話し合いを済ませない）",
  touch:"触れ合いを望むかその場で確認する。望まなければ距離を保つ",
} as const;

/** Use profiles only as experiments and explicit preferences, never as predictions. */
export function consultationProfileHints(me?:GuideProfile, other?:GuideProfile|null):string[] {
  const result:string[]=[];
  if(me?.cognitive) result.push("自分の認知特性から試す伝え方："+formats[me.cognitive]+"。合うか実際に試して確かめる。");
  if(other?.cognitive&&other.cognitive!==me?.cognitive) result.push("相手にも試してよいか聞く伝え方："+formats[other.cognitive]+"。二人で読み上げ・見せ方を組み合わせてもよい。");
  if(me?.personality||other?.personality) result.push("16タイプを選んだ人に確認すること：考えを整理してから話す方が楽？ 話しながら整理する方が楽？ 共感と解決のどちらを先にしたい？ タイプで決めず、この場面での実感を答える。");
  if(me?.affection.length) result.push("自分が選んだ愛情表現から、話し合いの後に試すこと："+me.affection.map(id=>aftercare[id]).join("／")+"。その日に望むものを一つ選ぶ。");
  if(other?.affection.length) result.push("相手が選んだ愛情表現から、本人に希望を確認すること："+other.affection.map(id=>aftercare[id]).join("／")+"。無理に応じる必要はない。");
  return result;
}
