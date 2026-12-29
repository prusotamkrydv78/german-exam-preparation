import type { Metadata } from "next";
import { CHECKED_COUNT, CORE_COUNT } from "@/data/core";
import { TOPIC_WORDS } from "@/data/allWords";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "How the word list was made" };

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="max-w-[65ch]"><h2 className="text-xl font-bold">{title}</h2><div className="mt-2 space-y-3 leading-relaxed">{children}</div></section>
);

export default function CreditsPage() {
  const extra = TOPIC_WORDS.length - CORE_COUNT;
  return (
    <Page>
      <PageHead back={{ href: "/settings", label: "Settings" }} title="How the word list was made" />
      <div className="space-y-8">
        <Part title="The words">
          <p>The list has {CORE_COUNT} core words{extra > 0 ? ` and ${extra.toLocaleString("en")} more` : ""}. It was written with the help of an AI model, sorted by everyday topics. The core words are the ones we judged most useful in daily life. This is not the official Goethe list and it may miss words that appear in an exam.</p>
          <p>Articles, plurals and Perfekt forms were compared by computer with Wikidata, an open database. Differences were looked at one by one.</p>
        </Part>
        <Part title="Meanings and sentences">
          <p>The Nepali meanings, the Nepali grammar texts and all example sentences are original. An AI model wrote them, and they can contain mistakes. A word says “Checked by a teacher” only after a person has checked both its German and its Nepali.</p>
          <p className="font-medium tabular-nums">Checked so far: {CHECKED_COUNT} of {CORE_COUNT}</p>
          <p>Found a mistake? Tap the flag on the word.</p>
        </Part>
        <Part title="Sound">
          <p>The voices are made by a computer. The man is the Thorsten voice, which its speaker, Thorsten Müller, gave to the public (CC0), in the Piper speech program. The women speak with Pocket TTS by Kyutai (CC BY 4.0). Their voices come from the VCTK recordings of the University of Edinburgh (CC BY 4.0). We cut the recordings and made them a little slower. They can say a word wrongly, so listen to a real speaker when you are unsure.</p>
        </Part>
        <Part title="Dictionary">
          <p>The dictionary has more than 100,000 German words from the English <a href="https://en.wiktionary.org/" className="underline underline-offset-2">Wiktionary</a>, written by its volunteers and prepared by <a href="https://kaikki.org/" className="underline underline-offset-2">Wiktextract (kaikki.org)</a>. How common a word is comes from <a href="https://github.com/hermitdave/FrequencyWords" className="underline underline-offset-2">FrequencyWords</a> by Hermit Dave, counted in film subtitles from OpenSubtitles.</p>
          <p>Both are free to use under <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline underline-offset-2">CC BY-SA 4.0</a>, and our dictionary files are too. We shortened the entries and put the forms into tables. The lines “In your course” are our own.</p>
        </Part>
        <Part title="Not an official product">
          <p>This is independent practice for learners preparing for the Goethe exams Start Deutsch 1 (A1) and Goethe-Zertifikat A2. It is not affiliated with or endorsed by the Goethe-Institut.</p>
        </Part>
        <Part title="Open tools"><p>Wikidata (CC0), Next.js and React (MIT), Lucide icons (ISC), and the fonts Gabarito, Figtree and Source Serif 4 (SIL Open Font License).</p></Part>
      </div>
    </Page>
  );
}
