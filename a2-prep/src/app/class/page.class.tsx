import type { Metadata } from "next";
import { CLASS_TOPICS } from "@/data/classWords";
import { ALL_CLASS_WORDS } from "@/data/classCategories";
import ClassList from "@/components/ClassList";
import { Page, PageHead, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Class words" };

export default function ClassPage() {
  return (
    <Page>
      <PageHead title="Class words" meta="The words from your course chapters, grouped by meaning, with a practice test for each Kapitel" />
      <SectionTitle title="By Kapitel" />
      <ClassList rows={CLASS_TOPICS.map((t) => ({ href: `/class/${t.id}`, title: t.title, note: t.note, ids: t.words.map((w) => w.id), testId: `test/${t.id}` }))} />
      <p className="mt-3 text-sm text-muted">Kapitel 1 to 3 is missing: the PDF arrived empty, so its words could not be added yet.</p>
      <div className="mt-8"><SectionTitle title="All together" /></div>
      <ClassList rows={[{ href: "/class/meaning", title: "Every class word by meaning", note: "Feelings, money, offices, travel and more, across all Kapitel", ids: ALL_CLASS_WORDS.map((w) => w.id) }]} />
    </Page>
  );
}
