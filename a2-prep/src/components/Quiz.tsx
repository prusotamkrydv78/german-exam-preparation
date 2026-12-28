"use client";

import { useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import type { Quiz as Q } from "@/data/course";
import { countActivity } from "@/lib/activity";
import { GO } from "./session/parts";
import { panel } from "./ui";

/** Sentences with a gap, one at a time. onAll runs with the last answer, so leaving the page loses nothing. */
export default function Quiz({ q, onAll, end }: { q: Q[]; onAll: (right: number) => void; end: (right: number, again: () => void) => ReactNode }) {
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<string[]>([]);
  const count = (p: string[]) => q.filter((x, k) => p[k] === x.o[0]).length;
  const pick = (o: string) => {
    if (picks[i]) return;
    const all = [...picks, o];
    setPicks(all);
    countActivity();
    if (i === q.length - 1) onAll(count(all));
  };
  const x = q[i], picked = picks[i], ok = x && picked === x.o[0];
  return (
    <section className={`${panel} overflow-hidden`} aria-label="Try it">
      {!x ? (
        <div role="status" className="p-5 sm:p-8">
          <p className="font-sign text-6xl font-bold tabular-nums">{count(picks)}<span className="text-muted"> / {q.length}</span></p>
          {end(count(picks), () => { setPicks([]); setI(0); })}
        </div>
      ) : (
        <>
          <div key={i} className="rise p-5 sm:p-8">
            <div className="flex items-baseline justify-between gap-4"><h2 className="text-2xl font-bold">Fill the gap</h2><span className="tabular-nums text-muted">{i + 1} of {q.length}</span></div>
            <p lang="de" className="mt-5 font-serif text-3xl font-medium leading-tight sm:text-5xl">{x.s.split("___")[0]}{picked ? <span className="rounded-md bg-mark px-1.5 text-on-mark">{x.o[0]}</span> : <span aria-label="gap" className="inline-block w-20 border-b-4 border-ink sm:w-28" />}{x.s.split("___")[1]}</p>
            <div className={`mt-7 grid gap-2.5 ${x.o.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
              {[...x.o].sort((a, b) => a.localeCompare(b, "de")).map((o) => {
                const good = !!picked && o === x.o[0], bad = picked === o && !good;
                return <button key={o} lang="de" disabled={!!picked} onClick={() => pick(o)} className={`flex min-h-16 items-center justify-between gap-3 rounded-lg border-2 px-5 text-left font-serif text-xl font-medium transition-colors ${good ? "border-good bg-good-soft" : bad ? "border-bad bg-bad-soft" : "border-line hover:bg-tint disabled:opacity-50"}`}>{o}{good && <Check size={22} strokeWidth={2.5} className="shrink-0 text-good" aria-label="right" />}{bad && <X size={22} strokeWidth={2.5} className="shrink-0 text-bad" aria-label="wrong" />}</button>;
              })}
            </div>
          </div>
          <div aria-live="polite" className={picked ? (ok ? "bg-good text-surface" : "bg-bad text-surface") : "h-20"}>
            {picked && (
              <div className="rise flex min-h-20 flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
                <p className="flex-1"><span className="font-sign text-2xl font-bold">{ok ? "Richtig" : "Noch nicht"}</span>{!ok && <span className="block">The right answer: <span lang="de" className="font-serif text-lg font-medium">{x.o[0]}</span></span>}</p>
                <button autoFocus onClick={() => setI(i + 1)} className={GO}>{i === q.length - 1 ? "See the result" : "Continue"}</button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
