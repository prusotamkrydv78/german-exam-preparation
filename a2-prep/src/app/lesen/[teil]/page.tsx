import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeil } from "@/data/lesen";
import { LEVELS } from "@/data/levels";
import SetLink from "@/components/SetLink";
import { Page, PageHead, panel } from "@/components/ui";

const TEILE = LEVELS.flatMap((l) => l.lesen);

// Every page is made at build time; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return TEILE.map((t) => ({ teil: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lesen/[teil]">): Promise<Metadata> {
  const { teil } = await params;
  const t = getTeil(teil);
  return { title: t ? `Lesen Teil ${t.number}: ${t.name}` : "Lesen" };
}

function Tips({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="mb-1 text-xl font-bold">{title}</h2>
      <ul>
        {items.map((it) => <li key={it} className="border-b border-line py-3 text-ui leading-relaxed last:border-0">{it}</li>)}
      </ul>
    </section>
  );
}

export default async function TeilPage({ params }: PageProps<"/lesen/[teil]">) {
  const { teil } = await params;
  const t = getTeil(teil);
  if (!t) notFound();
  const own = LEVELS.find((l) => l.lesen.includes(t))!, next = own.lesen[own.lesen.indexOf(t) + 1];

  return (
    <Page>
      <PageHead
        back={{ href: "/lesen", label: "Lesen" }}
        title={`${own.name}, Teil ${t.number}: ${t.name}`}
        meta={`${t.textType}. ${t.task.replace(/[.]$/, "").replace(/[^?]$/, "$&.")} About ${t.minutes} minutes.`}
        aside={next && <Link href={`/lesen/${next.slug}`} className="hidden text-sm text-muted transition-colors hover:text-ink sm:block">Next: Teil {next.number}</Link>}
      />
      <div className={`${panel} divide-y divide-line overflow-hidden`}>
        {t.sets.map((s) => <SetLink key={s.slug} id={`${t.slug}/${s.slug}`} title={s.title} topic={s.topic} total={s.questions.length} />)}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <Tips title="How it works" items={t.howItWorks} />
        <Tips title="Traps" items={t.traps} />
        <Tips title="Strategy" items={t.strategy} />
      </div>
    </Page>
  );
}
