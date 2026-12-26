import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOPICS, getTopic } from "@/data/vocab";
import Trainer from "@/components/vocab/Trainer";
import TopicProgress from "@/components/vocab/TopicProgress";
import { Container, PageHeader } from "@/components/ui";

// All params are prerendered; skip instant-navigation validation for this dynamic segment.
export const instant = false;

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
    <Container size="sm">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Wörter", href: "/vocab" }, { label: t.title }]}
        eyebrow={`Topic ${idx + 1} of ${TOPICS.length}`}
        title={t.title}
        description={`${t.words.length} words`}
        aside={<span className="text-5xl" aria-hidden>{t.icon}</span>}
      />

      <div className="max-w-sm"><TopicProgress ids={t.words.map((w) => w.id)} /></div>

      <div className="mt-5"><Trainer topic={t} /></div>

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
    </Container>
  );
}
