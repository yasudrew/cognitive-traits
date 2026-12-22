import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MiniExperience } from "@/components/MiniExperience";
import { isLang } from "@/lib/i18n";
import { MINI_PATH, MINI_TEXT } from "@/lib/mini-experience";
import { absoluteUrl, alternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/mini-experience">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = MINI_TEXT[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, MINI_PATH),
    openGraph: { title: t.title, description: t.description, url: absoluteUrl(lang, MINI_PATH) },
    twitter: { card: "summary", title: t.title, description: t.description },
  };
}

export default async function MiniExperiencePage({ params }: PageProps<"/[lang]/mini-experience">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <MiniExperience lang={lang} shareUrl={absoluteUrl(lang, MINI_PATH)} />;
}
