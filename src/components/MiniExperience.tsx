"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ShareButtons } from "@/components/ShareButtons";
import { track } from "@/lib/analytics";
import { localePath, type Lang } from "@/lib/i18n";
import { MINI_TEXT, type MiniOption } from "@/lib/mini-experience";

type Props = { lang: Lang; shareUrl: string };

export function MiniExperience({ lang, shareUrl }: Props) {
  const t = MINI_TEXT[lang];
  const [choice, setChoice] = useState<MiniOption | null>(null);
  const choose = (option: MiniOption) => {
    // Count completion only once per page visit. Never send the selected option.
    if (choice === null) track({ name: "mini_experience_complete" });
    setChoice(option);
  };

  return (
    <div className="fadein mini-experience-page">
      <header className="mini-hero">
        <span className="eyebrow">{t.badge}</span>
        <h1>{t.title}</h1>
        <p>{t.lead}</p>
      </header>
      <div className="mini-options" role="group" aria-label={t.title}>
        <button type="button" className="mini-option" aria-pressed={choice === "map"} onClick={() => choose("map")}>
          <strong>{t.mapTitle}</strong>
          <svg viewBox="0 0 320 160" role="img" aria-label={t.mapAlt} focusable="false" className="mini-map">
            <rect width="320" height="160" rx="12" fill="#F7F4E9" />
            <path d="M64 128 V58 H282" fill="none" stroke="#B8D2CA" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M64 128 V58 H282" fill="none" stroke="#27756C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5 5" />
            <path d="M277 53 L282 58 L277 63" fill="none" stroke="#27756C" strokeWidth="2.5" strokeLinecap="round" />
            <g fill="#FFFFFF" stroke="#27756C" strokeWidth="2.5">
              <circle cx="64" cy="128" r="7" />
              <circle cx="64" cy="58" r="7" />
              <circle cx="167" cy="58" r="7" />
              <circle cx="282" cy="58" r="7" fill="#E8AD44" stroke="#7A5417" />
            </g>
            <g fill="#1A1A1A" fontSize="13" fontWeight="700" textAnchor="middle">
              <text x="64" y="151">{t.station}</text>
              <text x="64" y="37">{t.bookshop}</text>
              <text x="167" y="37">{t.cafe}</text>
              <text x="282" y="37">{t.destination}</text>
            </g>
          </svg>
        </button>
        <button type="button" className="mini-option" aria-pressed={choice === "steps"} onClick={() => choose("steps")}>
          <strong>{t.stepsTitle}</strong>
          <span className="mini-steps">
            {t.steps.map((step, i) => <span key={step} className="mini-step"><span className="mini-step-num">{i + 1}</span>{step}</span>)}
          </span>
        </button>
        <button type="button" className="mini-option mini-option-other" aria-pressed={choice === "both"} onClick={() => choose("both")}>
          {t.both}
        </button>
      </div>
      <section className="mini-feedback" aria-live="polite" aria-atomic="true">
        {choice !== null && (
          <div className="card mini-insight">
            <Image src="/mitsuke-avatar.svg" width={72} height={72} alt="" />
            <div>
              <h2 className="section-title">{t.feedbackTitle}</h2>
              <p>{t.feedback[choice]}</p>
              <p>{t.insight}</p>
            </div>
          </div>
        )}
      </section>
      <p className="mini-caveat">{t.caveat}</p>
      <section className="card mini-full-cta">
        <h2 className="section-title">{t.ctaTitle}</h2>
        <p>{t.ctaLead}</p>
        <Link className="primary-btn" href={localePath(lang, "/quiz")} onClick={() => track({ name: "mini_experience_quiz_click" })}>
          {t.cta} <span aria-hidden="true">→</span>
        </Link>
      </section>
      <ShareButtons lang={lang} url={shareUrl} text={t.shareText} title={t.shareTitle} lead={t.shareLead} context="mini_experience" />
    </div>
  );
}
