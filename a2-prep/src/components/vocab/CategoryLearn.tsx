"use client";

import { useMemo, useState } from "react";
import type { Word } from "@/data/vocab";
import { label, plural } from "@/data/vocab";
import { categoriesFor, type CategoryGroup } from "@/data/classCategories";
import { isKnown, useProgress } from "@/lib/vocabProgress";
import { speak } from "@/lib/speak";
import { Flashcards } from "./Trainer";
import MatchGame from "./MatchGame";
import WriteTest from "./WriteTest";
import { genderText } from "./gender";

type Mode = "look" | "match" | "cards" | "test";
const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "look", label: "👀 Look", hint: "See & hear" },
  { id: "match", label: "🧩 Match", hint: "Pair them" },
  { id: "cards", label: "🃏 Cards", hint: "Flip & rate" },
  { id: "test", label: "✍️ Write", hint: "Type it" },
];

export default function CategoryLearn({ words }: { words: Word[] }) {
  const groups = useMemo(() => categoriesFor(words), [words]);
  const [open, setOpen] = useState<CategoryGroup | null>(null);
  const progress = useProgress();

  if (open) return <CategorySession group={open} groups={groups} onBack={() => setOpen(null)} onOpen={setOpen} />;

  return (
    <div>
      <p className="text-sm text-muted">Pick a group. Each one has only a few words that belong together, so they&apos;re quicker to remember.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {groups.map((g) => {
          const known = g.list.filter((w) => isKnown(progress, w.id)).length;
          const pct = Math.round((known / g.list.length) * 100);
          return (
            <button key={g.id} onClick={() => setOpen(g)} className="group rounded-2xl border border-line bg-surface p-4 text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-sm">
              <div className="flex items-start justify-between">
                <span className="text-3xl" aria-hidden>{g.icon}</span>
                {pct === 100 ? <span className="text-xs font-medium text-good">✓ done</span> : <span className="text-xs text-muted">{g.list.length} words</span>}
              </div>
              <p className="mt-2 font-semibold leading-tight">{g.title}</p>
              <p className="mt-0.5 text-xs text-muted">{g.hint}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-tint">
                <div className="h-full bg-good transition-all" style={{ width: `${pct}%` }} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CategorySession({ group, groups, onBack, onOpen }: { group: CategoryGroup; groups: CategoryGroup[]; onBack: () => void; onOpen: (g: CategoryGroup) => void }) {
  const [mode, setMode] = useState<Mode>("look");
  const [run, setRun] = useState(0);
  const idx = groups.findIndex((g) => g.id === group.id);
  const next = groups[idx + 1];
  const topic = { id: group.id, title: group.title, icon: group.icon, group: "class", words: group.list };
  const nextMode = MODES[MODES.findIndex((m) => m.id === mode) + 1];

  return (
    <div>
      <button onClick={onBack} className="text-sm text-muted hover:text-ink">← All groups</button>
      <div className="mt-3 flex items-center gap-3">
        <span className="text-4xl" aria-hidden>{group.icon}</span>
        <div>
          <h2 className="text-xl font-semibold">{group.title}</h2>
          <p className="text-sm text-muted">{group.list.length} words · {group.hint}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-1 rounded-xl bg-tint p-1">
        {MODES.map((m) => (
          <button key={m.id} onClick={() => { setMode(m.id); setRun((r) => r + 1); }} aria-pressed={mode === m.id}
            className={`rounded-lg px-1 py-2 text-xs sm:text-sm font-medium transition-colors ${mode === m.id ? "bg-surface shadow-sm text-ink" : "text-muted hover:text-ink"}`}>
            {m.label}
            <span className="hidden sm:block text-[11px] font-normal text-muted">{m.hint}</span>
          </button>
        ))}
      </div>

      <div className="mt-5" key={`${mode}-${run}`}>
        {mode === "look" && <LookList words={group.list} />}
        {mode === "match" && <MatchGame words={group.list} />}
        {mode === "cards" && <Flashcards topic={topic} onRestart={() => setRun((r) => r + 1)} limit={group.list.length} />}
        {mode === "test" && <WriteTest topic={topic} />}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {nextMode && (
          <button onClick={() => { setMode(nextMode.id); setRun((r) => r + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
            Next: {nextMode.label} →
          </button>
        )}
        {next && (
          <button onClick={() => { onOpen(next); setMode("look"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg border border-line px-4 py-2 text-sm font-medium">
            Next group: {next.icon} {next.title}
          </button>
        )}
      </div>
    </div>
  );
}

function LookList({ words }: { words: Word[] }) {
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">Tap a word to hear it.</p>
        <button onClick={() => { setHide((h) => !h); setShown(new Set()); }} className="rounded-lg border border-line px-3 py-1 text-xs font-medium">
          {hide ? "Show English" : "Hide English"}
        </button>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {words.map((w) => {
          const pl = plural(w);
          const visible = !hide || shown.has(w.id);
          return (
            <li key={w.id} className="rounded-xl border border-line bg-surface p-3">
              <button onClick={() => speak(label(w))} className={`text-left text-lg font-semibold ${genderText(w)}`}>
                {label(w)} <span aria-hidden className="text-sm text-muted">🔊</span>
              </button>
              {pl && <p className="text-xs text-muted">{pl}</p>}
              {!w.art && w.extra && <p className="text-xs text-muted">Perfekt: {w.extra}</p>}
              {visible ? (
                <p className="mt-1 text-sm">{w.en}</p>
              ) : (
                <button onClick={() => setShown((s) => new Set(s).add(w.id))} className="mt-1 text-sm text-accent">Show meaning</button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
