import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CLASS_TOPICS, getClassTopic } from "@/data/classWords";
import { categoriesFor } from "@/data/classCategories";
import WordSet from "@/components/WordSet";
import { Page, PageHead } from "@/components/ui";

type KapProps = { params: Promise<{ kap: string }> };

// Every page is made at build time; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CLASS_TOPICS.map((t) => ({ kap: t.id }));
}

export async function generateMetadata({ params }: KapProps): Promise<Metadata> {
  const { kap } = await params;
  return { title: getClassTopic(kap)?.title ?? "Class tests" };
}

export default async function KapitelPage({ params }: KapProps) {
  const { kap } = await params;
  const t = getClassTopic(kap);
  if (!t) notFound();
  const units = categoriesFor(t.words).map((c) => ({ id: c.id, title: c.title, words: c.list }));
  return (
    <Page>
      <PageHead back={{ href: "/class", label: "Class words" }} title={t.title} meta={`${t.words.length} words in ${units.length} groups by meaning`} />
      <WordSet mix name={t.title} units={units} testId={`test/${t.id}`} />
    </Page>
  );
}
