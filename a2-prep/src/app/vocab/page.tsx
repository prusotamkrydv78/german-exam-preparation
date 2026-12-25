import type { Metadata } from "next";
import Link from "next/link";
import { GROUPS, TOPICS } from "@/data/vocab";
import TopicProgress from "@/components/vocab/TopicProgress";
import Overall from "@/components/vocab/Overall";
import Search from "@/components/vocab/Search";

export const metadata: Metadata = { title: "Vocabulary" };

export default function VocabPage() {
  const allIds = TOPICS.flatMap((t) => t.words.map((w) => w.id));
  const total = allIds.length;
  let n = 0;

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-sm font-medium text-accent">Wortschatz</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Vocabulary</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted leading-relaxed">
        {total.toLocaleString()} words for the A2 exam in {TOPICS.length} topics. Learn one topic a
        day: read the list, learn with flashcards, then test yourself.
      </p>

      <div className="mt-8"><Overall ids={allIds} /></div>

      <div className="mt-6"><Search /></div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-tint px-5 py-3 text-sm">
        <span className="text-muted">Colours show gender:</span>
        <span className="font-semibold text-der">der</span>
        <span className="font-semibold text-die">die</span>
        <span className="font-semibold text-das">das</span>
        <span className="font-semibold text-pl">plural</span>
      </div>

      {GROUPS.map((g, gi) => {
        const topics = TOPICS.filter((t) => t.group === g.id);
        if (!topics.length) return null;
        const words = topics.reduce((s, t) => s + t.words.length, 0);
        return (
          <section key={g.id} className="mt-14">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <h2 className="text-2xl font-semibold tracking-tight">
                <span className="text-muted font-normal mr-2">Part {gi + 1}</span>
                {g.title}
              </h2>
              <span className="text-sm text-muted">{topics.length} topics · {words} words</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {topics.map((t) => {
                n++;
                return (
                  <Link
                    key={t.id}
                    href={`/vocab/${t.id}`}
                    className="group flex flex-col rounded-xl border border-line bg-surface p-5 hover:border-accent transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-muted">Topic {n} · {t.words.length} words</p>
                        <h3 className="mt-1 font-semibold">{t.title}</h3>
                      </div>
                      <span className="text-2xl" aria-hidden>{t.icon}</span>
                    </div>
                    <div className="mt-5"><TopicProgress ids={t.words.map((w) => w.id)} /></div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <p className="mt-14 text-sm text-muted">
        Compare with the official{" "}
        <a className="underline hover:text-ink" href="https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf" target="_blank" rel="noopener noreferrer">
          Goethe A2 word list (PDF)
        </a>
        .
      </p>
    </div>
  );
}
