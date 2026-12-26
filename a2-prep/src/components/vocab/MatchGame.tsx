"use client";

import { useMemo, useState } from "react";
import type { Word } from "@/data/vocab";
import { label } from "@/data/vocab";
import { grade } from "@/lib/vocabProgress";
import { shuffle, speak } from "@/lib/speak";

// Tap a German word, then its meaning. 5 pairs per round.
const ROUND = 5;
const short = (en: string) => en.split(/[;(]/)[0].trim();

export default function MatchGame({ words }: { words: Word[] }) {
  const rounds = useMemo(() => {
    const s = shuffle(words);
    const out: Word[][] = [];
    for (let i = 0; i < s.length; i += ROUND) out.push(s.slice(i, i + ROUND));
    if (out.length > 1 && out[out.length - 1].length < 3) out[out.length - 2].push(...out.pop()!);
    return out;
  }, [words]);
  const [r, setR] = useState(0);
  const [game, setGame] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [shake, setShake] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState<Set<string>>(new Set());

  const round = rounds[r];
  const right = useMemo(() => (round ? shuffle(round) : []), [round, game]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!round) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="text-4xl" aria-hidden>🏆</p>
        <p className="mt-2 text-xl font-semibold">All matched!</p>
        <p className="mt-1 text-sm text-muted">{mistakes.size === 0 ? "No mistakes. Perfect!" : `${mistakes.size} word${mistakes.size > 1 ? "s" : ""} needed a second try.`}</p>
        <button onClick={() => { setR(0); setDone(new Set()); setMistakes(new Set()); setGame((g) => g + 1); }} className="mt-4 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white">
          Play again
        </button>
      </div>
    );
  }

  function tapGerman(w: Word) {
    if (done.has(w.id)) return;
    setPick(w.id);
    speak(label(w));
  }
  function tapEnglish(w: Word) {
    if (!pick || done.has(w.id)) return;
    if (pick === w.id) {
      const next = new Set(done).add(w.id);
      setDone(next);
      grade(w.id, !mistakes.has(w.id));
      setPick(null);
      if (round.every((x) => next.has(x.id))) setTimeout(() => { setR((n) => n + 1); setDone(new Set()); }, 600);
    } else {
      setMistakes((m) => new Set(m).add(pick));
      setShake(w.id);
      setTimeout(() => setShake(null), 400);
    }
  }

  const tile = "w-full rounded-xl border px-3 py-3 text-left text-sm transition-all";
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <div className="flex justify-between text-xs text-muted">
        <span>Round {r + 1} of {rounds.length}</span>
        <span>Tap a German word, then its meaning</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
        <div className="space-y-2">
          {round.map((w) => (
            <button key={w.id} onClick={() => tapGerman(w)} disabled={done.has(w.id)}
              className={`${tile} font-medium ${done.has(w.id) ? "border-good bg-good-soft opacity-50" : pick === w.id ? "border-accent bg-accent-soft ring-2 ring-accent" : "border-line hover:border-accent"}`}>
              {label(w)}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((w) => (
            <button key={w.id} onClick={() => tapEnglish(w)} disabled={done.has(w.id)}
              className={`${tile} ${done.has(w.id) ? "border-good bg-good-soft opacity-50" : shake === w.id ? "border-bad bg-bad-soft translate-x-1" : "border-line hover:border-accent"}`}>
              {short(w.en)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
