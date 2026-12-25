import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TEILE, getSet } from "@/data/lesen";
import Practice from "@/components/Practice";

export function generateStaticParams() {
  return TEILE.flatMap((t) => t.sets.map((s) => ({ teil: t.slug, set: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/lesen/[teil]/[set]">): Promise<Metadata> {
  const { teil, set } = await params;
  const found = getSet(teil, set);
  return { title: found ? `Teil ${found.teil.number} · ${found.set.title}` : "Lesen practice" };
}

export default async function SetPage({ params }: PageProps<"/lesen/[teil]/[set]">) {
  const { teil, set } = await params;
  const found = getSet(teil, set);
  if (!found) notFound();
  const { teil: t, set: s } = found;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href={`/lesen/${t.slug}`} className="text-sm text-muted hover:text-ink">
        ← Teil {t.number}: {t.name}
      </Link>
      <div className="mt-4 mb-8">
        <p className="text-sm font-medium text-accent">Lesen · Teil {t.number} · {s.topic}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{s.title}</h1>
      </div>
      <Practice id={`${t.slug}/${s.slug}`} set={s} teilNumber={t.number} />
    </div>
  );
}
