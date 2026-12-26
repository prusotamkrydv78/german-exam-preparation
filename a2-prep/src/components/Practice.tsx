"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Languages, X } from "lucide-react";
import { AD_OPTIONS, type Gloss, type PracticeSet, type Question } from "@/data/lesen";
import { saveBest } from "@/lib/scores";
import { countActivity } from "@/lib/activity";
import Passage, { passageText } from "./Passage";
import { btn, panel } from "./ui";

type Props = { id: string; set: PracticeSet; teilNumber: number; minutes: number; next: { href: string; label: string } | null };

// The explanations quote the text. Find those quotes so we can highlight them.
function evidence(q: Question, text: string): string[] {
  return [...q.explain.matchAll(/"([^"]+)"/g)]
    .flatMap((m) => m[1].split("…"))
    .map((s) => s.trim().replace(/[.,:;]$/, ""))
    .filter((s) => s.length > 5 && text.includes(s));
}

export default function Practice({ id, set, teilNumber, minutes, next }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [view, setView] = useState<"text" | "questions">("text");
  const [help, setHelp] = useState(false);
  const [word, setWord] = useState<Gloss | null>(null);
  const [proof, setProof] = useState<string | null>(null);
  const [warned, setWarned] = useState(false);
  const [took, setTook] = useState<number | null>(null);
  const startedAt = useRef(0);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);

  const isAds = set.passage.kind === "ads";
  const total = set.questions.length;
  const answered = Object.keys(answers).length;
  const score = set.questions.filter((q) => answers[q.id] === q.answer).length;
  const text = passageText(set.passage);
  const proofQ = set.questions.find((q) => q.id === proof);

  useEffect(() => {
    if (proof) textRef.current?.querySelector("mark,[data-evidence]")?.scrollIntoView({ block: "center" });
  }, [proof, view]);

  const jump = (qid: string) => {
    setView("questions");
    requestAnimationFrame(() => document.getElementById(`q-${qid}`)?.scrollIntoView({ block: "center" }));
  };
  const choose = (qid: string, key: string) => !checked && setAnswers((a) => ({ ...a, [qid]: key }));
  const check = () => {
    const open = set.questions.find((q) => !answers[q.id]);
    if (open && !warned) { setWarned(true); jump(open.id); return; }
    setChecked(true);
    setTook(Math.max(1, Math.round((Date.now() - startedAt.current) / 60_000)));
    saveBest(id, score);
    countActivity(set.questions.length);
    setView("questions");
    window.scrollTo({ top: 0 });
  };
  const reset = () => {
    setAnswers({}); setChecked(false); setProof(null); setWarned(false); setTook(null); setView("text");
    startedAt.current = Date.now();
    window.scrollTo({ top: 0 });
  };

  const task = isAds
    ? "Which ad fits each person? Choose x if none fits."
    : teilNumber === 2 ? "Where do you go? Choose a, b or c." : "Choose the right answer: a, b or c.";

  return (
    <div>
      {/* Phone: switch between text and questions */}
      <div className="sticky top-0 z-10 -mx-4 bg-paper px-4 pb-3 pt-1 lg:hidden">
        <div className="grid grid-cols-2 rounded-[10px] bg-tint p-1" role="group" aria-label="Show">
          {(["text", "questions"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`h-10 rounded-md text-[15px] transition-colors ${view === v ? "bg-surface font-medium" : "text-muted"}`}>
              {v === "text" ? "Text" : `Questions ${answered}/${total}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <section aria-label="Text" className={`${view === "text" ? "" : "hidden"} ${panel} lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100dvh-3rem)] lg:flex-col`}>
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2">
            <p className="min-w-0 text-[15px]" aria-live="polite">
              {word ? <><span lang="de" className="font-serif font-medium">{word.de}</span> <span className="text-muted">= {word.en}</span></> : <span className="text-muted">{help ? "Tap an underlined word" : `Aim for about ${minutes} minutes`}</span>}
            </p>
            <button onClick={() => { setHelp((h) => !h); setWord(null); }} aria-pressed={help} className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ${help ? "bg-mark text-[#1b1b1a]" : "bg-tint hover:bg-line"}`}>
              <Languages size={16} strokeWidth={1.5} aria-hidden /> Word help
            </button>
          </div>
          <div ref={textRef} className="overflow-y-auto p-5 sm:p-7">
            <Passage passage={set.passage} marks={proofQ ? evidence(proofQ, text) : []} markAd={proofQ?.answer} glossary={help ? set.glossary : []} onWord={setWord} />
            {help && (
              <dl className="mt-6 grid gap-x-6 border-t border-line pt-3 text-[15px] sm:grid-cols-2">
                {set.glossary.map((g) => (
                  <div key={g.de} className="flex justify-between gap-3 py-1.5"><dt lang="de" className="font-serif font-medium">{g.de}</dt><dd className="text-right text-muted">{g.en}</dd></div>
                ))}
              </dl>
            )}
          </div>
        </section>

        <section aria-label="Questions" className={view === "questions" ? "" : "hidden lg:block"}>
          {checked ? (
            <div role="status" className={`${panel} mb-4 p-5`}>
              <p className="text-4xl font-medium tabular-nums tracking-tight">{score}<span className="text-muted"> / {total}</span></p>
              <p className="mt-1 text-muted">
                {score === total ? "All correct" : "Read why under each question you missed"}
                {took !== null && ` · ${took} min, aim for ${minutes}`}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={reset} className={btn.secondary}>Try again</button>
                {next && <Link href={next.href} className={btn.primary}>{next.label}</Link>}
              </div>
            </div>
          ) : (
            <p className="mb-3 text-muted">{task}</p>
          )}

          <ol className="space-y-3">
            {set.questions.map((q, i) => {
              const chosen = answers[q.id];
              const ok = chosen === q.answer;
              const missing = warned && !checked && !chosen;
              const hasProof = checked && (evidence(q, text).length > 0 || (isAds && q.answer !== "x"));
              const options = isAds ? AD_OPTIONS.map((k) => ({ key: k, text: "" })) : q.options;
              return (
                <li key={q.id} id={`q-${q.id}`} className={`scroll-mt-24 rounded-2xl border bg-surface p-4 sm:p-5 ${missing ? "border-warn" : "border-line"}`}>
                  <fieldset>
                    <legend lang="de" className="flex gap-2.5 font-medium leading-relaxed"><span className="tabular-nums text-muted">{i + 1}</span>{q.prompt}</legend>
                    <div className={isAds ? "mt-3 grid grid-cols-7 gap-1.5" : "mt-3 space-y-2"}>
                      {options.map((o) => {
                        const on = chosen === o.key;
                        const right = q.answer === o.key;
                        const style = checked
                          ? right ? "border-good bg-good-soft" : on ? "border-bad bg-bad-soft" : "border-line opacity-60"
                          : on ? "border-ink bg-mark-soft" : "border-line hover:bg-tint";
                        return (
                          <button key={o.key} type="button" lang="de" onClick={() => choose(q.id, o.key)} aria-pressed={on} aria-disabled={checked} className={`flex min-h-12 w-full items-center gap-3 rounded-[10px] border transition-colors ${isAds ? "justify-center font-medium" : "px-3.5 py-2 text-left"} ${style}`}>
                            <span className={isAds ? "" : "w-4 shrink-0 text-muted"}>{o.key}</span>
                            {!isAds && <span className="flex-1 leading-snug">{o.text}</span>}
                            {!isAds && checked && right && <Check size={18} className="shrink-0 text-good" aria-label="Correct answer" />}
                            {!isAds && checked && on && !right && <X size={18} className="shrink-0 text-bad" aria-label="Your answer" />}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  {missing && <p className="mt-2 text-sm text-warn">Not answered yet. In the exam, always guess: wrong answers cost nothing</p>}
                  {checked && (
                    <div className="mt-4 border-t border-line pt-3 text-[15px] leading-relaxed">
                      <p className={`flex items-center gap-1.5 font-medium ${ok ? "text-good" : "text-bad"}`}>
                        {ok ? <Check size={18} aria-hidden /> : <X size={18} aria-hidden />}
                        {ok ? "Correct" : `${chosen ? `You chose ${chosen}` : "No answer"}, the answer is ${q.answer}`}
                      </p>
                      <p className="mt-1">{q.explain}</p>
                      {hasProof && (
                        <button onClick={() => { setProof(q.id); setView("text"); }} className={`${btn.small} mt-2.5 ${proof === q.id ? "bg-mark! text-[#1b1b1a]!" : ""}`}>Show in the text</button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {!checked && (
        <div className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-10 -mx-4 mt-6 flex items-center gap-3 border-t border-line bg-paper px-4 py-3 md:bottom-0">
          <div className="flex flex-1 gap-1.5" role="group" aria-label="Go to question">
            {set.questions.map((q, i) => (
              <button key={q.id} onClick={() => jump(q.id)} aria-label={`Question ${i + 1}, ${answers[q.id] ? "answered" : "open"}`} className={`h-11 w-9 rounded-lg border text-sm font-medium tabular-nums transition-colors sm:w-11 ${answers[q.id] ? "border-ink bg-mark-soft" : "border-line bg-surface text-muted"}`}>{i + 1}</button>
            ))}
          </div>
          <button onClick={check} disabled={answered === 0} className={btn.primary}>{warned && answered < total ? "Check anyway" : "Check"}</button>
        </div>
      )}
    </div>
  );
}
