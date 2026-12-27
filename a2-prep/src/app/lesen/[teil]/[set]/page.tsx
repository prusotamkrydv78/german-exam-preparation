import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSet } from "@/data/lesen";
import { LEVELS } from "@/data/levels";
import Practice from "@/components/Practice";
import { Page, PageHead } from "@/components/ui";

// Every page is made at build time; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LEVELS.flatMap((l) => l.lesen).flatMap((t) => t.sets.map((s) => ({ teil: t.slug, set: s.slug })));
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

  const all = LEVELS.find((l) => l.lesen.includes(t))!.lesen.flatMap((x) => x.sets.map((y) => ({ href: `/lesen/${x.slug}/${y.slug}`, label: `Next: Teil ${x.number}` })));
  const next = all[all.findIndex((x) => x.href === `/lesen/${t.slug}/${s.slug}`) + 1] ?? null;

  return (
    <Page wide>
      <PageHead back={{ href: `/lesen/${t.slug}`, label: `Lesen Teil ${t.number}` }} title={s.title} />
      <Practice id={`${t.slug}/${s.slug}`} set={s} teilNumber={t.number} minutes={t.minutes} next={next} />
    </Page>
  );
}
