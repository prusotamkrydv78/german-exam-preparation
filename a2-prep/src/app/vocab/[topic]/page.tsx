import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOPICS, getTopic, lessons } from "@/data/vocab";
import WordSet from "@/components/WordSet";
import { Page, PageHead } from "@/components/ui";

// All params are prerendered; skip instant-navigation validation for this dynamic segment.
export const instant = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/vocab/[topic]">): Promise<Metadata> {
  const { topic } = await params;
  return { title: getTopic(topic)?.title ?? "Words" };
}

export default async function TopicPage({ params }: PageProps<"/vocab/[topic]">) {
  const { topic } = await params;
  const t = getTopic(topic);
  if (!t) notFound();
  const next = TOPICS[TOPICS.indexOf(t) + 1];
  const units = lessons(t.words).map((words, i) => ({ id: String(i), title: `Lesson ${i + 1}`, words }));

  return (
    <Page>
      <PageHead
        back={{ href: "/vocab", label: "All topics" }}
        title={t.title}
        meta={`${t.words.length} words in ${units.length} short lessons`}
        aside={next && <Link href={`/vocab/${next.id}`} className="hidden text-sm text-muted transition-colors hover:text-ink sm:block">Next topic: {next.title}</Link>}
      />
      <WordSet name={t.title} units={units} />
    </Page>
  );
}
