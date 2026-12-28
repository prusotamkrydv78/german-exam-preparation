"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, CircleAlert, Play, Volume2, X } from "lucide-react";
import { parts } from "@/data/core";
import { LESSONS, lineKey, pair, type Pair, type Task } from "@/data/lessons";
import { inLevel } from "@/data/levels";
import { levelWords, stageWords } from "@/data/path";
import { levelOf } from "@/data/levels";
import { checkText, type Verdict } from "@/lib/answer";
import { sayLine, stopAudio } from "@/lib/audio";
import { finish } from "@/lib/path";
import { useMe } from "@/lib/me";
import { useGuest } from "@/lib/plan";
import { lang } from "@/lib/settings";
import { shuffle } from "@/lib/speak";
import { Face, Meeting } from "../People";
import Recorder from "../Recorder";
import Trip from "../Scene";
import { btn } from "../ui";
import type { Step } from "./build";
import { Foot, Frame, GO } from "./parts";
import type { SessionConfig } from "./Session";

/** Everything a session needs for lesson i (from 0) of a stage. */
export function lessonConfig(stage: number, i: number): SessionConfig {
  const all = LESSONS[stage];
  return {
    title: `Lesson ${i + 1}: ${all[i].title}`, mode: "learn", words: stageWords(stage)[i], pool: levelWords(levelOf(stage).id), lesson: { stage, i },
    ...(all[i + 1] ? { next: { label: `Lesson ${i + 2}`, config: () => lessonConfig(stage, i + 1) } } : {}),
  };
}

/** A text in the student's language: Nepali first when both are shown. */
export function Two({ t, className = "", small = "text-ui" }: { t: Pair; className?: string; small?: string }) {
  const l = lang.use();
  return (
    <span className={`block ${className}`}>
      {l !== "en" && <span lang="ne" className="block">{t[1]}</span>}
      {l !== "ne" && <span lang="en" className={`block ${l === "both" ? `mt-1 text-muted ${small}` : ""}`}>{t[0]}</span>}
    </span>
  );
}
const Go = ({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) => <Foot><button autoFocus onClick={onClick} disabled={disabled} className={`${btn.primary} flex-1`}>{children}</button></Foot>;
const Say = ({ stage, i, line, text, big = false }: { stage: number; i: number; line: number; text: string; big?: boolean }) => (
  <button type="button" onClick={() => void sayLine(lineKey(stage, i, line), text)} aria-label={big ? "Listen again" : `Listen: ${text}`} className={`flex shrink-0 items-center justify-center rounded-full transition-colors ${big ? "h-16 w-full text-on-mark active:scale-95" : "h-11 w-11 text-muted hover:bg-tint hover:text-ink"}`}>
    <Volume2 size={big ? 32 : 20} strokeWidth={1.5} aria-hidden />
  </button>
);

/* ---------- The dialogue: first only listen, then read along ---------- */
function useTalk(stage: number, i: number) {
  const [now, setNow] = useState<number | null>(null);
  const run = useRef(0);
  useEffect(() => () => { run.current++; stopAudio(); }, []);
  const play = async () => {
    const id = ++run.current, talk = LESSONS[stage][i].talk;
    for (let k = 0; k < talk.length; k++) {
      setNow(k);
      await sayLine(lineKey(stage, i, k), talk[k].de);
      if (run.current !== id) return;
    }
    setNow(null);
  };
  return { now, play };
}
export function Scene({ stage, i, onNext }: { stage: number; i: number; onNext: () => void }) {
  const l = LESSONS[stage][i], { now, play } = useTalk(stage, i);
  const [started, setStarted] = useState(false);
  const [options] = useState(() => shuffle(l.gist.o));
  const [picked, setPicked] = useState<Pair | null>(null);
  const right = l.gist.o[0];
  // Anil stands on the left when he is there. On the right is the last other person who spoke, or the first one who will.
  const two = pair(l), partner = l.talk.slice(0, now === null ? 0 : now + 1).filter((x) => x.who !== two[0]).at(-1)?.who ?? two[1];
  return (
    <Frame how={l.title} foot={started && <Go onClick={onNext} disabled={!picked}>Continue</Go>}>
      <Meeting place={l.at} left={two[0]} right={partner} now={now === null ? null : l.talk[now].who} />
      <Two t={l.place} className="mt-4 text-lg leading-snug" />
      <button onClick={() => { setStarted(true); void play(); }} className={`${started ? btn.secondary : `${btn.primary} h-14 text-lg`} mt-5 w-full`}><Play size={18} aria-hidden />{now !== null ? `${l.talk[now].who} is speaking` : started ? "Listen again" : "Play the dialogue"}</button>
      {!started && <p className="mt-3 text-center text-muted">You don&apos;t have to understand every word</p>}
      {started && (
        <fieldset className="rise mt-6">
          <legend className="mb-3 w-full text-xl font-semibold"><Two t={l.gist.ask} small="text-base font-normal" /></legend>
          <div className="space-y-2.5">
            {options.map((o) => <Option key={o[0]} o={o} state={!picked ? "open" : o === right ? "right" : o === picked ? "wrong" : "off"} onPick={() => !picked && setPicked(o)} />)}
          </div>
        </fieldset>
      )}
    </Frame>
  );
}
export function Read({ stage, i, onNext }: { stage: number; i: number; onNext: () => void }) {
  const l = LESSONS[stage][i], { now, play } = useTalk(stage, i);
  const [shown, setShown] = useState<number[]>([]);
  return (
    <Frame how="Now read along" foot={<Go onClick={onNext}>Continue</Go>}>
      <div className="mb-5 flex flex-wrap gap-3">
        <button onClick={() => void play()} className={btn.small}><Play size={14} aria-hidden />Play all</button>
        <button onClick={() => setShown(shown.length ? [] : l.talk.map((_, k) => k))} className={btn.small}>{shown.length ? "Hide the meaning" : "Show the meaning"}</button>
      </div>
      <ul className="space-y-4">
        {l.talk.map((x, k) => {
          const me = x.who === pair(l)[0];
          return (
            <li key={k} className={`flex items-end gap-2.5 ${me ? "" : "flex-row-reverse"}`}>
              <Face who={x.who} />
              <div className={`flex max-w-[82%] items-start rounded-xl transition-colors ${me ? "rounded-bl-md" : "rounded-br-md"} ${now === k ? "bg-mark text-on-mark [&_.text-muted]:text-inherit" : me ? "bg-tint" : "border border-line bg-surface"}`}>
                <button type="button" onClick={() => setShown((s) => (s.includes(k) ? s.filter((y) => y !== k) : [...s, k]))} aria-expanded={shown.includes(k)} className="min-w-0 flex-1 py-3 pl-4 text-left">
                  <span className="sr-only">{x.who}: </span>
                  <span lang="de" className="block font-serif text-xl font-medium leading-snug">{x.de}</span>
                  {shown.includes(k) && <Two t={x.t} className="mt-1 text-ui" small="text-sm" />}
                </button>
                <Say stage={stage} i={i} line={k} text={x.de} />
              </div>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}

/* ---------- One grammar point ---------- */
export function Rule({ stage, i, onNext }: { stage: number; i: number; onNext: () => void }) {
  const r = LESSONS[stage][i].rule;
  return (
    <Frame how={r.title} foot={<Go onClick={onNext}>Try it</Go>}>
      <ul className="space-y-3 rounded-xl bg-[#12312c] px-5 py-7 text-white dark:bg-tint sm:px-7">
        {r.ex.map((x) => <li key={x} lang="de" className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{parts(x).map((s, k) => (k % 2 ? <mark key={k} className="rounded-md bg-mark px-1 text-on-mark">{s}</mark> : s))}</li>)}
      </ul>
      <Two t={r.text} className="mt-5 text-lg leading-relaxed" small="text-base" />
      <p className="mt-4 text-sm text-muted">Not checked by a teacher yet</p>
    </Frame>
  );
}

/* ---------- Exercises ---------- */
function Option({ o, state, onPick }: { o: string | Pair; state: "open" | "right" | "wrong" | "off"; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick} aria-disabled={state !== "open"} className={`flex min-h-15 w-full items-center gap-3 rounded-lg border-2 px-4 py-2.5 text-left transition-colors ${{ open: "border-line bg-surface hover:bg-tint", right: "border-good bg-good-soft", wrong: "border-bad bg-bad-soft", off: "border-line bg-surface opacity-50" }[state]}`}>
      <span className="flex-1">{typeof o === "string" ? <span lang="de" className="font-serif text-xl font-medium">{o}</span> : <Two t={o} small="text-sm" />}</span>
      {state === "right" && <Check size={18} strokeWidth={2} className="shrink-0 text-good" aria-label="Correct answer" />}
      {state === "wrong" && <X size={18} strokeWidth={2} className="shrink-0 text-bad" aria-label="Your answer" />}
    </button>
  );
}
const TONE = { right: ["bg-good", "Richtig"], almost: ["bg-warn", "Fast richtig"], wrong: ["bg-bad", "Noch nicht"] } as const;
/** The answer and the reason, always in the same place. */
function Why({ v, show, why, onNext }: { v: Verdict | null; show: string; why: Pair; onNext: () => void }) {
  if (!v) return <div aria-live="polite" className="h-[76px]" />;
  const [bg, head] = TONE[v.state], Icon = { right: Check, almost: CircleAlert, wrong: X }[v.state];
  return (
    <div aria-live="polite" className={`rise ${bg} pb-[env(safe-area-inset-bottom)] text-surface [&_.text-muted]:text-inherit`}>
      <div className="mx-auto flex max-h-[45dvh] w-full max-w-xl flex-col gap-3 overflow-y-auto px-4 py-3.5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 gap-3">
          <Icon size={28} strokeWidth={2.5} className="mt-0.5 shrink-0" aria-hidden />
          <div className="min-w-0"><p className="font-sign text-2xl font-bold leading-tight">{head}{v.note && <span className="font-sans text-base font-normal"> {v.note}</span>}</p><p lang="de" className="mt-1 font-serif text-xl font-medium leading-snug">{show}</p><Two t={why} className="mt-1 text-ui leading-relaxed" small="text-sm" /></div>
        </div>
        <button autoFocus onClick={onNext} className={`${GO} shrink-0`}>Continue</button>
      </div>
    </div>
  );
}
type TaskProps = { step: Extract<Step, { k: "task" }>; onResult: (ok: boolean) => void; onNext: () => void };
export function TaskView({ step, onResult, onNext }: TaskProps) {
  const { task, stage, lesson, old } = step;
  const [v, setV] = useState<Verdict | null>(null);
  const [ready, setReady] = useState(false); // something to check
  const answer = (x: Verdict) => { if (v) return; setV(x); onResult(x.counts); };
  const line = task.k === "hear" ? LESSONS[stage][lesson].talk[task.line - 1] : null;
  const show = task.k === "pick" ? task.de.replace("___", task.o[0]) : task.k === "order" ? task.de : task.k === "write" ? `${task.a[0]}${/^(W|Bist|Kommst|Wohnst)/.test(task.a[0]) ? "?" : "."}` : line!.de;
  const how = { pick: "Fill the gap", hear: "Listen", order: "Put the words in order", write: "Write it in German" }[task.k];
  useEffect(() => { if (line) void sayLine(lineKey(stage, lesson, (task as { line: number }).line - 1), line.de); return stopAudio; }, [line, stage, lesson, task]);
  return (
    <Frame how={old ? `From an earlier lesson: ${how.toLowerCase()}` : how} foot={!v && (task.k === "order" || task.k === "write") ? <Foot><button type="submit" form="task-form" disabled={!ready} className={`${btn.primary} flex-1`}>Check</button></Foot> : <Why v={v} show={show} why={task.why} onNext={onNext} />}>
      {(task.k === "pick" || task.k === "hear") && <Pick task={task} stage={stage} lesson={lesson} done={!!v} onAnswer={answer} />}
      {task.k === "order" && <Order task={task} done={!!v} onReady={setReady} onAnswer={answer} />}
      {task.k === "write" && <Write task={task} done={!!v} onReady={setReady} onAnswer={answer} />}
    </Frame>
  );
}
const verdict = (ok: boolean): Verdict => ({ state: ok ? "right" : "wrong", counts: ok });

function Pick({ task, stage, lesson, done, onAnswer }: { task: Extract<Task, { k: "pick" | "hear" }>; stage: number; lesson: number; done: boolean; onAnswer: (v: Verdict) => void }) {
  const [options] = useState(() => shuffle([...task.o] as (string | Pair)[]));
  const [picked, setPicked] = useState<string | Pair | null>(null);
  const right = task.o[0], name = (o: string | Pair) => (typeof o === "string" ? o : o[0]);
  const pick = (o: string | Pair) => { if (done) return; setPicked(o); onAnswer(verdict(o === right)); };
  return (
    <>
      {task.k === "hear" ? (
        <div className="mb-6">
          <div className="flex items-end gap-3">{(done || !task.o.includes(LESSONS[stage][lesson].talk[task.line - 1].who)) ? <Face who={LESSONS[stage][lesson].talk[task.line - 1].who} className="h-20 w-20" /> : <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-tint font-sign text-4xl font-bold" aria-hidden>?</span>}<span className="flex flex-1 items-center rounded-xl rounded-bl-md bg-mark p-2"><Say big stage={stage} i={lesson} line={task.line - 1} text={LESSONS[stage][lesson].talk[task.line - 1].de} /></span></div>
          <Two t={task.ask} className="mt-5 text-xl font-semibold" small="text-base font-normal" />
        </div>
      ) : (
        <div className="mb-7">
          {task.t && <Two t={task.t} className="mb-3 text-lg" />}
          <p lang="de" className="font-serif text-4xl font-medium leading-tight sm:text-5xl">{task.de.split("___")[0]}{done ? <span className="rounded-md bg-mark px-1.5 text-on-mark">{task.o[0]}</span> : <span aria-label="gap" className="inline-block w-24 border-b-4 border-ink" />}{task.de.split("___")[1]}</p>
        </div>
      )}
      <div className="space-y-2.5">{options.map((o) => <Option key={name(o)} o={o} onPick={() => pick(o)} state={!picked ? "open" : o === right ? "right" : o === picked ? "wrong" : "off"} />)}</div>
    </>
  );
}

function Order({ task, done, onReady, onAnswer }: { task: Extract<Task, { k: "order" }>; done: boolean; onReady: (x: boolean) => void; onAnswer: (v: Verdict) => void }) {
  const end = task.de.slice(-1), words = task.de.slice(0, -1).split(" ");
  const [bank] = useState(() => { let b = shuffle(words.map((_, k) => k)); while (b.every((x, k) => x === k)) b = shuffle(b); return b; });
  const [used, setUsed] = useState<number[]>([]);
  const use = (x: number[]) => { setUsed(x); onReady(x.length === words.length); };
  const chip = "min-h-13 rounded-lg border-2 border-line bg-surface px-4 font-serif text-xl font-medium transition-colors hover:bg-tint disabled:opacity-25";
  return (
    <form id="task-form" onSubmit={(e) => { e.preventDefault(); if (!done && used.length === words.length) onAnswer(verdict(used.map((k) => words[k]).join(" ") === words.join(" "))); }}>
      <Two t={task.t} className="mb-6 text-xl font-semibold" small="text-base font-normal" />
      <div role="group" aria-label="Your sentence" className="flex min-h-24 flex-wrap items-center gap-2 rounded-xl bg-tint p-4">
        {used.map((k) => <button key={k} type="button" lang="de" disabled={done} onClick={() => use(used.filter((x) => x !== k))} className={`${chip} disabled:opacity-100`}>{words[k]}</button>)}
        <span className="font-serif text-xl">{end}</span>
      </div>
      <div role="group" aria-label="Words" className="mt-5 flex flex-wrap gap-2">
        {bank.map((k) => <button key={k} type="button" lang="de" disabled={done || used.includes(k)} onClick={() => use([...used, k])} className={chip}>{words[k]}</button>)}
      </div>
    </form>
  );
}

function Write({ task, done, onReady, onAnswer }: { task: Extract<Task, { k: "write" }>; done: boolean; onReady: (x: boolean) => void; onAnswer: (v: Verdict) => void }) {
  const [text, setText] = useState("");
  const write = (x: string) => { setText(x); onReady(!!x.trim()); };
  return (
    <form id="task-form" onSubmit={(e) => { e.preventDefault(); if (!done && text.trim()) onAnswer(checkText(text, task.a)); }}>
      <Two t={task.t} className="mb-5 text-2xl font-semibold" small="text-base font-normal" />
      <input autoFocus lang="de" aria-label="Your sentence" value={text} readOnly={done} onChange={(e) => write(e.target.value)} maxLength={120} autoComplete="off" autoCapitalize="sentences" autoCorrect="off" spellCheck={false} className="h-16 w-full rounded-lg border-2 border-line bg-surface px-4 font-serif text-2xl focus:border-ink" />
      <div className="mt-3 flex gap-2">{["ä", "ö", "ü", "ß"].map((c) => <button key={c} type="button" disabled={done} onClick={() => write(text + c)} aria-label={`Add ${c}`} className="h-11 w-11 rounded-lg border border-line font-serif text-lg transition-colors hover:bg-tint">{c}</button>)}</div>
    </form>
  );
}

/* ---------- Now you ---------- */
export function SayIt({ stage, i, onNext }: { stage: number; i: number; onNext: () => void }) {
  const s = LESSONS[stage][i].say;
  const [sample, setSample] = useState(false);
  return (
    <Frame how="Now you: say it out loud" foot={<Go onClick={onNext}>I said it</Go>}>
      <Two t={s.task} className="text-xl font-medium leading-snug" small="text-base font-normal" />
      <ul lang="de" className="my-6 space-y-2 rounded-xl bg-[#12312c] px-5 py-6 text-white dark:bg-tint">{s.help.map((x) => <li key={x} className="font-serif text-2xl font-medium leading-snug">{x}</li>)}</ul>
      <div className="rounded-xl border border-line bg-surface p-4"><Recorder /></div>
      <div className="mt-4">{sample ? <p lang="de" className="rise font-serif text-lg leading-relaxed">{s.sample}</p> : <button type="button" onClick={() => setSample(true)} className={btn.small}>Show a sample</button>}</div>
    </Frame>
  );
}

export function LessonEnd({ cfg, right, total, slips, onClose, onOpen }: { cfg: SessionConfig; right: number; total: number; slips: number; onClose: () => void; onOpen: (c: SessionConfig) => void }) {
  const { stage, i } = cfg.lesson!, l = LESSONS[stage][i], me = useMe(), guest = useGuest();
  useEffect(() => finish(stage, `l${i + 1}`), [stage, i]);
  // the train leaves the stop of the last lesson and arrives at the one of this lesson
  const [at, setAt] = useState(i / LESSONS[stage].length);
  useEffect(() => { const t = setTimeout(() => setAt((i + 1) / LESSONS[stage].length), 350); return () => clearTimeout(t); }, [stage, i]);
  return (
    <Frame how="Now you can" foot={<Foot><button onClick={onClose} className={`${btn.secondary} flex-1`}>Done</button>{guest ? <Link href={`/join?next=/learn/${stage}`} className={`${btn.primary} flex-[2]`}>Save and go on</Link> : cfg.next ? <button autoFocus onClick={() => onOpen(cfg.next!.config())} className={`${btn.primary} flex-[2]`}>{cfg.next.label}</button> : <Link href={`/learn/${stage}/grammar`} className={`${btn.primary} flex-[2]`}>Check yourself</Link>}</Foot>}>
      <Trip at={at} from="Hallo" to={`Stage ${inLevel(stage)}`} className="-mt-1 aspect-[16/6] rounded-xl" />
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {l.can.map((c) => <li key={c[0]} className="flex gap-3 py-3.5"><Check size={20} strokeWidth={2} className="mt-0.5 shrink-0 text-good" aria-hidden /><Two t={c} className="text-lg" /></li>)}
      </ul>
      <p className="mt-5 text-muted">{right} of {total} right on the first try. The words come back tomorrow{slips > 0 ? `, and ${slips === 1 ? "the exercise you missed comes" : "the exercises you missed come"} back in a later lesson` : ""}.</p>
      {guest && <p className="mt-5 text-lg font-medium">The next lesson opens with a free account. No email and no phone number.</p>}
      {!me && !guest && <div className="mt-5 rounded-xl border-2 border-ink p-4 text-center"><Two t={["Your progress is only on this device. Save it with a free account.", "तपाईंको प्रगति यही उपकरणमा मात्र छ। निःशुल्क खाता बनाएर सेभ गर्नुहोस्।"]} /><Link href={`/join?next=/learn/${stage}`} className={`${btn.secondary} mt-3`}>Create an account</Link></div>}
      <p className="mt-2 text-sm text-muted">Lesson {i + 1} of {LESSONS[stage].length} in stage {inLevel(stage)}</p>
    </Frame>
  );
}
