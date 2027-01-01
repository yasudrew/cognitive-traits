import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CategoryIcon, CharacterSVG } from "@/components/Illustrations";
import { CATEGORIES, TYPE_IDS, TYPE_TAGLINE, UI, getType, type CategoryId } from "@/lib/content";
import { isLang, localePath } from "@/lib/i18n";
import { SITE_TEXT } from "@/lib/site-text";
import { MINI_PATH, MINI_TEXT } from "@/lib/mini-experience";
import { PRACTICE_HUB_PATH } from "@/lib/practice-hub";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const u = UI[lang];
  const t = SITE_TEXT[lang];
  const cats: { label: string; sub: string; type: CategoryId }[] = [
    { label: u.catVisual, sub: u.catVisualSub, type: "visual" },
    { label: u.catVerbal, sub: u.catVerbalSub, type: "verbal" },
    { label: u.catAuditory, sub: u.catAuditorySub, type: "auditory" },
  ];
  // よくある質問を検索結果にリッチ表示させるための構造化データ
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <div className="fadein home-page">
      <section className="hero-top" style={{ paddingTop: 64, paddingBottom: 16 }}>
        <p className="eyebrow">{u.heroSub}</p>
        <h1 className="hero-title" style={{ fontSize: 32, fontWeight: 700, color: "var(--text)", lineHeight: 1.3, marginBottom: 16 }}>
          {u.heroTitle1}
          <br className="sp-only" />
          <span className="accent">{u.heroTitle2}</span>
        </h1>
        <p className="hero-sub" style={{ fontSize: 16, color: "var(--sub)", lineHeight: 1.9, marginBottom: 40 }}>{u.heroDesc}</p>
        <Link className="primary-btn" href={localePath(lang, "/quiz")}>
          {u.startBtn}
          <span style={{ marginLeft: 8 }}>→</span>
        </Link>
        <p style={{ marginTop: 16, fontSize: 12, color: "var(--muted)" }}>{u.duration}</p>
        <div className="char-row" aria-hidden>
          {TYPE_IDS.map((id) => (
            <div key={id}>
              <CharacterSVG type={id} />
            </div>
          ))}
        </div>
        <div className="cat-cards">
          {cats.map((c) => (
            <div key={c.type} className="cat-card" style={{ background: `${CATEGORIES.find((x) => x.id === c.type)?.color ?? "#999"}1C` }}>
              <div className="cat-icon">
                <CategoryIcon type={c.type} size={44} />
              </div>
              <div className="cat-label">{c.label}</div>
              <div className="cat-sub">{c.sub}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mini-home-teaser" aria-label={MINI_TEXT[lang].badge}>
        <Image src="/mitsuke-avatar.svg" width={96} height={96} alt="" />
        <div>
          <h2>{MINI_TEXT[lang].homeTitle}</h2>
          <p>{MINI_TEXT[lang].homeLead}</p>
          <Link className="secondary-btn" href={localePath(lang, MINI_PATH)}>{MINI_TEXT[lang].homeCta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      {lang === "ja" && (
        <section className="home-section">
          <h2 className="home-h2">日常で活かしてみる</h2>
          <Link className="type-link-card" href="/personal-guide">
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: "var(--brand)", fontWeight: 700 }}>NEW・無料</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>自分と相手の取扱説明書</div>
              <div style={{ fontSize: 14, color: "var(--sub)" }}>認知特性×性格傾向×愛情表現。学び・仕事・会話・恋愛の工夫を作ろう。</div>
            </div>
            <span aria-hidden style={{ color: "var(--muted)" }}>›</span>
          </Link>
          <Link className="type-link-card" href={PRACTICE_HUB_PATH}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: "var(--brand)", fontWeight: 700 }}>無料・ミツケの実践室</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>ちがいを活かす実践ノート</div>
              <div style={{ fontSize: 14, color: "var(--sub)" }}>6つの短いワーク、7日間記録、伝え方の翻訳室。仕事や日常で試してみよう。</div>
            </div>
            <span aria-hidden style={{ color: "var(--muted)" }}>›</span>
          </Link>
        </section>
      )}

      <section className="home-section">
        <h2 className="home-h2">{t.typesTitle}</h2>
        <p className="home-lead">{t.typesLead}</p>
        <div className="type-grid">
          {TYPE_IDS.map((id) => {
            const tp = getType(id, lang);
            return (
              <Link key={id} className="type-link-card" href={localePath(lang, `/types/${id}`)}>
                <CharacterSVG type={id} size={64} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{tp.category}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: tp.color }}>{tp.label}</div>
                  <div style={{ fontSize: 14, color: "var(--sub)", lineHeight: 1.6 }}>{TYPE_TAGLINE[id][lang]}</div>
                </div>
                <span aria-hidden style={{ color: "var(--muted)" }}>›</span>
              </Link>
            );
          })}
        </div>
      </section>

      {lang === "ja" && (
        <section className="home-section" aria-labelledby="reading-title">
          <h2 id="reading-title" className="home-h2">覚え方・仕事の困りごとから読む</h2>
          <p className="home-lead">診断を受ける前でも、日常で使える工夫を見つけられます。</p>
          <div className="article-list">
            {[
              ["memory-style-comparison", "学び", "視覚優位・聴覚優位・言語優位の違い", "自分に合う覚え方を、翌日の記憶で比べる。"],
              ["oral-instructions-memo", "仕事", "口頭の指示を忘れてしまうとき", "メモと確認を工夫する3つの方法。"],
              ["fantasy-work", "仕事", "ファンタジータイプの仕事での活かし方", "職業名で決めつけず、強みが活きる場面を考える。"],
            ].map(([slug, label, title, description]) => (
              <Link className="type-link-card" key={slug} href={`/articles/${slug}`}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{label}</div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{title}</div>
                  <div style={{ fontSize: 14, color: "var(--sub)" }}>{description}</div>
                </div>
                <span aria-hidden style={{ color: "var(--muted)" }}>›</span>
              </Link>
            ))}
          </div>
          <p style={{ textAlign: "right", marginTop: 16 }}><Link className="text-link" href="/articles">読みものをすべて見る →</Link></p>
        </section>
      )}

      <section className="home-section">
        <h2 className="home-h2">{t.featuresTitle}</h2>
        <div className="feature-list">
          {t.features.map((f, i) => (
            <div key={f.title} className="card feature-card">
              <span className="feature-num">{String(i + 1).padStart(2, "0")}</span>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, lineHeight: 1.5 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "var(--sub)" }}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-h2">{t.stepsTitle}</h2>
        <ol className="steps">
          {t.steps.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step-num">{i + 1}</span>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{s.title}</h3>
                <p style={{ fontSize: 14, color: "var(--sub)" }}>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {lang === "ja" && (
        <section className="home-section">
          <h2 className="home-h2">学校・教室で使う方へ</h2>
          <p className="home-lead">自己理解や相互理解のきっかけに。診断で生徒を分類せずに、伝わり方の違いを話し合う15分の活動例を用意しました。</p>
          <Link className="type-link-card" href="/articles/teachers-guide">
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>先生向け：認知特性を授業でどう扱う？</div>
              <div style={{ fontSize: 14, color: "var(--sub)" }}>15分のワークと利用時の注意点</div>
            </div>
            <span aria-hidden style={{ color: "var(--muted)" }}>›</span>
          </Link>
        </section>
      )}

      <section className="home-section faq-section">
        <h2 className="home-h2">{t.faqTitle}</h2>
        <div className="faq">
          {t.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      </section>

      <section className="home-section final-cta">
        <h2 className="home-h2" style={{ marginBottom: 8 }}>{t.finalTitle}</h2>
        <p className="home-lead">{t.finalLead}</p>
        <Link className="primary-btn" href={localePath(lang, "/quiz")}>
          {u.startBtn}
          <span style={{ marginLeft: 8 }}>→</span>
        </Link>
      </section>
    </div>
  );
}
