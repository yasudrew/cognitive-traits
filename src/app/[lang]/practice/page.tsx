import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PracticeHub } from "@/components/PracticeHub";
import { PRACTICE_HUB_PATH } from "@/lib/practice-hub";

const title = "認知特性を日常で活かす無料実践ノート";
const description = "仕事・学び直し・暮らしに。認知特性に関連する6つの短いワークと7日間の記録、伝え方の翻訳室を無料で使えます。";

export async function generateMetadata({ params }: PageProps<"/[lang]/practice">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return { title, description, alternates: { canonical: PRACTICE_HUB_PATH }, openGraph: { title, description, locale: "ja_JP" } };
}

export default async function PracticePage({ params }: PageProps<"/[lang]/practice">) {
  const { lang } = await params;
  if (lang !== "ja") notFound();
  return <PracticeHub />;
}
