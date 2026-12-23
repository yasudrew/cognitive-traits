import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CharacterSVG } from "@/components/Illustrations";
import { ARTICLES, TOPIC_LABEL, type ArticleTopic } from "@/lib/articles";
import { getType } from "@/lib/content";
import { isLang, localePath } from "@/lib/i18n";

const TITLE = "読みもの｜認知特性タイプ別の勉強法・活かし方";
const DESCRIPTION = "カメラ・3D・ファンタジー・辞書・ラジオ・サウンドの6タイプ別に、自分に合った勉強法、仕事での強みの活かし方、人間関係ですれ違いを減らすコツを紹介する記事の一覧です。";
const TOPICS: readonly ArticleTopic[] = ["guide", "study", "work", "relationships"];

export async function generateMetadata({ params }: PageProps<"/[lang]/articles">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return { title: { absolute: TITLE }, description: DESCRIPTION, alternates: { canonical: "/articles" } };
}

export default async function ArticlesPage({ params }: PageProps<"/[lang]/articles">) {
  const { lang } = await params;
  // 記事は日本語のみ
  if (!isLang(lang) || lang !== "ja") notFound();
  return (
    <div className="fadein" style={{ paddingTop: 40, paddingBottom: 40 }}>
      <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>読みもの</h1>
      <p style={{ fontSize: 16, color: "var(--sub)", marginBottom: 32 }}>{DESCRIPTION}</p>
      <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 32 }}>
        自分の覚え方や情報の受け取り方をまだ振り返ったことがない方は、<Link href="/" className="text-link">覚え方のタイプを知る無料30問の認知特性診断</Link>から試してみることもできます。診断を受けなくても、どの記事も読めます。
      </p>
      {TOPICS.filter((topic) => ARTICLES.some((a) => a.topic === topic)).map((topic) => (
        <section key={topic} style={{ marginBottom: 40 }}>
          <h2 className="home-h2" style={{ fontSize: 24 }}>
            {topic === "guide" ? "伝え方のガイド" : `タイプ別の${TOPIC_LABEL[topic]}`}
          </h2>
          <div className="article-list">
            {ARTICLES.filter((a) => a.topic === topic).map((a) => {
              const label = a.typeId === null ? "伝え方ガイド" : `${getType(a.typeId, lang).label}・${TOPIC_LABEL[a.topic]}`;
              return (
                <Link key={a.slug} className="type-link-card" href={localePath(lang, `/articles/${a.slug}`)}>
                  {a.typeId !== null && <CharacterSVG type={a.typeId} size={64} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{label}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.5 }}>{a.title}</div>
                  </div>
                  <span aria-hidden style={{ color: "var(--muted)" }}>›</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
