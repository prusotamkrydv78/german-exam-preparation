import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CLASS_TOPICS, getClassTopic } from "@/data/classWords";
import { categoriesFor } from "@/data/classCategories";
import WordSet from "@/components/WordSet";
import { Page, PageHead } from "@/components/ui";

// All params are prerendered; skip instant-navigation validation for this dynamic segment.
export const instant = false;

export function generateStaticParams() {
  return CLASS_TOPICS.map((t) => ({ kap: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/class/[kap]">): Promise<Metadata> {
  const { kap } = await params;
  return { title: getClassTopic(kap)?.title ?? "Class tests" };
}

export default async function KapitelPage({ params }: PageProps<"/class/[kap]">) {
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
