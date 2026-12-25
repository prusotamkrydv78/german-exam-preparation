"use client";

import { useState } from "react";
import { isNoun, label, type Topic } from "@/data/vocab";
import { grade, isKnown, useProgress } from "@/lib/vocabProgress";
import { shuffle, speak } from "@/lib/speak";
import SpeakButton from "./SpeakButton";
import { genderBorder, genderText } from "./gender";

type Mode = "list" | "cards" | "quiz" | "gender";

export default function Trainer({ topic }: { topic: Topic }) {
  const [mode, setMode] = useState<Mode>("list");
  const [run, setRun] = useState(0); // bump to restart a session
  const hasNouns = topic.words.some(isNoun);

  const tabs: { id: Mode; label: string; hint: string }[] = [
    { id: "list", label: "Word list", hint: "Read & listen" },
    { id: "cards", label: "Flashcards", hint: "Learn" },
    { id: "quiz", label: "Quiz", hint: "Test yourself" },
    ...(hasNouns ? [{ id: "gender" as Mode, label: "der · die · das", hint: "Genders" }] : []),
  ];

  return (
    <div>
      <div role="tablist" className="flex gap-1 overflow-x-auto rounded-xl bg-tint p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={mode === t.id}
            onClick={() => {
              setMode(t.id);
              setRun((r) => r + 1);
            }}
            className={`flex-1 min-w-max rounded-lg px-4 py-2 text-sm transition-colors ${
              mode === t.id ? "bg-surface font-semibold shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
            <span className="hidden sm:block text-xs font-normal text-muted">{t.hint}</span>
          </button>
        ))}
      </div>

      <div className="mt-8">
        {mode === "list" && <WordList topic={topic} />}
        {mode === "cards" && <Flashcards key={run} topic={topic} onRestart={() => setRun((r) => r + 1)} />}
        {mode === "quiz" && <Quiz key={run} topic={topic} onRestart={() => setRun((r) => r + 1)} />}
        {mode === "gender" && <GenderGame key={run} topic={topic} onRestart={() => setRun((r) => r + 1)} />}
      </div>
    </div>
  );
}

/* ---------------- Word list ---------------- */
function WordList({ topic }: { topic: Topic }) {
  const progress = useProgress();
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <ul className="divide-y divide-line">
        {topic.words.map((w) => (
          <li key={w.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
            <SpeakButton text={label(w)} />
            <div className="flex-1 min-w-0">
              <p className={`font-semibold ${genderText(w)}`}>{label(w)}</p>
              {w.extra && <p className="text-sm text-muted">{w.extra}</p>}
            </div>
            <p className="text-right text-muted max-w-[45%]">{w.en}</p>
            <span className="w-5 text-center text-good" aria-label={isKnown(progress, w.id) ? "Known" : undefined}>
              {isKnown(progress, w.id) ? "✓" : ""}
            </span>
          </li>
        ))}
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
function Quiz({ topic, onRestart }: { topic: Topic; onRestart: () => void }) {
  const [questions] = useState(() =>
    shuffle(topic.words)
      .slice(0, 10)
      .map((w) => ({
        w,
        toEnglish: Math.random() < 0.5,
        options: shuffle([w, ...shuffle(topic.words.filter((x) => x.id !== w.id)).slice(0, 3)]),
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
