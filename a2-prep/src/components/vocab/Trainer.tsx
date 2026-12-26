"use client";

import { useMemo, useState } from "react";
import { isNoun, kind, label, lessons, plural, type Topic, type Word } from "@/data/vocab";
import { grade, isKnown, useProgress } from "@/lib/vocabProgress";
import { shuffle, speak } from "@/lib/speak";
import MatchGame from "./MatchGame";
import SpeakButton from "./SpeakButton";
import { genderBorder, genderText } from "./gender";

type Mode = "list" | "match" | "cards" | "quiz" | "gender";

const STEPS: { id: Mode; icon: string; label: string }[] = [
  { id: "list", icon: "👀", label: "Look" },
  { id: "match", icon: "🧩", label: "Match" },
  { id: "cards", icon: "🃏", label: "Cards" },
  { id: "quiz", icon: "✅", label: "Quiz" },
  { id: "gender", icon: "🎨", label: "der/die/das" },
];

export default function Trainer({ topic }: { topic: Topic }) {
  const progress = useProgress();
  const chunks = useMemo(() => lessons(topic.words), [topic.words]);
  const [lesson, setLesson] = useState(0);
  const [mode, setMode] = useState<Mode>("list");
  const [run, setRun] = useState(0); // bump to restart a session

  const words = chunks[lesson];
  const lessonTopic: Topic = { ...topic, words };
  const hasNouns = words.some(isNoun);
  const steps = STEPS.filter((s) => s.id !== "gender" || hasNouns);
  const stepIdx = steps.findIndex((s) => s.id === mode);
  const nextStep = steps[stepIdx + 1];

  const go = (m: Mode) => {
    setMode(m);
    setRun((r) => r + 1);
    document.getElementById("trainer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const pickLesson = (i: number) => {
    setLesson(i);
    go("list");
  };

  return (
    <div id="trainer" className="scroll-mt-20">
      {/* Lesson picker: one compact row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Lessons">
        <span className="shrink-0 text-xs font-semibold text-muted">Lesson</span>
        {chunks.map((c, i) => {
          const known = c.filter((w) => isKnown(progress, w.id)).length;
          const done = known === c.length;
          const active = i === lesson;
          return (
            <button
              key={i}
              onClick={() => pickLesson(i)}
              aria-current={active}
              title={`${known}/${c.length} known`}
              className={`relative shrink-0 h-9 min-w-9 rounded-full px-3 text-sm font-semibold transition-colors ${
                active ? "bg-ink text-paper" : done ? "bg-good-soft text-good" : "bg-tint text-ink hover:bg-line"
              }`}
            >
              {done && !active ? "✓" : i + 1}
            </button>
          );
        })}
      </div>

      {/* Steps: one segmented row */}
      <div className="sticky top-14 z-10 -mx-1 mt-4 bg-paper/90 px-1 py-2 backdrop-blur">
        <div className="flex gap-1 rounded-xl bg-tint p-1">
          {steps.map((s, i) => {
            const active = s.id === mode;
            const passed = i < stepIdx;
            return (
              <button
                key={s.id}
                onClick={() => go(s.id)}
                aria-current={active}
                className={`flex-1 rounded-lg px-1 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  active ? "bg-surface shadow-sm text-ink" : passed ? "text-good" : "text-muted hover:text-ink"
                }`}
              >
                <span aria-hidden className="block sm:inline sm:mr-1">{s.icon}</span>
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3">
        {mode === "list" && <WordList words={words} />}
        {mode === "match" && <MatchGame key={run} words={words} />}
        {mode === "cards" && <Flashcards key={run} topic={lessonTopic} onRestart={() => setRun((r) => r + 1)} />}
        {mode === "quiz" && <Quiz key={run} topic={lessonTopic} pool={topic.words} onRestart={() => setRun((r) => r + 1)} />}
        {mode === "gender" && <GenderGame key={run} topic={lessonTopic} onRestart={() => setRun((r) => r + 1)} />}
      </div>

      {/* Guided next step: pinned to the bottom of the screen */}
      <div className="sticky bottom-20 md:bottom-4 z-10 mt-6">
        {nextStep ? (
          <button onClick={() => go(nextStep.id)} className="w-full rounded-xl bg-ink px-5 py-3.5 font-medium text-paper shadow-lg hover:opacity-90">
            Next: {nextStep.icon} {nextStep.label} →
          </button>
        ) : lesson < chunks.length - 1 ? (
          <button onClick={() => pickLesson(lesson + 1)} className="w-full rounded-xl bg-accent px-5 py-3.5 font-medium text-paper shadow-lg hover:opacity-90">
            Lesson {lesson + 2} →
          </button>
        ) : (
          <p className="rounded-xl bg-good-soft px-5 py-3.5 text-center font-medium text-good">
            Last lesson of this topic. Come back tomorrow to review.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------------- Word list: compact rows ---------------- */
function WordList({ words }: { words: Word[] }) {
  const progress = useProgress();
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const reveal = (id: string) => setShown((s) => new Set(s).add(id));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-xs text-muted">Tap a word to hear it · say it out loud</p>
        <button
          onClick={() => { setHide((h) => !h); setShown(new Set()); }}
          aria-pressed={hide}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${hide ? "bg-accent text-paper" : "bg-tint"}`}
        >
          {hide ? "🙈 English hidden" : "Hide English"}
        </button>
      </div>

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {words.map((w) => {
          const k = kind(w);
          const pl = plural(w);
          const covered = hide && !shown.has(w.id);
          const sub = k === "noun" ? (pl ? pl : w.art === "pl" ? "plural only" : "") : k === "verb" ? w.extra : w.extra;
          return (
            <li key={w.id} className="grid grid-cols-[1fr_1fr] items-center gap-3 px-3 py-2.5 sm:px-4">
              <button onClick={() => speak(label(w))} className="min-w-0 text-left" title="Listen">
                <span className={`block font-semibold leading-tight ${genderText(w)}`}>
                  {label(w)}
                  {isKnown(progress, w.id) && <span className="ml-1 text-xs text-good" aria-label="known">✓</span>}
                </span>
                {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
              </button>
              {covered ? (
                <button onClick={() => reveal(w.id)} className="rounded-lg bg-tint px-2 py-1.5 text-sm text-muted hover:bg-line">
                  tap to see
                </button>
              ) : (
                <span className="text-sm leading-snug">{w.en}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- Finished screen ---------------- */
function Done({ title, text, onRestart }: { title: string; text: string; onRestart: () => void }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-10 text-center">
      <p className="text-4xl font-semibold">{title}</p>
      <p className="mt-2 text-muted">{text}</p>
      <button onClick={onRestart} className="mt-6 rounded-xl bg-accent px-6 py-3 font-medium text-paper hover:opacity-90">
        Go again
      </button>
    </div>
  );
}

function Progressbar({ i, n }: { i: number; n: number }) {
  return (
    <div className="mb-6">
      <div className="flex justify-between text-sm text-muted">
        <span>{i + 1} of {n}</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-tint overflow-hidden">
        <div className="h-full bg-accent transition-all" style={{ width: `${(i / n) * 100}%` }} />
      </div>
    </div>
  );
}

/* ---------------- Flashcards ---------------- */
// A session is at most 20 cards: words you don't know yet come first.
export function Flashcards({ topic, onRestart, limit = 20 }: { topic: Topic; onRestart: () => void; limit?: number }) {
  const progress = useProgress();
  const [deck] = useState(() => {
    const fresh = shuffle(topic.words.filter((w) => !isKnown(progress, w.id)));
    const known = shuffle(topic.words.filter((w) => isKnown(progress, w.id)));
    return [...fresh, ...known].slice(0, limit);
  });
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knew, setKnew] = useState(0);

  if (i >= deck.length)
    return <Done title={`${knew} / ${deck.length}`} text="Words you didn't know will come back tomorrow. Known words come back later." onRestart={onRestart} />;

  const w = deck[i];
  const flip = () => {
    if (!flipped) {
      setFlipped(true);
      speak(label(w));
    }
  };
  const answer = (k: boolean) => {
    grade(w.id, k);
    if (k) setKnew((n) => n + 1);
    setFlipped(false);
    setI((n) => n + 1);
  };

  return (
    <div className="mx-auto max-w-xl">
      <Progressbar i={i} n={deck.length} />
      <button
        onClick={flip}
        className={`w-full min-h-64 rounded-3xl border-2 bg-surface p-8 flex flex-col items-center justify-center text-center transition-colors ${flipped ? genderBorder(w) : "border-line hover:border-ink/30"}`}
      >
        {!flipped ? (
          <>
            <span className="text-2xl sm:text-3xl">{w.en}</span>
            <span className="mt-4 text-sm text-muted">Say the German word out loud, then tap to check</span>
          </>
        ) : (
          <>
            <span className={`text-3xl sm:text-4xl font-semibold ${genderText(w)}`}>{label(w)}</span>
            {w.extra && <span className="mt-2 text-muted">{w.extra}</span>}
            <span className="mt-1 text-sm text-muted">{w.en}</span>
            <SpeakButton text={label(w)} className="mt-3" />
          </>
        )}
      </button>

      {flipped ? (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={() => answer(false)} className="rounded-xl border border-bad px-4 py-3.5 font-medium text-bad hover:bg-bad-soft">
            Didn&apos;t know
          </button>
          <button onClick={() => answer(true)} className="rounded-xl bg-good px-4 py-3.5 font-medium text-paper hover:opacity-90">
            Knew it
          </button>
        </div>
      ) : (
        <p className="mt-5 text-center text-sm text-muted">Be honest: it decides when the word comes back.</p>
      )}
    </div>
  );
}

/* ---------------- Quiz ---------------- */
function Quiz({ topic, pool, onRestart }: { topic: Topic; pool?: Word[]; onRestart: () => void }) {
  const [questions] = useState(() =>
    shuffle(topic.words)
      .slice(0, 10)
      .map((w) => ({
        w,
        toEnglish: Math.random() < 0.5,
        options: shuffle([w, ...shuffle((pool ?? topic.words).filter((x) => x.id !== w.id)).slice(0, 3)]),
      })),
  );
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  if (i >= questions.length)
    return (
      <Done
        title={`${score} / ${questions.length}`}
        text={score === questions.length ? "Perfect!" : "Go back to Flashcards for the words you missed."}
        onRestart={onRestart}
      />
    );

  const q = questions[i];
  const choose = (id: string) => {
    if (picked) return;
    setPicked(id);
    const ok = id === q.w.id;
    if (ok) setScore((s) => s + 1);
    grade(q.w.id, ok);
    speak(label(q.w));
  };

  return (
    <div className="mx-auto max-w-xl">
      <Progressbar i={i} n={questions.length} />
      <div className="rounded-3xl border border-line bg-surface p-8 text-center">
        <p className="text-sm text-muted">{q.toEnglish ? "What does this mean?" : "How do you say this in German?"}</p>
        <p className={`mt-3 text-3xl font-semibold ${q.toEnglish ? genderText(q.w) : ""}`}>
          {q.toEnglish ? label(q.w) : q.w.en}
        </p>
        {q.toEnglish && <SpeakButton text={label(q.w)} className="mt-2" />}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {q.options.map((o) => {
          const isAnswer = o.id === q.w.id;
          let style = "border-line bg-surface hover:border-ink/40";
          if (picked && isAnswer) style = "border-good bg-good-soft";
          else if (picked === o.id) style = "border-bad bg-bad-soft";
          return (
            <button key={o.id} onClick={() => choose(o.id)} disabled={!!picked} className={`rounded-xl border-2 px-4 py-3.5 text-left transition-colors ${style}`}>
              {q.toEnglish ? o.en : label(o)}
            </button>
          );
        })}
      </div>
      {picked && (
        <button
          onClick={() => {
            setPicked(null);
            setI((n) => n + 1);
          }}
          className="mt-5 w-full rounded-xl bg-ink px-4 py-3.5 font-medium text-paper hover:opacity-90"
          autoFocus
        >
          Next →
        </button>
      )}
    </div>
  );
}

/* ---------------- der / die / das ---------------- */
function GenderGame({ topic, onRestart }: { topic: Topic; onRestart: () => void }) {
  const [deck] = useState(() => shuffle(topic.words.filter(isNoun)).slice(0, 20));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  if (i >= deck.length)
    return <Done title={`${score} / ${deck.length}`} text="Genders matter in Schreiben and Sprechen. Repeat until you get them all." onRestart={onRestart} />;

  const w = deck[i];
  const choose = (a: string) => {
    if (picked) return;
    setPicked(a);
    if (a === w.art) setScore((s) => s + 1);
    speak(label(w));
  };
  const colour: Record<string, string> = { der: "text-der", die: "text-die", das: "text-das" };

  return (
    <div className="mx-auto max-w-xl">
      <Progressbar i={i} n={deck.length} />
      <div className="rounded-3xl border border-line bg-surface p-10 text-center">
        <p className="text-sm text-muted">der, die or das?</p>
        <p className="mt-3 text-4xl font-semibold">{w.word}</p>
        <p className="mt-2 text-muted">{w.en}</p>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {["der", "die", "das"].map((a) => {
          let style = "border-line bg-surface hover:border-ink/40";
          if (picked && a === w.art) style = "border-good bg-good-soft";
          else if (picked === a) style = "border-bad bg-bad-soft";
          return (
            <button key={a} onClick={() => choose(a)} disabled={!!picked} className={`rounded-xl border-2 py-4 text-lg font-semibold ${colour[a]} ${style}`}>
              {a}
            </button>
          );
        })}
      </div>
      {picked && (
        <button
          onClick={() => {
            setPicked(null);
            setI((n) => n + 1);
          }}
          className="mt-5 w-full rounded-xl bg-ink px-4 py-3.5 font-medium text-paper hover:opacity-90"
          autoFocus
        >
          Next →
        </button>
      )}
    </div>
  );
}
