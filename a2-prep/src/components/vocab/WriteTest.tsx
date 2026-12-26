"use client";

import { useState } from "react";
import type { Topic, Word } from "@/data/vocab";
import { label, plural } from "@/data/vocab";
import { grade } from "@/lib/vocabProgress";
import { shuffle, speak } from "@/lib/speak";

// Test: see the English, type the German (nouns with der/die/das).
const norm = (s: string) =>
  s.toLowerCase().replace(/ß/g, "ss").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
const umlautFree = (s: string) => s.replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");
const answer = (w: Word) => label(w).replace(/^sich /, "");

function check(input: string, w: Word): "right" | "almost" | "wrong" {
  const a = norm(input).replace(/^sich /, "");
  const b = norm(answer(w));
  if (a === b) return "right";
  if (umlautFree(a) === umlautFree(b)) return "almost"; // only umlauts missing
  if (a.split(" ").pop() === b.split(" ").pop()) return "almost"; // right word, wrong article
  return "wrong";
}

export default function WriteTest({ topic }: { topic: Topic }) {
  const [deck, setDeck] = useState(() => shuffle(topic.words));
  const [i, setI] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<null | "right" | "almost" | "wrong">(null);
  const [wrong, setWrong] = useState<Word[]>([]);
  const [score, setScore] = useState(0);

  const w = deck[i];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (result) return next();
    if (!input.trim()) return;
    const r = check(input, w);
    setResult(r);
    grade(w.id, r === "right");
    if (r === "right") setScore((s) => s + 1);
    else setWrong((l) => [...l, w]);
    speak(label(w));
  }
  function next() {
    setI((n) => n + 1);
    setInput("");
    setResult(null);
  }
  function restart(words: Word[]) {
    setDeck(shuffle(words));
    setI(0);
    setScore(0);
    setWrong([]);
    setInput("");
    setResult(null);
  }

  if (!w) {
    const pct = Math.round((score / deck.length) * 100);
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="text-sm text-muted">Test finished</p>
        <p className="mt-1 text-3xl font-semibold">{score} / {deck.length} <span className="text-lg text-muted">({pct}%)</span></p>
        <p className="mt-1 text-sm">{pct >= 90 ? "Ready for the test! 🎉" : pct >= 60 ? "Good, now practise the wrong ones." : "Keep going: do the flashcards once more, then test again."}</p>
        {wrong.length > 0 && (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line text-sm">
            {wrong.map((x) => (
              <li key={x.id} className="flex justify-between gap-3 px-3 py-2">
                <span className="font-medium">{label(x)}</span>
                <span className="text-muted text-right">{x.en}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {wrong.length > 0 && (
            <button onClick={() => restart(wrong)} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
              Test only the {wrong.length} wrong
            </button>
          )}
          <button onClick={() => restart(topic.words)} className="rounded-lg border border-line px-4 py-2 text-sm font-medium">
            Test all again
          </button>
        </div>
      </div>
    );
  }

  const tone = result === "right" ? "border-good bg-good-soft" : result === "almost" ? "border-pl bg-tint" : result === "wrong" ? "border-bad bg-bad-soft" : "border-line bg-surface";

  return (
    <form onSubmit={submit} className={`rounded-2xl border p-6 transition-colors ${tone}`}>
      <div className="flex justify-between text-xs text-muted">
        <span>Word {i + 1} of {deck.length}</span>
        <span>✓ {score}</span>
      </div>
      <div className="mt-2 h-1 rounded bg-line"><div className="h-1 rounded bg-accent" style={{ width: `${(i / deck.length) * 100}%` }} /></div>

      <p className="mt-6 text-sm text-muted">Write in German{w.art && w.art !== "pl" ? " (with der/die/das)" : w.art === "pl" ? " (plural: die …)" : ""}:</p>
      <p className="mt-1 text-2xl font-semibold">{w.en}</p>

      <input
        autoFocus
        value={input}
        onChange={(e) => setInput(e.target.value)}
        readOnly={!!result}
        autoCapitalize="off"
        autoComplete="off"
        spellCheck={false}
        placeholder="Type here…"
        className="mt-4 w-full rounded-xl border border-line bg-paper px-4 py-3 text-lg outline-none focus:border-accent"
      />
      {!result && (
        <div className="mt-2 flex gap-1">
          {["ä", "ö", "ü", "ß"].map((c) => (
            <button type="button" key={c} onClick={() => setInput((s) => s + c)} className="rounded-md border border-line px-3 py-1 text-sm">
              {c}
            </button>
          ))}
        </div>
      )}

      {result && (
        <div className="mt-4 text-sm">
          <p className="font-semibold">
            {result === "right" ? "✓ Richtig!" : result === "almost" ? "Almost: check the article or umlaut" : "✗ Not quite"}
          </p>
          <p className="mt-1 text-lg">{label(w)}</p>
          {w.extra && <p className="text-muted">{w.art ? `Plural: ${plural(w) ?? w.extra}` : `Perfekt: ${w.extra}`}</p>}
        </div>
      )}

      <div className="mt-5 flex gap-2">
        <button type="submit" className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white">
          {result ? "Next →" : "Check"}
        </button>
        {!result && (
          <button type="button" onClick={() => { setResult("wrong"); setWrong((l) => [...l, w]); grade(w.id, false); speak(label(w)); }} className="rounded-lg border border-line px-4 py-2 text-sm">
            Show answer
          </button>
        )}
      </div>
    </form>
  );
}
