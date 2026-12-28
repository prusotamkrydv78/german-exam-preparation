import type { Metadata } from "next";
import { ALL_CLASS_WORDS, categoriesFor } from "@/data/classCategories";
import WordSet from "@/components/WordSet";

export const metadata: Metadata = { title: "Class words by meaning" };

export default function MeaningPage() {
  const units = categoriesFor(ALL_CLASS_WORDS).map((c) => ({ id: c.id, title: c.title, words: c.list }));
  return (
    <WordSet mix back={{ href: "/class", label: "Class words" }} title="Class words by meaning" name="Class words" units={units} />
  );
}
