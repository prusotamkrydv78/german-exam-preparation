import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOPICS, getTopic } from "@/data/vocab";
import Trainer from "@/components/vocab/Trainer";
import TopicProgress from "@/components/vocab/TopicProgress";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/vocab/[topic]">): Promise<Metadata> {
  const { topic } = await params;
  return { title: getTopic(topic)?.title ?? "Vocabulary" };
}

export default async function TopicPage({ params }: PageProps<"/vocab/[topic]">) {
  const { topic } = await params;
  const t = getTopic(topic);
  if (!t) notFound();
  const idx = TOPICS.indexOf(t);
  const prev = TOPICS[idx - 1];
  const next = TOPICS[idx + 1];

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/vocab" className="text-sm text-muted hover:text-ink">← All topics</Link>

      <div className="mt-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-accent">Topic {idx + 1} of {TOPICS.length}</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight">{t.title}</h1>
          <p className="mt-2 text-muted">{t.words.length} words · tap the speaker to listen</p>
        </div>
        <span className="text-5xl" aria-hidden>{t.icon}</span>
      </div>

      <div className="mt-6 max-w-sm"><TopicProgress ids={t.words.map((w) => w.id)} /></div>

      <div className="mt-8"><Trainer topic={t} /></div>

      <nav className="mt-12 grid grid-cols-2 gap-3 text-sm">
        {prev ? (
          <Link href={`/vocab/${prev.id}`} className="rounded-xl bg-tint p-4 hover:bg-line transition-colors">
            <span className="text-muted">← Previous</span>
            <p className="font-medium">{prev.title}</p>
          </Link>
        ) : <span />}
        {next && (
          <Link href={`/vocab/${next.id}`} className="rounded-xl bg-tint p-4 text-right hover:bg-line transition-colors">
            <span className="text-muted">Next →</span>
            <p className="font-medium">{next.title}</p>
          </Link>
        )}
      </nav>
    </div>
  );
}
