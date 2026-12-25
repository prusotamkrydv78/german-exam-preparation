"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TOPICS, label } from "@/data/vocab";
import SpeakButton from "./SpeakButton";
import { genderText } from "./gender";

const norm = (s: string) =>
  s.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");

export default function Search() {
  const [q, setQ] = useState("");
  const index = useMemo(
    () => TOPICS.flatMap((t) => t.words.map((w) => ({ w, t, hay: norm(`${w.word} ${w.en} ${w.extra}`) }))),
    [],
  );
  const term = norm(q.trim());
  const results = term.length < 2 ? [] : index.filter((x) => x.hay.includes(term)).slice(0, 30);

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">Search words</span>
        <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search a German or English word…"
          className="w-full rounded-xl border border-line bg-surface py-3.5 pl-11 pr-4 outline-none focus:border-ink/40"
        />
      </label>

      {term.length >= 2 && (
        <div className="mt-2 overflow-hidden rounded-xl border border-line bg-surface">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-muted">No word found for “{q}”.</p>
          ) : (
            <ul className="divide-y divide-line max-h-96 overflow-y-auto">
              {results.map(({ w, t }) => (
                <li key={w.id} className="flex items-center gap-3 px-4 py-2.5">
                  <SpeakButton text={label(w)} />
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold ${genderText(w)}`}>{label(w)}</p>
                    {w.extra && <p className="text-xs text-muted">{w.extra}</p>}
                  </div>
                  <p className="text-sm text-muted text-right">{w.en}</p>
                  <Link href={`/vocab/${t.id}`} className="hidden sm:block text-xs text-muted hover:text-accent whitespace-nowrap">
                    {t.title} →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
