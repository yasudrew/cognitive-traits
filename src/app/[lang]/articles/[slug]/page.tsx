import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { AdSlot } from "@/components/AdSlot";
import { ArticleBody, headingsOf } from "@/components/ArticleBody";
import { ClassroomWorksheetCard } from "@/components/ClassroomWorksheetCard";
import { CommunicationToolCard } from "@/components/CommunicationToolCard";
import { CharacterSVG } from "@/components/Illustrations";
import { Recommendations } from "@/components/Recommendations";
import { ARTICLES, TOPIC_LABEL, getArticle, relatedArticles } from "@/lib/articles";
import { TYPE_IDS, UI, getType } from "@/lib/content";
import { localePath } from "@/lib/i18n";
import { SITE_URL, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

/** 記事は日本語のみ（/en/articles/... はページ側で404にする） */
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/articles/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (lang !== "ja" || !a) return {};
  return {
    title: { absolute: a.title },
    description: a.description,
    alternates: { canonical: `/articles/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.description, publishedTime: a.published, modifiedTime: a.updated },
  };
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/articles/[slug]">) {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (lang !== "ja" || !a) notFound();
  // 伝え方ガイドはタイプを問わないので、タイプ色ではなく共通の見た目にする
  const tp = a.typeId === null ? null : getType(a.typeId, lang);
  const u = UI[lang];
  const crumb = tp ? `${tp.label}の${TOPIC_LABEL[a.topic]}` : "伝え方ガイド";
  const toc = headingsOf(a.blocks);
  const related = relatedArticles(a);
  const url = absoluteUrl(lang, `/articles/${a.slug}`);
  // 検索結果に記事とパンくずとして表示されるための構造化データ
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: a.title,
      description: a.description,
      datePublished: a.published,
      dateModified: a.updated,
      author: { "@type": "Organization", name: "marocreate" },
      publisher: { "@type": "Organization", name: u.siteTitle },
      mainEntityOfPage: url,
      image: `${SITE_URL}/ja/opengraph-image`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ホーム", item: absoluteUrl(lang, "/") },
        { "@type": "ListItem", position: 2, name: "読みもの", item: absoluteUrl(lang, "/articles") },
        { "@type": "ListItem", position: 3, name: a.title, item: url },
      ],
    },
  ];
  const hero: CSSProperties = { padding: "32px 24px", background: tp ? tp.bg : "var(--surface)", marginBottom: 24 };

  return (
    <article className="fadein" style={{ paddingTop: 24, paddingBottom: 40 }}>
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href={localePath(lang, "/")}>ホーム</Link> › <Link href={localePath(lang, "/articles")}>読みもの</Link> › <span>{crumb}</span>
      </nav>
      <header className="result-hero article-hero" style={hero}>
        <div>
          <span className="badge" style={{ color: "var(--text)", background: "var(--surface)", border: `1px solid ${tp ? tp.color : "var(--border)"}` }}>
            {tp ? `${tp.category}・${TOPIC_LABEL[a.topic]}` : "伝え方ガイド"}
          </span>
          <h1>{a.title}</h1>
          <p style={{ fontSize: 12, color: "var(--muted)" }}>
            公開 {a.published}
            {a.updated !== a.published && `・更新 ${a.updated}`}
          </p>
        </div>
        {a.typeId === null ? (
          // 1体のとき（112px）と同じ幅に6体を収める
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 36px)", gap: 2, flexShrink: 0 }}>
            {TYPE_IDS.map((id) => (
              <CharacterSVG key={id} type={id} size={36} />
            ))}
          </div>
        ) : (
          <CharacterSVG type={a.typeId} size={112} />
        )}
      </header>

      <nav className="card article-toc" aria-label="目次">
        <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>目次</p>
        <ol>
          {toc.map((h) => (
            <li key={h.id}>
              <a href={`#${h.id}`}>{h.text}</a>
            </li>
          ))}
        </ol>
      </nav>

      {a.slug === "teachers-guide" && <ClassroomWorksheetCard />}

      <ArticleBody blocks={a.blocks} />

      {a.topic === "guide" && <CommunicationToolCard />}
      {a.slug === "oral-instructions-memo" && (
        <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 24 }}>
          毎日の工夫を記録したい方は、<Link className="text-link" href="/practice" referrerPolicy="no-referrer">無料の実践ノート（7日間の振り返りシート）</Link>も使えます。診断結果の記入は不要です。
        </p>
      )}


      {a.sources && a.sources.length > 0 && (
        <section className="card" style={{ marginTop: 24 }}>
          <h2 className="section-title">参考資料</h2>
          <ul style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.7 }}>
            {a.sources.map((source) => <li key={source.url}><a className="text-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}
          </ul>
        </section>
      )}

      <div className="final-cta" style={{ marginTop: 40 }}>
        <p style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{a.slug === "oral-instructions-memo" ? "自分の情報の受け取り方を振り返ってみる" : tp ? `あなたは本当に${tp.label}？` : "あなたと相手は、どのタイプ？"}</p>
        <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 24 }}>
          {a.slug === "oral-instructions-memo" ? "無料30問・約5分の非公式の簡易診断です。覚え方や受け取り方の傾向を考えるヒントに。診断なしでも、この記事の方法は試せます。" : a.topic === "relationships" || a.topic === "guide" ? "30問・約5分。結果ページから、友だちや家族を相性診断に招待できます。" : "30問・約5分で、6タイプのバランスがわかります。"}
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="primary-btn" href={localePath(lang, "/quiz")}>
            {u.startBtn}
            <span style={{ marginLeft: 8 }}>→</span>
          </Link>
          <Link className="secondary-btn" href={localePath(lang, tp ? `/types/${tp.id}` : "/types")}>
            {tp ? `${tp.label}の解説を見る` : "6つのタイプを見る"}
          </Link>
        </div>
      </div>

      {a.typeId !== null && (
        <div style={{ marginTop: 24 }}>
          <Recommendations typeId={a.typeId} />
        </div>
      )}
      {/* Pilot only on the general-audience comparison article; school/parent guides remain ad-free. */}
      {a.slug === "memory-style-comparison" && <AdSlot lang={lang} />}

      {related.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <h2 className="home-h2" style={{ fontSize: 20 }}>あわせて読みたい</h2>
          <div className="article-list">
            {related.map((r) => (
              <Link key={r.slug} className="type-link-card" href={localePath(lang, `/articles/${r.slug}`)}>
                {r.typeId !== null && <CharacterSVG type={r.typeId} size={48} />}
                <div style={{ flex: 1, fontSize: 14, fontWeight: 700, lineHeight: 1.5 }}>{r.title}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
