import type { Metadata } from "next";
import { TOPICS } from "@/data/vocab";
import TopicList from "@/components/TopicList";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Words" };

export default function VocabPage() {
  const total = TOPICS.reduce((n, t) => n + t.words.length, 0);
  return (
    <Page>
      <PageHead title="Words" meta={`${total.toLocaleString("en")} A2 words in ${TOPICS.length} topics, taught 12 at a time`} />
      <TopicList />
      <p className="mt-10 text-sm text-muted">
        Compare with the{" "}
        <a className="underline underline-offset-2 hover:text-ink" href="https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf" target="_blank" rel="noopener noreferrer">official Goethe A2 word list (PDF)</a>
      </p>
    </Page>
  );
}
