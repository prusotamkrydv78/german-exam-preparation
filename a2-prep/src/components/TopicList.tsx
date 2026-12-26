"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search, Volume2, X } from "lucide-react";
import { GROUPS, TOPICS, label } from "@/data/vocab";
import { isKnown, isStarted, useProgress } from "@/lib/vocabProgress";
import { sayWord } from "@/lib/audio";
import { core } from "@/data/core";
import { genderText } from "./IndexCard";
import { Meaning } from "./Meaning";
import { Bar, SectionTitle, panel } from "./ui";

const norm = (s: string) => s.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
const FILTERS = ["All", "In progress", "Not started"] as const;

export default function TopicList() {
  const p = useProgress();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const index = useMemo(() => TOPICS.flatMap((t) => t.words.map((w) => ({ w, t, de: norm(w.word), hay: norm(`${w.word} ${w.en} ${w.extra} ${core(w.id)?.ne ?? ""}`) }))), []);
  const term = norm(q.trim());
  const searching = term.length >= 2;
  const rank = (x: (typeof index)[number]) => Number(x.de.startsWith(term)) + 2 * Number(x.de === term || (core(x.w.id)?.ne.split(/[,;] ?/) ?? []).includes(term));
  const results = searching
    ? index.filter((x) => x.hay.includes(term)).sort((a, b) => rank(b) - rank(a)).slice(0, 30)
    : [];

  const stats = new Map(TOPICS.map((t) => [t.id, {
    known: t.words.filter((w) => isKnown(p, w.id)).length,
    met: t.words.filter((w) => isStarted(p, w.id)).length,
  }]));
  const current = TOPICS.find((t) => stats.get(t.id)!.met < t.words.length)?.id;
  const visible = (id: string) => filter === "All" || (stats.get(id)!.met > 0) === (filter === "In progress");

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search German, Nepali or English</span>
          <Search size={18} strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search German, Nepali or English" className="h-11 w-full rounded-[10px] border border-line bg-surface pl-10 pr-10 outline-none placeholder:text-muted focus:border-ink" />
          {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-muted"><X size={16} strokeWidth={1.5} aria-hidden /></button>}
        </label>
        <div className="flex rounded-[10px] bg-tint p-1" role="group" aria-label="Filter topics">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`h-9 flex-1 whitespace-nowrap rounded-md px-3 text-sm transition-colors ${filter === f ? "bg-surface font-medium" : "text-muted hover:text-ink"}`}>{f}</button>
          ))}
        </div>
      </div>

      {searching ? (
        <ul className={`${panel} mt-4 divide-y divide-line overflow-hidden`} aria-live="polite">
          {results.length === 0 && <li className="p-5 text-muted">No word found for “{q}”</li>}
          {results.map(({ w, t }) => (
            <li key={w.id} className="flex items-center gap-2 px-2 py-1 sm:px-4">
              <button onClick={() => void sayWord(w)} aria-label={`Listen to ${label(w)}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"><Volume2 size={18} strokeWidth={1.5} aria-hidden /></button>
              <span lang="de" className={`min-w-0 flex-1 font-serif text-[17px] font-medium break-words ${genderText(w)}`}>{label(w)}</span>
              <span className="min-w-0 flex-1"><Meaning w={w} long className="text-[15px]" /></span>
              <Link href={`/vocab/${t.id}`} className="hidden text-sm text-muted hover:text-ink sm:block">{t.title}</Link>
            </li>
          ))}
        </ul>
      ) : (
        GROUPS.map((g) => {
          const topics = TOPICS.filter((t) => t.group === g.id && visible(t.id));
          if (!topics.length) return null;
          return (
            <section key={g.id} className="mt-8">
              <SectionTitle title={g.title} meta={`${topics.length} ${topics.length === 1 ? "topic" : "topics"}`} />
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {topics.map((t) => {
                  const s = stats.get(t.id)!;
                  return (
                    <li key={t.id}>
                      <Link href={`/vocab/${t.id}`} className={`${panel} flex h-[72px] items-center gap-3 px-4 transition-colors hover:bg-tint`}>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2"><span className="truncate font-medium">{t.title}</span>{t.id === current && <span className="shrink-0 rounded bg-mark px-1.5 text-xs leading-5 text-[#1b1b1a]">Next</span>}</span>
                          {s.met > 0 ? (
                            <span className="mt-2 flex items-center gap-3"><Bar value={s.known} total={t.words.length} className="flex-1" /><span className="text-sm tabular-nums text-muted">{s.known} / {t.words.length}</span></span>
                          ) : (
                            <span lang="de" className="mt-0.5 block truncate font-serif text-[15px] text-muted">{t.words.slice(0, 6).map((w) => w.word).join(", ")}</span>
                          )}
                        </span>
                        {s.met === 0 && <span className="text-sm tabular-nums text-muted">{t.words.length}</span>}
                        <ChevronRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
      {!searching && !TOPICS.some((t) => visible(t.id)) && <p className="mt-10 text-center text-muted">No topics here yet</p>}
    </div>
  );
}
