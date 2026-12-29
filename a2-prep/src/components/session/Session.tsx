"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type RefObject } from "react";
import { BookA, X } from "lucide-react";
import { label, type Word } from "@/data/vocab";
import { grade, isKnown, logAnswer, readProgress, useProgress } from "@/lib/vocabProgress";
import { countMiss, isStubborn, readMarks, setMark } from "@/lib/marks";
import { saveBest } from "@/lib/scores";
import type { Verdict } from "@/lib/answer";
import { onBack, openStep } from "@/lib/back";
import { openDict } from "@/lib/dict";
import { saySentence, sayWord, stopAudio } from "@/lib/audio";
import { genderText } from "../IndexCard";
import { useMeaning } from "../Meaning";
import { btn } from "../ui";
import { build, buildLesson, lessonSize, type Mode, type Step } from "./build";
import { LessonEnd } from "./lesson";
import { QuizEnd } from "./quiz";
import { Train } from "../Scene";
import { addSlip, clearSlip, findTask, quizId } from "@/lib/slips";
import { countActivity } from "@/lib/activity";
import { Foot, Frame, type Feedback } from "./parts";
import StepView from "./steps";

export type SessionConfig = {
  title: string;
  mode: Mode;
  words: Word[];
  pool: Word[];
  testId?: string; // where to save a test score
  next?: { label: string; config: () => SessionConfig };
  lesson?: { stage: number; i: number }; // a real lesson from lessons.ts
  quiz?: { last: number; ids: string[] }; // a short test about the three stages up to this one
};

// The parts of a real lesson. Each one is a stop on the line at the top.
const PART: Partial<Record<Step["k"], string>> = { scene: "Listen", intro: "Words", match: "Words", choice: "Words", read: "Understand", rule: "Understand", task: "Practise", card: "Remember", help: "Remember", say: "Speak" };
const partOf = (s: Step) => (s.k === "task" && s.old ? "Repeat" : PART[s.k]);

/** Opens a full-screen session. The phone's back button closes it instead of leaving the page. */
export function useSession() {
  const [cfg, setCfg] = useState<SessionConfig | null>(null);
  const [run, setRun] = useState(0);
  const isOpen = cfg !== null;
  const guardRef = useRef<(() => boolean) | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    const onPop = onBack(guardRef, stepRef, () => setCfg(null));
    window.addEventListener("popstate", onPop);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", onPop);
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  const open = useCallback(
    (c: SessionConfig) => {
      if (!isOpen) stepRef.current = openStep();
      setCfg(c);
      setRun((r) => r + 1);
    },
    [isOpen],
  );
  const node = cfg ? <Session key={run} cfg={cfg} guardRef={guardRef} onClose={() => window.history.back()} onOpen={open} /> : null;
  return { open, node };
}

type Miss = { w: Word; given?: string };

function Session({ cfg, guardRef, onClose, onOpen }: { cfg: SessionConfig; guardRef: RefObject<(() => boolean) | null>; onClose: () => void; onOpen: (c: SessionConfig) => void }) {
  const progress = useProgress();
  const [queue, setQueue] = useState<Step[]>(() => (cfg.quiz ? cfg.quiz.ids.map((id): Step => ({ k: "task", id, old: false, ...findTask(id)! })) : cfg.lesson ? buildLesson(cfg.lesson.stage, cfg.lesson.i, cfg.words, cfg.pool, progress) : build(cfg.mode, cfg.words, cfg.pool, progress)));
  const [i, setI] = useState(0);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [misses, setMisses] = useState<Miss[]>([]);
  const [asked, setAsked] = useState<string[]>([]);
  const [slips, setSlips] = useState<string[]>([]); // exercises that were wrong on the first try
  const test = cfg.mode === "test", quiz = cfg.quiz;
  const step = queue[i];
  const finished = i >= queue.length;
  const stops = cfg.lesson ? queue.flatMap((s, k) => (k > 0 && partOf(s) !== partOf(queue[k - 1]) ? [k] : [])) : [];

  const shownAt = useRef(0);
  useEffect(() => { shownAt.current = Date.now(); }, [i]);
  const log = (w: Word, task: string, ok: boolean) => logAnswer(w.id, task, ok, Date.now() - shownAt.current);

  // Count an answer for the score at the end. Only the first try counts.
  const score = (w: Word, ok: boolean, given?: string) => {
    if (asked.includes(w.id)) return false;
    setAsked((a) => (a.includes(w.id) ? a : [...a, w.id]));
    if (!ok) setMisses((m) => [...m, { w, given }]);
    return true;
  };
  // Recalled from memory: this is what moves a word. Only the first try counts.
  const recall = (w: Word, ok: boolean) => {
    grade(w.id, ok, "recall");
    countMiss(w.id, ok, isKnown(readProgress(), w.id));
  };
  // Save the answer that is on screen, depending on what kind of question it was.
  const settle = ({ w, v }: Feedback, given?: string) => {
    if (!step) return;
    if (v.art !== undefined) setMark(w.id, { a: v.art ? 1 : 0 });
    if (step.k === "choice") return grade(w.id, v.counts, "warmup");
    if (step.k === "form") setMark(w.id, { f: v.counts ? 1 : 0 });
    if (step.k === "type" || step.k === "gap") setMark(w.id, { w: v.counts ? 1 : 0 });
    // In a test the article belongs to the answer. In a review it is practised on its own.
    const first = score(w, test ? v.counts && v.art !== false : v.counts, given);
    if (first && (step.k === "type" || step.k === "gap")) recall(w, v.counts);
  };
  const again = (s: Step) => setQueue((q) => [...q, s]);

  // A word that was forgotten again and again gets a moment of its own, once per session.
  const help = (w: Word) => {
    if (!isStubborn(readMarks(), w.id)) return;
    setQueue((q) => (q.some((s) => s.k === "help" && s.w.id === w.id) ? q : [...q.slice(0, i + 1), { k: "help", w }, ...q.slice(i + 1)]));
  };

  const next = () => {
    if (fb) {
      settle(fb);
      // In a lesson the recall round follows anyway, so missed choices don't come back there.
      if (!fb.v.counts && step && step.k !== "choice") again(step);
      else if (fb.v.art === false) again({ k: "article", w: fb.w });
      if (!fb.v.counts) help(fb.w);
    }
    setFb(null);
    setI((n) => n + 1);
  };

  const answer = (w: Word, v: Verdict, given?: string, show?: string) => {
    log(w, step.k === "choice" ? (step.toEn ? "choose-en" : "choose-de") : step.k, v.counts);
    if (test) {
      settle({ w, v }, given);
      if (i === queue.length - 1 && cfg.testId) {
        const wrong = misses.length + (v.counts && v.art !== false ? 0 : 1);
        saveBest(cfg.testId, Math.round(((queue.length - wrong) / queue.length) * 100));
      }
      setI((n) => n + 1);
      return;
    }
    setFb({ v, w, show });
    if (step.k === "gap") void saySentence(w);
    else if (step.k !== "form") void sayWord(w);
  };

  // An exercise of a real lesson. A mistake is saved at once and comes again at the end of the exercises.
  const result = (ok: boolean) => {
    if (step?.k !== "task") return;
    countActivity();
    if (!asked.includes(step.id)) {
      setAsked((a) => [...a, step.id]);
      if (!ok) { setSlips((s) => [...s, step.id]); addSlip(step.id); } else if (step.old) clearSlip(step.id);
    }
    if (quiz) {
      const right = asked.length + 1 - slips.length - (ok ? 0 : 1);
      if (i === queue.length - 1) saveBest(quizId(quiz.last), Math.round((right / queue.length) * 100));
      return; // in a test every exercise comes once
    }
    if (!ok) setQueue((q) => {
      const last = q.findLastIndex((s) => s.k === "task"), at = Math.max(last, i) + 1;
      return [...q.slice(0, at), step, ...q.slice(at)];
    });
  };

  const rated = (w: Word, ok: boolean) => {
    const check = step.k === "card" && step.check;
    log(w, check ? "check" : step.k, ok);
    const first = score(w, ok);
    if (check) {
      if (ok) grade(w.id, true, "check");
    } else if (step.k === "card") {
      if (first) recall(w, ok);
      if (!ok) { again(step); help(w); }
    }
    next();
  };

  // Every way out (the X, Escape, the phone's back button) goes back in the history and ends up here.
  const mayClose = () => {
    if ((test || quiz) && i > 0 && !finished && !window.confirm("Stop the test? Your score won't be saved.")) return false;
    if (fb) settle(fb);
    stopAudio();
    return true;
  };
  useImperativeHandle(guardRef, () => mayClose);

  // Enter continues after an answer
  const nextRef = useRef(next);
  const closeRef = useRef(onClose);
  useEffect(() => {
    nextRef.current = next;
    closeRef.current = onClose;
  });
  const hasFb = fb !== null;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return; // the report window has the keyboard
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Enter" && hasFb && !e.repeat) {
        e.preventDefault();
        nextRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hasFb]);

  return (
    <div role="dialog" aria-modal="true" aria-label={cfg.title} data-no-dict={(test || quiz) && !finished ? "" : undefined} className="fixed inset-0 z-50 flex h-dvh flex-col bg-paper">
      <header className="shrink-0 bg-[var(--scene-sky)]"><div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
        <button onClick={onClose} aria-label="Close" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface/50">
          <X size={22} strokeWidth={2} aria-hidden />
        </button>
        <div className="track relative h-9 min-w-0 flex-1" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}>
          <span className="absolute inset-x-0 bottom-1.5 h-[3px] rounded-full bg-ink/25" />
          <span className="absolute inset-x-0 bottom-1.5 h-[3px] origin-left rounded-full bg-ink transition-transform duration-500" style={{ transform: `scaleX(${queue.length ? i / queue.length : 1})` }} />
          {stops.map((k) => <span key={k} className={`absolute bottom-[3px] h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-ink ${k <= i ? "bg-ink" : "bg-[var(--scene-sky)]"}`} style={{ left: `${(k / queue.length) * 100}%` }} />)}
          <span className="scene-train absolute bottom-[9px] left-0 block w-16" style={{ "--at": queue.length ? Math.min(1, i / queue.length) : 1 } as React.CSSProperties}><Train /></span>
        </div>
        <span className="min-w-16 text-right text-sm font-medium tabular-nums">{cfg.lesson && step ? partOf(step) : `${Math.min(i + 1, queue.length)}/${queue.length}`}</span>
        {(!(test || quiz) || finished) && (
          <button onMouseDown={(e) => e.preventDefault()} onClick={openDict} aria-label="Open the dictionary" title="Dictionary (Ctrl K)" className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface/50"><BookA size={22} strokeWidth={1.75} aria-hidden /></button>
        )}
      </div></header>

      {finished && quiz ? (
        <QuizEnd last={quiz.last} ids={quiz.ids} slips={slips} onClose={onClose} onOpen={onOpen} />
      ) : finished && cfg.lesson ? (
        <LessonEnd cfg={cfg} right={asked.length - misses.length - slips.length} total={asked.length} slips={slips.length} onClose={onClose} onOpen={onOpen} />
      ) : finished ? (
        <Summary cfg={cfg} total={asked.length} misses={misses} onClose={onClose} onOpen={onOpen} />
      ) : (
        <StepView key={i} step={step} test={test} pool={cfg.pool} fb={fb} onNext={next} onAnswer={answer}
          onRated={rated} onResult={result}
          onMatched={(w, ok) => { log(w, "match", ok); if (step.k === "match" && step.scored) score(w, ok); if (cfg.lesson) grade(w.id, ok, "warmup"); }}
        />
      )}
    </div>
  );
}

/* ---------- End of a session ---------- */
function Summary({ cfg, total, misses, onClose, onOpen }: { cfg: SessionConfig; total: number; misses: Miss[]; onClose: () => void; onOpen: (c: SessionConfig) => void }) {
  const right = total - misses.length;
  const test = cfg.mode === "test";
  const missedWords = misses.map((m) => m.w);
  const meaning = useMeaning();
  const check = cfg.mode === "check";
  const SAME: Mode[] = ["write", "articles", "forms", "gap", "listen"];
  const learnNow = missedWords.slice(0, lessonSize(missedWords.length));
  const again = () =>
    onOpen(check
      ? { title: "New words", pool: cfg.pool, words: learnNow, mode: "learn" }
      : { title: cfg.title, pool: cfg.pool, words: missedWords, mode: test ? "write" : SAME.includes(cfg.mode) ? cfg.mode : "cards" });
  return (
    <Frame
      how={cfg.title}
      foot={
        <Foot>
          <button onClick={onClose} className={`${btn.secondary} flex-1`}>Done</button>
          {misses.length > 0 ? (
            <button autoFocus onClick={again} className={`${btn.primary} flex-[2]`}>{check ? `Learn ${learnNow.length} new` : `Practise ${misses.length} missed`}</button>
          ) : cfg.next ? (
            <button autoFocus onClick={() => onOpen(cfg.next!.config())} className={`${btn.primary} flex-[2]`}>{cfg.next.label}</button>
          ) : null}
        </Foot>
      }
    >
      <div>
        <p className="font-sign text-6xl font-bold tabular-nums">{right}<span className="text-muted"> / {total}</span></p>
        <p className="mt-2 text-lg text-muted">
          {test ? `${Math.round((right / Math.max(total, 1)) * 100)}% correct`
            : check ? (right > 0 ? "known already. You skip their lesson, and they come back once in 4 days to make sure" : "known already")
            : ["cards", "learn", "review", "stubborn"].includes(cfg.mode) ? "remembered on the first try"
            : cfg.mode === "listen" ? "understood" : "right on the first try"}
          {!check && misses.length === 0 && total > 0 ? ". Nothing to repeat" : ""}
        </p>
      </div>
      {misses.length > 0 && (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {misses.map(({ w, given }) => (
            <li key={w.id} className="flex items-center gap-3 px-4 py-2.5">
              <div className="min-w-0 flex-1">
                <p lang="de" className={`font-serif text-lg font-medium leading-snug ${genderText(w)}`}>{label(w)}</p>
                {test && <p className="text-sm text-muted">{given ? <>You wrote: <span className="font-serif">{given}</span></> : "No answer"}</p>}
              </div>
              <p className="max-w-[45%] text-right text-ui text-muted">{meaning(w).main}</p>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  );
}
