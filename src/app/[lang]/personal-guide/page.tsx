import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PersonalGuide } from "@/components/PersonalGuide";
import { GUIDE_PATH } from "@/lib/personal-guide";

const title = "自分と相手の取扱説明書｜認知特性・性格傾向・愛情表現";
const description = "認知特性6タイプ、自己申告の16タイプ、好みの愛情表現から学習、働き方、会話、恋愛で試せる工夫を作る無料ツール。二人で比べられます。";
export async function generateMetadata({params}: PageProps<"/[lang]/personal-guide">): Promise<Metadata> {
  if ((await params).lang !== "ja") return {};
  return {title,description,alternates:{canonical:GUIDE_PATH},openGraph:{title,description,locale:"ja_JP"}};
}
export default async function Page({params}: PageProps<"/[lang]/personal-guide">) {
  if ((await params).lang !== "ja") notFound();
  return <PersonalGuide/>;
}
