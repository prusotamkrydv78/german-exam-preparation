"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, Ear, Eye, EyeOff, PencilLine, Puzzle, Shapes, TextCursorInput } from "lucide-react";
import { isNoun, label, type Word } from "@/data/vocab";
import { isKnown, isStarted, readProgress, useProgress, type Progress } from "@/lib/vocabProgress";
import { useBest } from "@/lib/scores";
import { sayWord } from "@/lib/audio";
import { isCore } from "@/data/core";
import { otherForm } from "@/lib/answer";
import { useMarks, type Marks } from "@/lib/marks";
import { useSession, type SessionConfig } from "./session/Session";
import { Listen, WordCard } from "./session/parts";
import { mixedBatch, type Mode } from "./session/build";
import { genderText } from "./IndexCard";
import { Checked, Meaning, Sentence } from "./Meaning";
import ReportButton from "./ReportButton";
import { Bar, SkyHead, btn, panel } from "./ui";

export type Unit = { id: string; title: string; words: Word[] };

const PRACTICE: { mode: Mode; label: string; hint: string; Icon: typeof Copy }[] = [
  { mode: "cards", label: "Flashcards", hint: "Do you know the meaning?", Icon: Copy },
  { mode: "match", label: "Match pairs", hint: "Word and meaning", Icon: Puzzle },
  { mode: "listen", label: "Listen", hint: "Understand it by ear", Icon: Ear },
  { mode: "write", label: "Write it", hint: "Spell the German word", Icon: PencilLine },
  { mode: "gap", label: "Fill the sentence", hint: "Put the word in its gap", Icon: TextCursorInput },
  { mode: "forms", label: "Plural and Perfekt", hint: "Haus, Häuser", Icon: Shapes },
];

/** New words come in small portions, so that one sitting is about five minutes. A rest of one or two joins the last portion. */
const PORTION = 6;
const portion = (words: Word[]) => (words.length <= PORTION + 2 ? words : words.slice(0, PORTION));

type Props = { back: { href: string; label: string }; title: string; name: string; units: Unit[]; testId?: string; mix?: boolean };

/** One set of words (a topic, a Kapitel …): learn a few, look through one group card by card, then practise.
    mix: units are groups of similar words, so new words are taken from several of them. */
export default function WordSet({ back, title, name, units, testId, mix = false }: Props) {
  const p = useProgress();
  const { open, node } = useSession();
  const all = units.flatMap((u) => u.words);
  const known = all.filter((w) => isKnown(p, w.id)).length;
  const cores = all.filter((w) => isCore(w.id)).length, nouns = all.filter(isNoun).length;

  const fresh = (now: Progress) => (mix ? mixedBatch(units.map((u) => u.words), now, PORTION)
    : portion((units.find((u) => u.words.some((w) => !isStarted(now, w.id)))?.words ?? []).filter((w) => !isStarted(now, w.id))));
  const learn = (): SessionConfig => {
    const now = readProgress(), words = fresh(now);
    if (!words.length) return { title: name, mode: "cards", words: all, pool: all };
    const left = all.filter((w) => !isStarted(now, w.id)).length - words.length;
    return { title: name, mode: "learn", words, pool: all, ...(left > 0 && { next: { label: "Learn more words", config: learn } }) };
  };
  const words = fresh(p);
  const practise = (mode: Mode, list = all) => open({ title: name, mode, words: list, pool: all });

  return (
    <>
      <SkyHead back={back} title={title}>
        <div className="mt-4 flex max-w-sm items-center gap-3">
          <Bar value={known} total={all.length} onSky className="flex-1" />
          <span className="font-semibold tabular-nums">{known} of {all.length} known</span>
        </div>
        <div className="mt-5 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:items-center">
          <button onClick={() => open(learn())} className={btn.go}>{words.length ? `Learn ${words.length} new words` : "Practise 20 words"}</button>
          <p className="min-w-0 leading-snug">{words.length ? <span lang="de" className="font-serif text-lg">{words.map((w) => w.word).join(", ")}</span> : "You have met every word here. Now keep them"}</p>
        </div>
      </SkyHead>

      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <Deck units={units} p={p} onCheck={(list) => practise("cards", list)} />

        <section className="mt-12">
          <h2 className="text-3xl font-bold">Practise all {all.length} words</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {PRACTICE.filter((x) => (x.mode === "gap" ? cores > 0 : x.mode === "forms" ? all.some(otherForm) : true)).map(({ mode, label: l, hint, Icon }) => (
              <li key={mode}><PracticeButton onClick={() => practise(mode)} title={l} hint={hint} icon={<Icon size={24} strokeWidth={1.75} aria-hidden />} /></li>
            ))}
            {nouns > 0 && (
              <li><PracticeButton onClick={() => practise("articles")} title="der, die, das" hint={`${nouns} nouns`} icon={<span aria-hidden className="grid h-6 w-6 content-center gap-1"><i className="h-1.5 rounded-sm bg-der" /><i className="h-1.5 rounded-sm bg-die" /><i className="h-1.5 rounded-sm bg-das" /></span>} /></li>
            )}
          </ul>
        </section>
        {testId && <TestPanel testId={testId} count={all.length} onStart={() => open({ title: `Test: ${name}`, mode: "test", words: all, pool: all, testId })} />}
        <p className="mt-6 max-w-[60ch] text-sm text-muted">A word is known when you remember it on two different days. Looking through the cards is free and never counts against you.</p>
      </div>
      {node}
    </>
  );
}

/** One group, one word at a time. Nothing is graded here. */
function Deck({ units, p, onCheck }: { units: Unit[]; p: Progress; onCheck: (words: Word[]) => void }) {
  const [at, setAt] = useState<{ g: number; i: number } | null>(null);
  const [hide, setHide] = useState(false);
  const [seen, setSeen] = useState(false); // the hidden meaning of this word was opened
  const marks = useMarks();
  const g = at?.g ?? Math.max(0, units.findIndex((u) => u.words.some((w) => !isStarted(p, w.id)))), i = at?.i ?? 0;
  const unit = units[g], n = unit.words.length, w = unit.words[i], last = i === n - 1;
  const go = (to: { g: number; i: number }, sound = true) => { setAt(to); setSeen(false); if (sound) void sayWord(units[to.g].words[to.i]); };
  const met = (u: Unit) => u.words.filter((x) => isStarted(p, x.id)).length;
  const step = (d: number) => { if (i + d >= 0 && i + d < n) go({ g, i: i + d }); };

  return (
    <section className="mt-8" aria-label="Look through the words">
      <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <div>
          <h2 className="text-3xl font-bold">Look through</h2>
          <label className="mt-3 block lg:hidden">
            <span className="sr-only">Group</span>
            <select value={g} onChange={(e) => go({ g: Number(e.target.value), i: 0 }, false)} className="h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg font-medium">
              {units.map((u, k) => <option key={u.id} value={k}>{u.title} ({u.words.length})</option>)}
            </select>
          </label>
          <ul className="mt-3 hidden lg:block">
            {units.map((u, k) => (
              <li key={u.id}>
                <button onClick={() => go({ g: k, i: 0 }, false)} aria-current={k === g || undefined} className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-left leading-snug transition-colors ${k === g ? "bg-ink font-semibold text-paper" : "hover:bg-tint"}`}>
                  {u.title}
                  {met(u) === u.words.length ? <Check size={18} strokeWidth={2.5} className="shrink-0" aria-label="All met" /> : <span className="shrink-0 text-sm tabular-nums opacity-75">{met(u) ? `${met(u)}/${u.words.length}` : u.words.length}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 max-w-2xl" onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
          <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
            <p className="font-semibold tabular-nums" aria-live="polite">Word {i + 1} of {n}</p>
            <button onClick={() => { setHide(!hide); setSeen(false); }} aria-pressed={hide} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-medium transition-colors ${hide ? "bg-ink text-paper" : "bg-tint hover:bg-line"}`}>
              {hide ? <EyeOff size={18} strokeWidth={1.75} aria-hidden /> : <Eye size={18} strokeWidth={1.75} aria-hidden />}Hide meanings
            </button>
          </div>
          <div key={w.id} className="rise">
            <WordCard w={w} corner={<Listen w={w} />}>
              <div className="min-h-32">
                {hide && !seen
                  ? <button onClick={() => setSeen(true)} className="flex min-h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-line text-lg font-medium transition-colors hover:bg-tint">What does it mean? Tap to see</button>
                  : <><Meaning w={w} long className="text-3xl font-semibold" /><Sentence w={w} className="-ml-2 mt-2" /></>}
              </div>
            </WordCard>
          </div>
          <div className="mt-3 flex gap-3">
            <button onClick={() => step(-1)} disabled={i === 0} aria-label="Word before" className="inline-flex h-14 w-16 shrink-0 items-center justify-center rounded-lg border border-line bg-surface transition-colors hover:bg-tint disabled:opacity-35"><ArrowLeft size={22} strokeWidth={2} aria-hidden /></button>
            {last
              ? <button onClick={() => onCheck(unit.words)} className={`${btn.primary} h-14 flex-1 text-lg`}>Check what you remember</button>
              : <button onClick={() => step(1)} className={`${btn.primary} h-14 flex-1 text-lg`}>Next word<ArrowRight size={22} strokeWidth={2} aria-hidden /></button>}
          </div>
          <div className="mt-2 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1">
            {isStarted(p, w.id) && <Skills w={w} known={isKnown(p, w.id)} m={marks[w.id] ?? {}} />}
            <Checked w={w} />
            <ReportButton w={w} className="-mr-2 ml-auto" />
          </div>
          <details className="mt-2 border-t border-line pt-1">
            <summary className="flex min-h-11 cursor-pointer items-center font-medium underline underline-offset-4">All {n} words as a list</summary>
            <ul className="divide-y divide-line">
              {unit.words.map((x, k) => (
                <li key={x.id}>
                  <button onClick={() => go({ g, i: k })} aria-current={k === i || undefined} aria-label={`Show ${label(x)}`} className={`grid min-h-12 w-full grid-cols-2 items-center gap-4 rounded-md px-2 py-2 text-left transition-colors hover:bg-tint ${k === i ? "bg-tint" : ""}`}>
                    <span lang="de" className={`font-serif text-lg font-medium leading-snug break-words ${genderText(x)}`}>{label(x)}</span>
                    {!hide && <Meaning w={x} className="text-ui" />}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}

function PracticeButton({ onClick, title, hint, icon }: { onClick: () => void; title: string; hint: string; icon: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`${panel} flex h-full w-full flex-col gap-3 p-4 text-left transition-colors hover:bg-tint`}>
      {icon}
      <span><span className="block text-lg font-semibold leading-tight">{title}</span><span className="mt-0.5 block text-sm text-muted">{hint}</span></span>
    </button>
  );
}

function TestPanel({ testId, count, onStart }: { testId: string; count: number; onStart: () => void }) {
  const best = useBest(testId);
  return (
    <section className="mt-6 flex flex-col gap-5 rounded-xl bg-[var(--scene-field)] p-6 text-white sm:flex-row sm:items-center sm:p-8">
      <div className="flex-1">
        <h2 className="text-3xl font-bold">Practice test</h2>
        <p className="mt-1.5 text-lg leading-snug">Write all {count} words in German. No help, and your score at the end</p>
        {best !== null && <p className="mt-2 font-semibold">Best score: <span className="tabular-nums">{best}%</span></p>}
      </div>
      <button onClick={onStart} className="h-14 shrink-0 rounded-lg bg-white px-8 text-lg font-semibold text-on-mark transition-opacity hover:opacity-90">Start test</button>
    </section>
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
        <li key={name} className={`inline-flex items-center gap-1 text-sm ${ok ? "text-good" : "text-muted"}`}>
          {ok ? <Check size={14} strokeWidth={2} aria-hidden /> : <span aria-hidden className="h-2 w-2 rounded-full border border-current" />}
          {name}<span className="sr-only">{ok ? ": yes" : ": not yet"}</span>
        </li>
      ))}
    </ul>
  );
}
