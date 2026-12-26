import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TEILE, getTeil } from "@/data/lesen";
import BestScore from "@/components/BestScore";
import { Container, PageHeader } from "@/components/ui";

// All params are prerendered; skip instant-navigation validation for this dynamic segment.
export const instant = false;

export function generateStaticParams() {
  return TEILE.map((t) => ({ teil: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lesen/[teil]">): Promise<Metadata> {
  const { teil } = await params;
  const t = getTeil(teil);
  return { title: t ? `Lesen Teil ${t.number}: ${t.name}` : "Lesen" };
}

function Section({ title, items, tone }: { title: string; items: string[]; tone?: "warn" }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((it) => (
          <li key={it} className="flex gap-3 leading-relaxed">
            <span
              className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${tone === "warn" ? "bg-accent" : "bg-muted"}`}
            />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function TeilPage({ params }: PageProps<"/lesen/[teil]">) {
  const { teil } = await params;
  const t = getTeil(teil);
  if (!t) notFound();

  const idx = TEILE.indexOf(t);
  const next = TEILE[idx + 1];

  return (
    <Container size="sm">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Lesen", href: "/lesen" }, { label: `Teil ${t.number}` }]}
        eyebrow={`Teil ${t.number} of 4`}
        title={t.name}
        description={<span className="italic">{t.german}</span>}
      />

      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-4">
          <dt className="text-xs text-muted">Text</dt>
          <dd className="mt-1 text-sm font-medium">{t.textType}</dd>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <dt className="text-xs text-muted">Task</dt>
          <dd className="mt-1 text-sm font-medium">{t.task}</dd>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <dt className="text-xs text-muted">Suggested time</dt>
          <dd className="mt-1 text-sm font-medium">About {t.minutes} minutes</dd>
        </div>
      </dl>

      <Section title="How it works" items={t.howItWorks} />
      <Section title="Traps to watch for" items={t.traps} tone="warn" />
      <Section title="Strategy" items={t.strategy} />

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Practise</h2>
        <p className="mt-1 text-sm text-muted">Each set has 5 questions with explanations.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {t.sets.map((s, i) => (
            <Link
              key={s.slug}
              href={`/lesen/${t.slug}/${s.slug}`}
              className="group rounded-xl border border-line bg-surface p-5 hover:border-accent transition-colors"
            >
              <p className="text-xs text-muted">Set {i + 1} · {s.topic}</p>
              <h3 className="mt-1 font-semibold">{s.title}</h3>
              <div className="mt-4 flex items-center justify-between text-sm">
                <BestScore id={`${t.slug}/${s.slug}`} total={s.questions.length} />
                <span className="font-medium text-accent group-hover:underline">Start →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {next && (
        <Link
          href={`/lesen/${next.slug}`}
          className="mt-12 flex items-center justify-between rounded-xl bg-tint p-5 hover:bg-line transition-colors"
        >
          <span className="text-sm text-muted">Next part</span>
          <span className="font-medium">Teil {next.number}: {next.name} →</span>
        </Link>
      )}
    </Container>
  );
}
