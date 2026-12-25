"use client";

import { useMemo, useState } from "react";
import { isNoun, kind, label, lessons, plural, type Topic, type Word } from "@/data/vocab";
import { grade, isKnown, useProgress } from "@/lib/vocabProgress";
import { shuffle, speak } from "@/lib/speak";
import SpeakButton from "./SpeakButton";
import { genderBorder, genderText } from "./gender";

type Mode = "list" | "cards" | "quiz" | "gender";

const STEPS: { id: Mode; n: number; label: string; hint: string }[] = [
  { id: "list", n: 1, label: "Read & listen", hint: "Meet the words" },
  { id: "cards", n: 2, label: "Flashcards", hint: "Learn them" },
  { id: "quiz", n: 3, label: "Quiz", hint: "Test yourself" },
  { id: "gender", n: 4, label: "der · die · das", hint: "Genders" },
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
      {/* Lesson picker */}
      <div>
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">Lessons</h2>
          <span className="text-xs text-muted">{chunks.length} lessons · about 12 words each</span>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {chunks.map((c, i) => {
            const known = c.filter((w) => isKnown(progress, w.id)).length;
            const done = known === c.length;
            const active = i === lesson;
            return (
              <button
                key={i}
                onClick={() => pickLesson(i)}
                aria-current={active}
                className={`shrink-0 w-24 rounded-xl border p-3 text-left transition-colors ${
                  active ? "border-ink bg-surface" : "border-line bg-surface hover:border-ink/30"
                }`}
              >
                <span className="flex items-center justify-between text-sm font-semibold">
                  {i + 1}
                  {done && <span className="text-good" aria-label="Done">✓</span>}
                </span>
                <span className="mt-2 block h-1 rounded-full bg-tint overflow-hidden">
                  <span className="block h-full bg-good" style={{ width: `${(known / c.length) * 100}%` }} />
                </span>
                <span className="mt-1.5 block text-[11px] text-muted">{known}/{c.length}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Steps */}
      <ol className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {steps.map((s) => {
          const active = s.id === mode;
          return (
            <li key={s.id}>
              <button
                onClick={() => go(s.id)}
                aria-current={active}
                className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  active ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-ink/30"
                }`}
              >
                <span className={`text-xs font-semibold ${active ? "text-accent" : "text-muted"}`}>Step {s.n}</span>
                <span className="block text-sm font-semibold">{s.label}</span>
                <span className="block text-xs text-muted">{s.hint}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8">
        {mode === "list" && <WordList words={words} />}
        {mode === "cards" && <Flashcards key={run} topic={lessonTopic} onRestart={() => setRun((r) => r + 1)} />}
        {mode === "quiz" && <Quiz key={run} topic={lessonTopic} pool={topic.words} onRestart={() => setRun((r) => r + 1)} />}
        {mode === "gender" && <GenderGame key={run} topic={lessonTopic} onRestart={() => setRun((r) => r + 1)} />}
      </div>

      {/* Guided next step */}
      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        {nextStep ? (
          <button onClick={() => go(nextStep.id)} className="flex-1 rounded-xl bg-ink px-5 py-3.5 font-medium text-paper hover:opacity-90">
            Next: {nextStep.label} →
          </button>
        ) : lesson < chunks.length - 1 ? (
          <button onClick={() => pickLesson(lesson + 1)} className="flex-1 rounded-xl bg-accent px-5 py-3.5 font-medium text-paper hover:opacity-90">
            Lesson {lesson + 2} →
          </button>
        ) : (
          <p className="flex-1 rounded-xl bg-good-soft px-5 py-3.5 text-center font-medium text-good">
            Last lesson of this topic. Come back tomorrow to review.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------------- Word list ---------------- */
function WordList({ words }: { words: Word[] }) {
  const progress = useProgress();
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const reveal = (id: string) => setShown((s) => new Set(s).add(id));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Tap 🔊 and repeat each word out loud.</p>
        <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-tint px-3 py-1.5 text-sm">
          <input
            type="checkbox"
            checked={hide}
            onChange={(e) => {
              setHide(e.target.checked);
              setShown(new Set());
            }}
            className="accent-[var(--accent)]"
          />
          Hide English (test yourself)
        </label>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {words.map((w) => {
          const k = kind(w);
          const pl = plural(w);
          const covered = hide && !shown.has(w.id);
          return (
            <li key={w.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className={`text-lg font-semibold leading-tight ${genderText(w)}`}>
                    {w.art && w.art !== "pl" && <span className="font-normal opacity-80">{w.art} </span>}
                    {w.art === "pl" && <span className="font-normal opacity-80">die </span>}
                    {w.word}
                  </p>
                  {k === "noun" && pl && <p className="mt-1 text-sm text-muted">Plural: <span className="text-ink">{pl}</span></p>}
                  {k === "noun" && w.art === "pl" && <p className="mt-1 text-sm text-muted">Plural only</p>}
                  {k === "noun" && isNoun(w) && !pl && <p className="mt-1 text-sm text-muted">No plural</p>}
                  {k === "verb" && <p className="mt-1 text-sm text-muted">Perfekt: <span className="text-ink">{w.extra}</span></p>}
                  {k === "other" && w.extra && <p className="mt-1 text-sm text-muted">{w.extra}</p>}
                </div>
                <SpeakButton text={label(w)} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                {covered ? (
                  <button onClick={() => reveal(w.id)} className="text-sm font-medium text-accent hover:underline">
                    Show meaning
                  </button>
                ) : (
                  <p className="text-[0.95rem]">{w.en}</p>
                )}
                {isKnown(progress, w.id) && <span className="text-xs font-medium text-good">✓ known</span>}
              </div>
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
