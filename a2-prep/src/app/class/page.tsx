import type { Metadata } from "next";
import Link from "next/link";
import { CLASS_TOPICS } from "@/data/classWords";
import TopicProgress from "@/components/vocab/TopicProgress";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Class tests" };

export default function ClassPage() {
  return (
    <Container size="md">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Class tests" }]}
        eyebrow="My class"
        title="Class chapter words"
        description="Words from your course chapters. Learn them step by step, then take the writing test."
      />
      <Link href="/class/meaning" className="mb-6 flex items-center gap-4 rounded-2xl border border-accent bg-accent-soft p-5 transition-colors hover:bg-tint">
        <span className="text-4xl" aria-hidden>🗂️</span>
        <span className="flex-1">
          <span className="block font-semibold">Learn by meaning (all Kapitel)</span>
          <span className="block text-sm text-muted">Small groups like feelings, money, offices and travel. Look, match, flip and write.</span>
        </span>
        <span aria-hidden className="text-xl">→</span>
      </Link>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-dashed border-line p-5 text-muted">
          <p className="text-2xl" aria-hidden>📄</p>
          <p className="mt-2 font-semibold text-ink">Kapitel 1–3</p>
          <p className="mt-1 text-sm">Test done ✓. The PDF file was empty, so its words aren&apos;t added yet.</p>
        </div>
        {CLASS_TOPICS.map((t) => (
          <Link key={t.id} href={`/class/${t.id}`} className="rounded-2xl border border-line bg-surface p-5 hover:border-accent transition-colors">
            <p className="text-2xl" aria-hidden>{t.icon}</p>
            <p className="mt-2 font-semibold">{t.title}</p>
            <p className="mt-1 text-sm text-muted">{t.note} · {t.words.length} words</p>
            <div className="mt-3"><TopicProgress ids={t.words.map((w) => w.id)} /></div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
