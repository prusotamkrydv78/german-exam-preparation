import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHoeren, hoerenId } from "@/data/hoeren";
import { LEVELS } from "@/data/levels";
import Listen from "@/components/Listen";
import { Page, PageHead } from "@/components/ui";

// Every page is made at build time; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LEVELS.flatMap((l) => l.hoeren).flatMap((t) => t.sets.map((s) => ({ teil: t.slug, set: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/hoeren/[teil]/[set]">): Promise<Metadata> {
  const { teil, set } = await params;
  const found = getHoeren(teil, set);
  return { title: found ? `Hören Teil ${found.teil.number} · ${found.set.title}` : "Hören practice" };
}

export default async function HoerenSetPage({ params }: PageProps<"/hoeren/[teil]/[set]">) {
  const { teil, set } = await params;
  const found = getHoeren(teil, set);
  if (!found) notFound();
  const { teil: t, set: s } = found;
  const all = LEVELS.find((l) => l.hoeren.includes(t))!.hoeren.flatMap((x) => x.sets.map((y) => ({ id: hoerenId(x.slug, y.slug), label: `Next: Teil ${x.number}` })));
  const next = all[all.findIndex((x) => x.id === hoerenId(t.slug, s.slug)) + 1];
  return (
    <Page>
      <PageHead back={{ href: "/hoeren", label: "Hören" }} title={s.title} meta={`Teil ${t.number}: ${t.name}`} />
      <Listen id={hoerenId(t.slug, s.slug)} set={s} teil={{ slug: t.slug, number: t.number, plays: t.plays }} next={next ? { href: `/${next.id}`, label: next.label } : null} />
    </Page>
  );
}
