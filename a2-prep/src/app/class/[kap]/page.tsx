import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CLASS_TOPICS, getClassTopic } from "@/data/classWords";
import ClassTabs from "@/components/vocab/ClassTabs";
import TopicProgress from "@/components/vocab/TopicProgress";
import { Container, PageHeader } from "@/components/ui";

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
  return (
    <Container size="sm">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Class tests", href: "/class" }, { label: t.title }]}
        eyebrow="My class"
        title={t.title}
        description={`${t.note} · ${t.words.length} words`}
        aside={<span className="text-5xl" aria-hidden>{t.icon}</span>}
      />
      <div className="max-w-sm"><TopicProgress ids={t.words.map((w) => w.id)} /></div>
      <div className="mt-8"><ClassTabs topic={t} /></div>
    </Container>
  );
}
