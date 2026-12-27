"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Copy, Ear, PencilLine, Play, Puzzle, Shapes, TextCursorInput, Volume2 } from "lucide-react";
import { isNoun, label, type Word } from "@/data/vocab";
import { isKnown, isStarted, useProgress } from "@/lib/vocabProgress";
import { useBest } from "@/lib/scores";
import { sayWord } from "@/lib/audio";
import { isCore } from "@/data/core";
import { otherForm } from "@/lib/answer";
import { useMarks, type Marks } from "@/lib/marks";
import { useSession, type SessionConfig } from "./session/Session";
import { Forms } from "./session/parts";
import { LEARN_SIZE, lessonSize, mixedBatch, type Mode } from "./session/build";
import { genderText } from "./IndexCard";
import { Checked, Meaning, Sentence } from "./Meaning";
import ReportButton from "./ReportButton";
import { Bar, btn, panel } from "./ui";

export type Unit = { id: string; title: string; words: Word[] };

const PRACTICE: { mode: Mode; label: string; hint: string; Icon: typeof Copy }[] = [
  { mode: "cards", label: "Flashcards", hint: "Do you know the meaning?", Icon: Copy },
  { mode: "match", label: "Match pairs", hint: "Word and meaning", Icon: Puzzle },
  { mode: "write", label: "Write it", hint: "Spell the German word", Icon: PencilLine },
  { mode: "gap", label: "Fill the sentence", hint: "Put the word in its gap", Icon: TextCursorInput },
  { mode: "listen", label: "Listen", hint: "Understand it by ear", Icon: Ear },
  { mode: "forms", label: "Plural and Perfekt", hint: "Haus, Häuser. Gehen, ist gegangen", Icon: Shapes },
];

/** One set of words (a topic, a Kapitel …) split into small units, with one clear next step.
    mix: units are groups of similar words, so new words are taken from several of them. */
export default function WordSet({ name, units, testId, mix = false }: { name: string; units: Unit[]; testId?: string; mix?: boolean }) {
  const p = useProgress();
  const { open, node } = useSession();
  const [shown, setShown] = useState<string | null>(null);
  const all = units.flatMap((u) => u.words);
  const known = all.filter((w) => isKnown(p, w.id)).length;
  const started = all.filter((w) => isStarted(p, w.id)).length;
  const nextIdx = units.findIndex((u) => u.words.some((w) => !isStarted(p, w.id)));
  const cores = all.filter((w) => isCore(w.id)).length;
  const next = nextIdx >= 0 ? units[nextIdx] : null;

  const mixed = mix ? mixedBatch(units.map((u) => u.words), p, LEARN_SIZE) : [];
  const learn = (i: number): SessionConfig => ({
    title: units[i].title,
    mode: "learn",
    words: units[i].words,
    pool: all,
    ...(units[i + 1] && { next: { label: `Next: ${units[i + 1].title}`, config: () => ({ title: units[i + 1].title, mode: "learn" as Mode, words: units[i + 1].words, pool: all }) } }),
  });
  const practise = (mode: Mode) => open({ title: name, mode, words: all, pool: all });
  const nouns = all.filter(isNoun).length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
      <div className="min-w-0">
        {/* The one next step */}
        <section className={`${panel} p-5`}>
          {next ? (
            <>
              <p className="text-sm text-muted">{started ? "Continue with" : "Start here"}</p>
              <h2 className="mt-0.5 text-xl font-medium">{mix ? "New words from different groups" : next.title}</h2>
              <p lang="de" className="mt-1 truncate font-serif text-muted">{(mix ? mixed : next.words).map((w) => w.word).join(", ")}</p>
              <button onClick={() => open(mix ? { title: name, mode: "learn", words: mixed, pool: all } : learn(nextIdx))} className={`${btn.primary} mt-4 w-full sm:w-auto`}>
                <Play size={18} strokeWidth={1.5} aria-hidden />
                Learn {mix ? mixed.length : lessonSize(next.words.length)} words
              </button>
            </>
          ) : (
            <>
              <h2 className="text-xl font-medium">You have met every word here</h2>
              <p className="mt-1 text-muted">Now keep them. Practise the weakest ones.</p>
              <button onClick={() => practise("cards")} className={`${btn.primary} mt-4 w-full sm:w-auto`}>Practise 20 weakest</button>
            </>
          )}
        </section>

        <ul className={`${panel} mt-4 divide-y divide-line overflow-hidden`}>
          {units.map((u, i) => {
            const met = u.words.filter((w) => isStarted(p, w.id)).length;
            const done = met === u.words.length;
            const isOpen = shown === u.id;
            return (
              <li key={u.id}>
                <div className="flex items-center gap-3 px-4 py-2.5">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm tabular-nums ${done ? "bg-good-soft text-good" : i === nextIdx && !mix ? "bg-mark text-[#1b1b1a]" : "bg-tint text-muted"}`}>
                    {done ? <Check size={16} strokeWidth={2} aria-label="Done" /> : i + 1}
                  </span>
                  <button onClick={() => setShown(isOpen ? null : u.id)} aria-expanded={isOpen} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{u.title}</span>
                      {met > 0 && !done ? (
                        <span className="block text-sm tabular-nums text-muted">{met} of {u.words.length} met</span>
                      ) : (
                        <span lang="de" className="block truncate font-serif text-[15px] text-muted">{u.words.slice(0, 5).map((w) => w.word).join(", ")}</span>
                      )}
                    </span>
                    <ChevronDown size={18} strokeWidth={1.5} className={`shrink-0 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                    <span className="sr-only">{isOpen ? "Hide" : "Show"} word list</span>
                  </button>
                  <button onClick={() => open(learn(i))} aria-label={`${done ? "Repeat" : "Learn"} ${u.title}`} className={btn.small}>{done ? "Repeat" : "Learn"}</button>
                </div>
                {isOpen && <WordTable words={u.words} />}
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-8">
        <section className={`${panel} p-5`}>
          <p className="flex items-baseline justify-between"><span className="text-muted">Known</span><span className="text-lg font-medium tabular-nums">{known}<span className="text-muted"> / {all.length}</span></span></p>
          <Bar value={known} total={all.length} className="mt-2.5" />
          <p className="mt-2.5 text-sm text-muted">A word is known when you remember it on two different days. Choosing and matching are only a warm-up.</p>
        </section>
        {testId && <TestPanel testId={testId} count={all.length} onStart={() => open({ title: `Test: ${name}`, mode: "test", words: all, pool: all, testId })} />}
        <section>
          <h2 className="mb-2 font-medium">Practise the whole set</h2>
          <ul className={`${panel} divide-y divide-line overflow-hidden`}>
            {PRACTICE.filter((x) => (x.mode === "gap" ? cores > 0 : x.mode === "forms" ? all.some(otherForm) : true)).map(({ mode, label: l, hint, Icon }) => (
              <li key={mode}><PracticeRow onClick={() => practise(mode)} title={l} hint={hint} icon={<Icon size={18} strokeWidth={1.5} aria-hidden />} /></li>
            ))}
            {nouns > 0 && (
              <li><PracticeRow onClick={() => practise("articles")} title="der, die, das" hint={`${nouns} nouns`} icon={<span aria-hidden className="grid w-[18px] gap-[3px]"><i className="h-1 rounded-sm bg-der" /><i className="h-1 rounded-sm bg-die" /><i className="h-1 rounded-sm bg-das" /></span>} /></li>
            )}
          </ul>
        </section>
      </aside>
      {node}
    </div>
  );
}

function PracticeRow({ onClick, title, hint, icon }: { onClick: () => void; title: string; hint: string; icon: React.ReactNode }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-tint">
      <span className="text-muted">{icon}</span>
      <span className="flex-1"><span className="block text-[15px] font-medium leading-snug">{title}</span><span className="block text-sm text-muted">{hint}</span></span>
      <ArrowRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden />
    </button>
  );
}

function TestPanel({ testId, count, onStart }: { testId: string; count: number; onStart: () => void }) {
  const best = useBest(testId);
  return (
    <section className={`${panel} p-5`}>
      <h2 className="font-medium">Practice test</h2>
      <p className="mt-1 text-sm text-muted">Write all {count} words in German. No help, and your score at the end.</p>
      {best !== null && <p className="mt-2 text-sm">Best score: <span className="font-medium tabular-nums">{best}%</span></p>}
      <button onClick={onStart} className={`${btn.secondary} mt-3 h-11 w-full`}>Start test</button>
    </section>
  );
}

function WordTable({ words }: { words: Word[] }) {
  const p = useProgress();
  const marks = useMarks();
  return (
    <ul className="border-t border-line bg-paper px-2 py-1.5 sm:px-4">
      {words.map((w) => (
        <li key={w.id} className="border-b border-line py-1.5 last:border-0">
          <div className="flex items-start gap-2">
            <button onClick={() => void sayWord(w)} aria-label={`Listen to ${label(w)}`} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-tint">
              <Volume2 size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
              <span className="min-w-0">
                <span lang="de" className={`block font-serif text-[17px] font-medium leading-snug break-words ${genderText(w)}`}>{label(w)}</span>
                <Forms w={w} className="block text-sm leading-snug" />
              </span>
            </button>
            <span className="w-[42%] shrink-0 pt-1.5"><Meaning w={w} long className="text-[15px]" /></span>
          </div>
          <Sentence w={w} />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2">
            {isStarted(p, w.id) && <Skills w={w} known={isKnown(p, w.id)} m={marks[w.id] ?? {}} />}
            <Checked w={w} />
            <ReportButton w={w} className="-my-2 -mr-2 ml-auto" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** What already works for this word, and what still needs practice. */
function Skills({ w, known, m }: { w: Word; known: boolean; m: Marks }) {
  const list: [string, boolean][] = [
    ["Meaning", known],
    ["Writing", m.w === 1],
    ...(isNoun(w) ? ([["Article", m.a === 1]] as [string, boolean][]) : []),
    ...(otherForm(w) ? ([[w.art ? "Plural" : "Perfekt", m.f === 1]] as [string, boolean][]) : []),
  ];
  return (
    <ul className="flex flex-wrap gap-x-3" aria-label="Your progress with this word">
      {list.map(([name, ok]) => (
        <li key={name} className={`inline-flex items-center gap-1 text-xs ${ok ? "text-good" : "text-muted"}`}>
          {ok ? <Check size={12} strokeWidth={2} aria-hidden /> : <span aria-hidden className="h-2 w-2 rounded-full border border-current" />}
          {name}<span className="sr-only">{ok ? ": yes" : ": not yet"}</span>
        </li>
      ))}
    </ul>
  );
}
