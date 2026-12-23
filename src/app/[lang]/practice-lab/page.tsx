import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeLabPurchase } from "@/components/PracticeLabPurchase";
import { PRACTICE_LAB_PATH } from "@/lib/practice-lab";
const title = "ミツケの14日間じぶん攻略ラボ｜診断で終わらせない実践教材";
const description = "自分の困りごとに対して方法を比較し、達成・負担・時間を振り返り、私の取扱説明書を作る14日間の実践プログラム。";
export async function generateMetadata({ params }: PageProps<"/[lang]/practice-lab">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return { title, description, alternates: { canonical: PRACTICE_LAB_PATH }, openGraph: { title, description, locale: "ja_JP" } };
}
const examples = [
  { label:"仕事", problem:"会議の口頭指示を思い出せない", a:"いつも通り指示を聞く", b:"やること・期限・完了条件を3行にして確認", goal:"会議後に自分の次の行動と期限が明確になる" },
  { label:"学習", problem:"読んだ内容が翌日には思い出せない", a:"いつも通り読み返す", b:"資料を閉じて要点3つを思い出し、答え合わせ", goal:"翌日、資料なしで要点3つを説明できる" },
  { label:"会話", problem:"お願いしても想定と違う行動になる", a:"いつも通りお願いする", b:"希望する行動、理由、期限を具体的に伝えて確認", goal:"相手と完了状態の認識を合わせられる" },
];
export default async function PracticeLabPage({ params }: PageProps<"/[lang]/practice-lab">) {
  const { lang } = await params;
  if (lang !== "ja") notFound();
  return <article className="fadein" style={{ padding: "32px 0" }}>
    <header className="card" style={{ background: "var(--brand-soft)", padding: 24 }}><p className="eyebrow">ミツケの実践シリーズ｜大人向け</p><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginTop: 12 }}><h1 style={{ fontSize: 28, lineHeight: 1.4 }}>14日間<br/>じぶん攻略ラボ</h1><Image src="/mitsuke-avatar.svg" width={90} height={90} alt="" style={{flexShrink:0}}/></div><p style={{ marginTop: 12, fontSize: 16 }}>無料診断で自分の傾向を知ったら、次は実生活で何が役立つか試してみよう。</p><p style={{ fontSize: 14, marginTop: 8, color: "var(--sub)" }}>いつもの方法と新しい工夫を比較し、達成・負担・時間を振り返り、最後に「私の取扱説明書」を作るプログラムです。</p></header>
    <section className="home-section"><h2 className="home-h2">無料プレビュー：どんな実験をする？</h2><p className="home-lead">次の例から一つ選んで試してみてください。診断タイプに関係なく、どの方法も使えます。</p>{examples.map(e => <div className="card" key={e.label} style={{ marginBottom: 12 }}><p className="eyebrow">{e.label}</p><h3 style={{fontSize:18,margin:"6px 0 12px"}}>{e.problem}</h3><p style={{fontSize:14}}><strong>A：いつもの方法</strong><br/>{e.a}</p><p style={{fontSize:14,marginTop:10}}><strong>B：試す工夫</strong><br/>{e.b}</p><p style={{fontSize:13,marginTop:12,padding:12,background:"var(--brand-soft)",borderRadius:8}}>観察する目安：{e.goal}</p></div>)}</section>
    <section className="home-section"><h2 className="home-h2">14日後に持ち帰るもの</h2><div className="card"><ol style={{paddingLeft:22,fontSize:14,lineHeight:1.9}}><li>デジタルラボ：9つの困りごと・18の工夫、14日分の記録と比較集計</li><li>自分の取扱説明書：使いたい工夫、合う条件、周囲へのお願い、次の改善</li><li>紙で使える14日間フィールドブック（PDF4ページ）</li><li>6タイプの12実践ワーク（PDF18ページ）</li></ol><p style={{fontSize:13,marginTop:12,color:"var(--muted)"}}>パソコンのブラウザで開くHTML・PDF・ガイドのZIPセット。通信・ログイン不要。記録を手元にJSON保存して再開できます。端末でHTMLを開けない場合にPDF版もあります。</p></div></section>
    <section className="home-section"><h2 className="home-h2">商品情報</h2><PracticeLabPurchase/></section>
    <section className="home-section"><h2 className="home-h2">まず無料版を試す</h2><Link href="/practice" className="secondary-btn">無料の実践ハブへ戻る →</Link><p style={{fontSize:12,color:"var(--muted)",marginTop:16}}>自己観察用の教材です。心理検査・医療診断・能力や適性の評価ではなく、特定の方法による成果を保証しません。少数の自己記録から効果を断定せず、試した場面の違いも振り返ってください。</p></section>
  </article>;
}
