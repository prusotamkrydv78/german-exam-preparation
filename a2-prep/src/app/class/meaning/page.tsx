import type { Metadata } from "next";
import { ALL_CLASS_WORDS, categoriesFor } from "@/data/classCategories";
import WordSet from "@/components/WordSet";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Class words by meaning" };

export default function MeaningPage() {
  const units = categoriesFor(ALL_CLASS_WORDS).map((c) => ({ id: c.id, title: c.title, words: c.list }));
  return (
    <Page>
      <PageHead back={{ href: "/class", label: "Class words" }} title="Class words by meaning" meta={`${ALL_CLASS_WORDS.length} words in ${units.length} groups that belong together`} />
      <WordSet mix name="Class words" units={units} />
    </Page>
  );
}
