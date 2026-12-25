import type { Metadata } from "next";
import Link from "next/link";
import { TOPICS } from "@/data/vocab";
import TopicProgress from "@/components/vocab/TopicProgress";
import Overall from "@/components/vocab/Overall";

export const metadata: Metadata = { title: "Vocabulary" };

export default function VocabPage() {
  const allIds = TOPICS.flatMap((t) => t.words.map((w) => w.id));
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-sm font-medium text-accent">Wortschatz</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Vocabulary</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted leading-relaxed">
        The A2 exam groups texts by everyday topics. Learn one topic a day: read the list, learn
        with flashcards, then test yourself.
      </p>

      <div className="mt-8"><Overall ids={allIds} /></div>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-tint px-5 py-3 text-sm">
        <span className="text-muted">Colours show gender:</span>
        <span className="font-semibold text-der">der</span>
        <span className="font-semibold text-die">die</span>
        <span className="font-semibold text-das">das</span>
        <span className="font-semibold text-pl">plural</span>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t, i) => (
          <Link
            key={t.id}
            href={`/vocab/${t.id}`}
            className="group flex flex-col rounded-xl border border-line bg-surface p-5 hover:border-accent transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Topic {i + 1} · {t.words.length} words</p>
                <h2 className="mt-1 font-semibold">{t.title}</h2>
              </div>
              <span className="text-2xl" aria-hidden>{t.icon}</span>
            </div>
            <div className="mt-5"><TopicProgress ids={t.words.map((w) => w.id)} /></div>
          </Link>
        ))}
      </div>

      <p className="mt-10 text-sm text-muted">
        Want the full list? The official{" "}
        <a className="underline hover:text-ink" href="https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf" target="_blank" rel="noopener noreferrer">
          Goethe A2 word list (PDF)
        </a>{" "}
        has about 1,300 words.
      </p>
    </div>
  );
}
