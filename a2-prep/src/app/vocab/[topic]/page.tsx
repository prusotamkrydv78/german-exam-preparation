import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOPICS, getTopic, lessons } from "@/data/vocab";
import WordSet from "@/components/WordSet";

// Every page is made at build time; any other address is a 404.
export const dynamicParams = false;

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
  const units = lessons(t.words).map((words, i) => ({ id: String(i), title: `Part ${i + 1}`, words }));

  return (
    <>
      <WordSet back={{ href: "/vocab", label: "All topics" }} title={t.title} name={t.title} units={units} />
      {next && <p className="mx-auto mt-8 max-w-5xl px-4 sm:px-8"><Link href={`/vocab/${next.id}`} className="font-medium underline underline-offset-4">Next topic: {next.title}</Link></p>}
    </>
  );
}
