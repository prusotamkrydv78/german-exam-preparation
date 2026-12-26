import type { Metadata } from "next";
import { ALL_CLASS_WORDS } from "@/data/classCategories";
import CategoryLearn from "@/components/vocab/CategoryLearn";
import TopicProgress from "@/components/vocab/TopicProgress";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "All class words by meaning" };

export default function MeaningPage() {
  return (
    <Container size="md">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Class tests", href: "/class" }, { label: "By meaning" }]}
        eyebrow="My class · all Kapitel"
        title="All words by meaning"
        description={`${ALL_CLASS_WORDS.length} words from every Kapitel, sorted into small groups of words that belong together.`}
      />
      <div className="max-w-sm"><TopicProgress ids={ALL_CLASS_WORDS.map((w) => w.id)} /></div>
      <div className="mt-8"><CategoryLearn words={ALL_CLASS_WORDS} /></div>
    </Container>
  );
}
