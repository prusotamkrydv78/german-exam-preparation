import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TEILE, getSet } from "@/data/lesen";
import Practice from "@/components/Practice";
import { Container, PageHeader } from "@/components/ui";

// All params are prerendered; skip instant-navigation validation for this dynamic segment.
export const instant = false;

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
    <Container size="lg">
      <PageHeader
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Lesen", href: "/lesen" },
          { label: `Teil ${t.number}`, href: `/lesen/${t.slug}` },
          { label: s.title },
        ]}
        eyebrow={`Lesen · Teil ${t.number} · ${s.topic}`}
        title={s.title}
      />
      <Practice id={`${t.slug}/${s.slug}`} set={s} teilNumber={t.number} />
    </Container>
  );
}
