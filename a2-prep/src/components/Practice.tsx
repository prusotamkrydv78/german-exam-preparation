"use client";

import { useState } from "react";
import { AD_OPTIONS, type PracticeSet } from "@/data/lesen";
import { saveBest } from "@/lib/scores";
import Passage from "./Passage";

type Props = { id: string; set: PracticeSet; teilNumber: number };

export default function Practice({ id, set, teilNumber }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [showGloss, setShowGloss] = useState(false);

  const isAds = set.passage.kind === "ads";
  const answeredCount = Object.keys(answers).length;
  const total = set.questions.length;
  const score = set.questions.filter((q) => answers[q.id] === q.answer).length;

  function choose(qid: string, key: string) {
    if (checked) return;
    setAnswers((a) => ({ ...a, [qid]: key }));
  }

  function check() {
    setChecked(true);
    saveBest(id, score);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setAnswers({});
    setChecked(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* Reading text */}
      <div className="lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <Passage passage={set.passage} />
        </div>
        <div className="mt-3">
          <button
            onClick={() => setShowGloss((v) => !v)}
            className="text-sm font-medium text-muted hover:text-ink"
            aria-expanded={showGloss}
          >
            {showGloss ? "Hide" : "Show"} word help ({set.glossary.length} words)
          </button>
          {showGloss && (
            <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 rounded-xl bg-tint p-4 text-sm">
              {set.glossary.map((g) => (
                <div key={g.de} className="flex justify-between gap-3 border-b border-line/70 pb-1.5">
                  <dt className="font-medium">{g.de}</dt>
                  <dd className="text-muted text-right">{g.en}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {/* Questions */}
      <div>
        {checked && (
          <div
            className={`mb-6 rounded-2xl p-5 ${score === total ? "bg-good-soft" : "bg-tint"}`}
            role="status"
          >
            <p className="text-3xl font-semibold">
              {score} / {total}
            </p>
            <p className="mt-1 text-muted">
              {score === total
                ? "Perfect. You spotted every trap."
                : score >= 3
                  ? "Good. Read the explanations for the ones you missed."
                  : "Read each explanation carefully, then try again tomorrow."}
            </p>
          </div>
        )}

        <p className="mb-4 text-sm text-muted">
          {isAds
            ? "Which ad fits each person? Choose a–f, or x if no ad fits. One ad is not used."
            : teilNumber === 2
              ? "Where do you go? Choose a, b or c."
              : "Choose the right ending for each sentence."}
        </p>

        <ol className="space-y-4">
          {set.questions.map((q, i) => {
            const chosen = answers[q.id];
            const right = chosen === q.answer;
            const options = isAds
              ? AD_OPTIONS.map((k) => ({ key: k, text: "" }))
              : q.options;

            return (
              <li key={q.id} className="rounded-2xl border border-line bg-surface p-5">
                <p className="font-medium leading-relaxed">
                  <span className="mr-2 text-muted">{i + 1}</span>
                  {q.prompt}
                </p>

                <div className={isAds ? "mt-4 flex flex-wrap gap-2" : "mt-4 space-y-2"}>
                  {options.map((o) => {
                    const selected = chosen === o.key;
                    const isAnswer = q.answer === o.key;
                    let style = "border-line hover:border-ink/40";
                    if (selected && !checked) style = "border-ink bg-tint";
                    if (checked && isAnswer) style = "border-good bg-good-soft";
                    if (checked && selected && !isAnswer) style = "border-bad bg-bad-soft";

                    return (
                      <button
                        key={o.key}
                        onClick={() => choose(q.id, o.key)}
                        disabled={checked}
                        aria-pressed={selected}
                        className={`${isAds ? "h-11 w-11 justify-center" : "w-full text-left px-4 py-3"} flex items-center gap-3 rounded-xl border transition-colors disabled:cursor-default ${style}`}
                      >
                        <span className={`font-semibold ${isAds ? "" : "text-muted w-4"}`}>{o.key}</span>
                        {!isAds && <span className="leading-snug">{o.text}</span>}
                      </button>
                    );
                  })}
                </div>

                {checked && (
                  <div className={`mt-4 rounded-xl p-4 text-sm leading-relaxed ${right ? "bg-good-soft" : "bg-bad-soft"}`}>
                    <p className={`font-semibold ${right ? "text-good" : "text-bad"}`}>
                      {right ? "Correct" : chosen ? `Not quite. The answer is ${q.answer}.` : `No answer. The answer is ${q.answer}.`}
                    </p>
                    <p className="mt-1">{q.explain}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex items-center gap-3">
          {!checked ? (
            <>
              <button
                onClick={check}
                className="rounded-xl bg-accent px-6 py-3 font-medium text-paper hover:opacity-90 disabled:opacity-40"
                disabled={answeredCount === 0}
              >
                Check answers
              </button>
              <span className="text-sm text-muted">
                {answeredCount} of {total} answered
              </span>
            </>
          ) : (
            <button
              onClick={reset}
              className="rounded-xl border border-line bg-surface px-6 py-3 font-medium hover:border-ink/40"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
