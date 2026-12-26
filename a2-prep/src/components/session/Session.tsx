"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Volume2, X, CircleAlert } from "lucide-react";
import { kind, label, plural, sameMeaning, short, type Word } from "@/data/vocab";
import { grade, logAnswer, useProgress } from "@/lib/vocabProgress";
import { saveBest } from "@/lib/scores";
import { checkGerman, type Verdict } from "@/lib/answer";
import { shuffle, speak, useGermanVoice } from "@/lib/speak";
import IndexCard, { genderText } from "../IndexCard";
import { btn } from "../ui";
import { build, type Mode, type Step } from "./build";

export type SessionConfig = {
  title: string;
  mode: Mode;
  words: Word[];
  pool: Word[];
  testId?: string; // where to save a test score
  next?: { label: string; config: SessionConfig };
};

const HOW: Record<Step["k"], string> = {
  intro: "New word. Say it out loud",
  card: "What does it mean?",
  choice: "Choose the right answer",
  match: "Tap a German word, then its meaning",
  type: "Write it in German",
  article: "der, die or das?",
};

/** Opens a full-screen session. The phone's back button closes it instead of leaving the page. */
export function useSession() {
  const [cfg, setCfg] = useState<SessionConfig | null>(null);
  const [run, setRun] = useState(0);
  const isOpen = cfg !== null;

  useEffect(() => {
    if (!isOpen) return;
    const onPop = () => setCfg(null);
    window.addEventListener("popstate", onPop);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", onPop);
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  const open = useCallback(
    (c: SessionConfig) => {
      if (!isOpen) window.history.pushState(window.history.state, "");
      setCfg(c);
      setRun((r) => r + 1);
    },
    [isOpen],
  );
  const node = cfg ? <Session key={run} cfg={cfg} onClose={() => window.history.back()} onOpen={open} /> : null;
  return { open, node };
}

type Feedback = { v: Verdict; w: Word };
type Miss = { w: Word; given?: string };

function Session({ cfg, onClose, onOpen }: { cfg: SessionConfig; onClose: () => void; onOpen: (c: SessionConfig) => void }) {
  const progress = useProgress();
  const [queue, setQueue] = useState<Step[]>(() => build(cfg.mode, cfg.words, cfg.pool, progress));
  const [i, setI] = useState(0);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [misses, setMisses] = useState<Miss[]>([]);
  const [asked, setAsked] = useState<string[]>([]);
  const test = cfg.mode === "test";
  const step = queue[i];
  const finished = i >= queue.length;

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
  // Recalled from memory (card or typing): this is what moves a word.
  const recall = (w: Word, ok: boolean, given?: string) => {
    if (score(w, ok, given)) grade(w.id, ok, "recall");
  };
  // Save the answer that is on screen, depending on what kind of question it was.
  const settle = (f: Feedback) => {
    if (step?.k === "type") recall(f.w, f.v.counts);
    else if (step?.k === "choice") grade(f.w.id, f.v.counts, "warmup");
    else score(f.w, f.v.counts); // article practice doesn't change when the word comes back
  };
  const again = (s: Step) => setQueue((q) => [...q, s]);

  const next = () => {
    if (fb) {
      settle(fb);
      // In a lesson the recall round follows anyway, so missed choices don't come back there.
      if (!fb.v.counts && step && step.k !== "choice") again(step);
    }
    setFb(null);
    setI((n) => n + 1);
  };

  const answer = (w: Word, v: Verdict, given?: string) => {
    log(w, step.k === "choice" ? (step.toEn ? "choose-en" : "choose-de") : step.k, v.counts);
    if (test) {
      recall(w, v.counts, given);
      if (i === queue.length - 1 && cfg.testId) {
        const wrong = misses.length + (v.counts ? 0 : 1);
        saveBest(cfg.testId, Math.round(((queue.length - wrong) / queue.length) * 100));
      }
      setI((n) => n + 1);
      return;
    }
    setFb({ v, w });
    speak(label(w));
  };

  const leave = () => {
    if (test && i > 0 && !finished && !window.confirm("Stop the test? Your score won't be saved.")) return;
    if (fb) settle(fb);
    onClose();
  };

  // Enter continues after an answer
  const nextRef = useRef(next);
  const leaveRef = useRef(leave);
  useEffect(() => {
    nextRef.current = next;
    leaveRef.current = leave;
  });
  const hasFb = fb !== null;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leaveRef.current();
      if (e.key === "Enter" && hasFb && !e.repeat) {
        e.preventDefault();
        nextRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hasFb]);

  return (
    <div role="dialog" aria-modal="true" aria-label={cfg.title} className="fixed inset-0 z-50 flex h-dvh flex-col bg-paper">
      <header className="mx-auto flex h-14 w-full max-w-3xl shrink-0 items-center gap-3 px-4">
        <button onClick={leave} aria-label="Close" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink">
          <X size={20} strokeWidth={1.5} aria-hidden />
        </button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-tint" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}>
          <div className="h-full origin-left rounded-full bg-mark transition-transform duration-300" style={{ transform: `scaleX(${queue.length ? i / queue.length : 1})` }} />
        </div>
        <span className="min-w-12 text-right text-sm tabular-nums text-muted">{Math.min(i + 1, queue.length)}/{queue.length}</span>
      </header>

      {finished ? (
        <Summary cfg={cfg} total={asked.length} misses={misses} onClose={onClose} onOpen={onOpen} />
      ) : (
        <StepView key={i} step={step} test={test} pool={cfg.pool} fb={fb} onNext={next} onAnswer={answer}
          onRated={(w, ok) => { log(w, "card", ok); recall(w, ok); if (!ok) again(step); next(); }}
          onMatched={(w, ok) => { log(w, "match", ok); if (step.k === "match" && step.scored) score(w, ok); }}
        />
      )}
    </div>
  );
}

/* ---------- Layout of one step: prompt in the middle, action always at the bottom ---------- */
function Frame({ how, children, foot }: { how: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="rise mx-auto flex min-h-full w-full max-w-xl flex-col justify-center px-4 py-3">
          <p className="mb-3 text-center text-[15px] text-muted">{how}</p>
          {children}
        </div>
      </div>
      <div className="shrink-0">{foot}</div>
    </>
  );
}
const Foot = ({ children }: { children: ReactNode }) => (
  <div className="border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
    <div className="mx-auto flex w-full max-w-xl gap-3 px-4 py-3">{children}</div>
  </div>
);

type ViewProps = {
  test: boolean;
  pool: Word[];
  fb: Feedback | null;
  onNext: () => void;
  onAnswer: (w: Word, v: Verdict, given?: string) => void;
  onRated: (w: Word, ok: boolean) => void;
  onMatched: (w: Word, ok: boolean) => void;
};

function StepView({ step, ...p }: { step: Step } & ViewProps) {
  switch (step.k) {
    case "intro":
      return <Intro w={step.w} onNext={p.onNext} />;
    case "card":
      return <Flip w={step.w} {...p} />;
    case "choice":
      return <Choice step={step} {...p} />;
    case "match":
      return <Match step={step} {...p} />;
    case "type":
      return <Type w={step.w} {...p} />;
    case "article":
      return <Article w={step.w} {...p} />;
  }
}

/* ---------- Word pieces ---------- */
export function Forms({ w, className = "" }: { w: Word; className?: string }) {
  const pl = plural(w);
  const text = pl ?? (kind(w) === "verb" ? w.extra : w.art ? "" : w.extra);
  return text ? <span className={`font-serif text-muted ${className}`}>{text}</span> : null;
}
function Listen({ w }: { w: Word }) {
  if (useGermanVoice() === "no") return null;
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); speak(label(w)); }}
      aria-label={`Listen to ${label(w)}`}
      className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"
    >
      <Volume2 size={20} strokeWidth={1.5} aria-hidden />
    </button>
  );
}
const big = (s: string) => (s.length > 16 ? "text-[1.75rem]" : "text-[2.25rem]");
function German({ w }: { w: Word }) {
  return <p lang="de" className={`font-serif font-medium leading-tight hyphens-auto break-words ${big(w.word)} ${genderText(w)}`}>{w.word}</p>;
}

/* ---------- Steps ---------- */
function useKeys(handler: (e: KeyboardEvent) => void) {
  const ref = useRef(handler);
  useEffect(() => { ref.current = handler; });
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (!e.repeat) ref.current(e); };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
}

function Intro({ w, onNext }: { w: Word; onNext: () => void }) {
  useEffect(() => speak(label(w)), [w]);
  return (
    <Frame how={HOW.intro} foot={<Foot><button autoFocus onClick={onNext} className={`${btn.primary} flex-1`}>Got it</button></Foot>}>
      <IndexCard word={w}>
        <German w={w} />
        <p className="mt-1.5 min-h-6"><Forms w={w} /></p>
        <p className="mt-5 border-t border-line pt-5 text-xl">{w.en}</p>
        <Listen w={w} />
      </IndexCard>
    </Frame>
  );
}

function Flip({ w, onRated }: { w: Word } & ViewProps) {
  const [open, setOpen] = useState(false);
  const flip = () => { setOpen(true); speak(label(w)); };
  const rate = (ok: boolean) => onRated(w, ok);
  useKeys((e) => {
    if (!open && (e.key === " " || e.key === "Enter")) { e.preventDefault(); flip(); }
    else if (open && e.key === "1") rate(false);
    else if (open && e.key === "2") rate(true);
  });
  return (
    <Frame
      how={HOW.card}
      foot={
        <Foot>
          {open ? (
            <>
              <button onClick={() => rate(false)} className={`${btn.secondary} flex-1`}>Not yet</button>
              <button onClick={() => rate(true)} className={`${btn.primary} flex-1`}>I knew it</button>
            </>
          ) : (
            <button onClick={flip} className={`${btn.primary} flex-1`}>Show meaning</button>
          )}
        </Foot>
      }
    >
      <IndexCard word={w}>
        <German w={w} />
        <p className="mt-1.5 min-h-6"><Forms w={w} /></p>
        <p aria-live="polite" className="mt-5 min-h-14 border-t border-line pt-5 text-xl">{open ? w.en : <span className="text-base text-muted">Think of the meaning first</span>}</p>
        <Listen w={w} />
      </IndexCard>
    </Frame>
  );
}

function optionStyle(picked: string | null, id: string, correct: string) {
  if (!picked) return "border-line bg-surface hover:bg-tint";
  if (id === correct) return "border-good bg-good-soft";
  if (id === picked) return "border-bad bg-bad-soft";
  return "border-line bg-surface opacity-50";
}
function Mark({ picked, id, correct }: { picked: string | null; id: string; correct: string }) {
  if (picked && id === correct) return <Check size={18} strokeWidth={2} className="shrink-0 text-good" aria-label="Correct answer" />;
  if (picked === id) return <X size={18} strokeWidth={2} className="shrink-0 text-bad" aria-label="Your answer" />;
  return null;
}
const Key = ({ n }: { n: number }) => (
  <span aria-hidden className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border border-line text-xs text-muted sm:flex">{n}</span>
);

function Choice({ step, fb, onNext, onAnswer }: { step: Extract<Step, { k: "choice" }> } & ViewProps) {
  const { w, toEn, options } = step;
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (id: string) => {
    if (picked) return;
    setPicked(id);
    const ok = id === w.id;
    onAnswer(w, { state: ok ? "right" : "wrong", counts: ok });
  };
  useKeys((e) => { const o = options[Number(e.key) - 1]; if (o) pick(o.id); });
  return (
    <Frame how={toEn ? "What does it mean?" : "How do you say it in German?"} foot={<FeedbackBar fb={fb} onNext={onNext} />}>
      {toEn ? (
        <IndexCard word={w}><German w={w} /><Listen w={w} /></IndexCard>
      ) : (
        <IndexCard word={w} hideTab><p className="text-2xl font-medium">{w.en}</p></IndexCard>
      )}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {options.map((o, n) => (
          <button key={o.id} onClick={() => pick(o.id)} aria-disabled={!!picked} className={`flex min-h-13 items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors ${optionStyle(picked, o.id, w.id)}`}>
            <Key n={n + 1} />
            {toEn ? <span className="flex-1 leading-snug">{short(o.en)}</span> : <span lang="de" className="flex-1 font-serif text-lg leading-snug">{label(o)}</span>}
            <Mark picked={picked} id={o.id} correct={w.id} />
          </button>
        ))}
      </div>
    </Frame>
  );
}

function Article({ w, fb, onNext, onAnswer }: { w: Word } & ViewProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (a: string) => {
    if (picked) return;
    setPicked(a);
    onAnswer(w, { state: a === w.art ? "right" : "wrong", counts: a === w.art });
  };
  const arts = ["der", "die", "das"];
  useKeys((e) => { const a = arts[Number(e.key) - 1]; if (a) pick(a); });
  return (
    <Frame how={HOW.article} foot={<FeedbackBar fb={fb} onNext={onNext} />}>
      <IndexCard word={w} hideTab={!picked}>
        <p lang="de" className={`font-serif font-medium leading-tight break-words ${big(w.word)} ${picked ? genderText(w) : ""}`}>{w.word}</p>
        <p className="mt-2 text-muted">{short(w.en)}</p>
      </IndexCard>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {arts.map((a) => (
          <button key={a} onClick={() => pick(a)} aria-disabled={!!picked} className={`flex h-14 items-center justify-center gap-2 rounded-xl border font-serif text-xl font-medium transition-colors ${optionStyle(picked, a, w.art)}`}>
            {a}<Mark picked={picked} id={a} correct={w.art} />
          </button>
        ))}
      </div>
    </Frame>
  );
}

function Match({ step, onNext, onMatched }: { step: Extract<Step, { k: "match" }> } & ViewProps) {
  const [right] = useState(() => shuffle(step.words));
  const [de, setDe] = useState<string | null>(null);
  const [en, setEn] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]); // German side
  const [doneEn, setDoneEn] = useState<string[]>([]);
  const [bad, setBad] = useState<[string, string] | null>(null);
  const [slips, setSlips] = useState<string[]>([]);
  const all = done.length === step.words.length;

  const tryPair = (d: string, e: string) => {
    const a = step.words.find((w) => w.id === d)!;
    const b = step.words.find((w) => w.id === e)!;
    if (short(a.en) === short(b.en)) {
      setDone((x) => [...x, d]);
      setDoneEn((x) => [...x, e]);
      onMatched(a, !slips.includes(d));
    } else {
      if (!sameMeaning(a, b)) setSlips((s) => [...s, d]);
      setBad([d, e]);
      setTimeout(() => setBad(null), 500);
    }
    setDe(null);
    setEn(null);
  };
  const tapDe = (w: Word) => {
    if (done.includes(w.id)) return;
    speak(label(w));
    if (en) tryPair(w.id, en);
    else setDe(w.id);
  };
  const tapEn = (w: Word) => {
    if (doneEn.includes(w.id)) return;
    if (de) tryPair(de, w.id);
    else setEn(w.id);
  };
  const tile = (matched: boolean, on: boolean, wrong: boolean) =>
    `flex min-h-14 w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left leading-snug transition-colors ${
      matched ? "border-line bg-good-soft text-good" : wrong ? "border-bad bg-bad-soft" : on ? "border-ink bg-mark-soft" : "border-line bg-surface hover:bg-tint"
    }`;
  return (
    <Frame how={HOW.match} foot={<Foot><button disabled={!all} onClick={onNext} className={`${btn.primary} flex-1`}>{all ? "Continue" : `${done.length} of ${step.words.length} pairs`}</button></Foot>}>
      <div className="grid grid-cols-2 gap-x-3">
        <ul className="space-y-2.5">
          {step.words.map((w) => (
            <li key={w.id}>
              <button lang="de" onClick={() => tapDe(w)} aria-pressed={de === w.id} aria-disabled={done.includes(w.id)} className={`${tile(done.includes(w.id), de === w.id, bad?.[0] === w.id)} font-serif text-[17px] break-words hyphens-auto`}>
                <span className="min-w-0">{label(w)}</span>{done.includes(w.id) && <Check size={16} strokeWidth={2} className="shrink-0" aria-label="matched" />}
              </button>
            </li>
          ))}
        </ul>
        <ul className="space-y-2.5">
          {right.map((w) => (
            <li key={w.id}>
              <button onClick={() => tapEn(w)} aria-pressed={en === w.id} aria-disabled={doneEn.includes(w.id)} className={`${tile(doneEn.includes(w.id), en === w.id, bad?.[1] === w.id)} text-[15px]`}>
                {short(w.en)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

function Type({ w, test, pool, fb, onNext, onAnswer }: { w: Word } & ViewProps) {
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const submit = (text: string) => { if (!fb) onAnswer(w, checkGerman(text, w, pool), text); };
  const insert = (c: string) => {
    const el = input.current;
    const at = el?.selectionStart ?? value.length;
    setValue(value.slice(0, at) + c + value.slice(el?.selectionEnd ?? at));
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(at + 1, at + 1); });
  };
  return (
    <Frame
      how={HOW.type}
      foot={
        fb ? <FeedbackBar fb={fb} onNext={onNext} /> : (
          <Foot>
            <button type="button" onClick={() => submit("")} className={btn.secondary}>Don&apos;t know</button>
            <button type="submit" form="type-form" disabled={!value.trim()} className={`${btn.primary} flex-1`}>{test ? "Next" : "Check"}</button>
          </Foot>
        )
      }
    >
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <p className="text-center text-2xl font-medium leading-snug">{w.en}</p>
        <p className="mt-1 text-center text-sm text-muted">{w.art === "pl" ? "Plural, with die" : w.art ? "Noun, with der, die or das" : kind(w) === "verb" ? "Verb" : "Word"}</p>
        <form id="type-form" onSubmit={(e) => { e.preventDefault(); if (value.trim()) submit(value); }}>
          <input
            ref={input}
            autoFocus
            lang="de"
            aria-label="Your answer in German"
            value={value}
            readOnly={!!fb}
            onChange={(e) => setValue(e.target.value)}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="mt-5 h-14 w-full rounded-xl border border-line bg-paper px-4 text-center font-serif text-2xl outline-none focus:border-ink"
          />
        </form>
        <div className="mt-3 flex justify-center gap-2">
          {["ä", "ö", "ü", "ß"].map((c) => (
            <button type="button" key={c} disabled={!!fb} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(c)} className="h-11 w-11 rounded-lg border border-line font-serif text-lg transition-colors hover:bg-tint disabled:opacity-40">{c}</button>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ---------- Feedback: icon + word + colour, always in the same place ---------- */
const TONE = {
  right: { bg: "bg-good-soft", text: "text-good", head: "Richtig", Icon: Check },
  almost: { bg: "bg-warn-soft", text: "text-warn", head: "Fast richtig", Icon: CircleAlert },
  wrong: { bg: "bg-bad-soft", text: "text-bad", head: "Noch nicht", Icon: X },
};
function FeedbackBar({ fb, onNext }: { fb: Feedback | null; onNext: () => void }) {
  const t = fb && TONE[fb.v.state];
  return (
    <div aria-live="polite" className={t ? `rise ${t.bg} pb-[env(safe-area-inset-bottom)]` : "h-[76px]"}>
      {fb && t && (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 gap-3">
            <t.Icon size={22} strokeWidth={2} className={`mt-0.5 shrink-0 ${t.text}`} aria-hidden />
            <div className="min-w-0">
              <p className={`font-medium ${t.text}`}>{t.head}{fb.v.note && <span className="font-normal"> · {fb.v.note}</span>}</p>
              <p><span lang="de" className="font-serif text-lg font-medium">{label(fb.w)}</span> <span className="text-[15px]">= {short(fb.w.en)}</span></p>
            </div>
          </div>
          <button autoFocus onClick={onNext} className={`${btn.primary} shrink-0`}>Continue</button>
        </div>
      )}
    </div>
  );
}

/* ---------- End of a session ---------- */
function Summary({ cfg, total, misses, onClose, onOpen }: { cfg: SessionConfig; total: number; misses: Miss[]; onClose: () => void; onOpen: (c: SessionConfig) => void }) {
  const right = total - misses.length;
  const test = cfg.mode === "test";
  const missedWords = misses.map((m) => m.w);
  const again = () => onOpen({ title: cfg.title, pool: cfg.pool, words: missedWords, mode: test || cfg.mode === "write" ? "write" : cfg.mode === "articles" ? "articles" : "cards" });
  return (
    <Frame
      how={cfg.title}
      foot={
        <Foot>
          <button onClick={onClose} className={`${btn.secondary} flex-1`}>Done</button>
          {misses.length > 0 ? (
            <button autoFocus onClick={again} className={`${btn.primary} flex-[2]`}>Practise {misses.length} missed</button>
          ) : cfg.next ? (
            <button autoFocus onClick={() => onOpen(cfg.next!.config)} className={`${btn.primary} flex-[2]`}>{cfg.next.label}</button>
          ) : null}
        </Foot>
      }
    >
      <div className="text-center">
        <p className="text-5xl font-medium tabular-nums tracking-tight">{right}<span className="text-muted"> / {total}</span></p>
        <p className="mt-2 text-muted">
          {test ? `${Math.round((right / Math.max(total, 1)) * 100)}% correct` : cfg.mode === "match" || cfg.mode === "articles" ? "right on the first try" : "remembered on the first try"}
          {misses.length === 0 && total > 0 ? ". Nothing to repeat" : ""}
        </p>
      </div>
      {misses.length > 0 && (
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
          {misses.map(({ w, given }) => (
            <li key={w.id} className="flex items-center gap-3 px-4 py-2.5">
              <div className="min-w-0 flex-1">
                <p lang="de" className={`font-serif text-lg font-medium leading-snug ${genderText(w)}`}>{label(w)}</p>
                {test && <p className="text-sm text-muted">{given ? <>You wrote: <span className="font-serif">{given}</span></> : "No answer"}</p>}
              </div>
              <p className="max-w-[45%] text-right text-[15px] text-muted">{short(w.en)}</p>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  );
}
