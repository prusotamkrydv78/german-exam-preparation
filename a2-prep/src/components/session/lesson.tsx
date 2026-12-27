"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, CircleAlert, Play, Volume2, X } from "lucide-react";
import { parts } from "@/data/core";
import { LESSONS, lineKey, type Pair, type Task } from "@/data/lessons";
import { inLevel } from "@/data/levels";
import { levelWords, stageWords } from "@/data/path";
import { levelOf } from "@/data/levels";
import { checkText, type Verdict } from "@/lib/answer";
import { sayLine, stopAudio } from "@/lib/audio";
import { finish } from "@/lib/path";
import { useMe } from "@/lib/me";
import { lang } from "@/lib/settings";
import { shuffle } from "@/lib/speak";
import Recorder from "../Recorder";
import { btn } from "../ui";
import type { Step } from "./build";
import { Foot, Frame } from "./parts";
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
  <button type="button" onClick={() => void sayLine(lineKey(stage, i, line), text)} aria-label={big ? "Listen again" : `Listen: ${text}`} className={`flex shrink-0 items-center justify-center rounded-full transition-colors ${big ? "mx-auto h-20 w-20 bg-mark text-on-mark active:scale-95" : "h-11 w-11 text-muted hover:bg-tint hover:text-ink"}`}>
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
  return (
    <Frame how="Listen first. You don't have to understand every word" foot={<Go onClick={onNext} disabled={!picked}>Continue</Go>}>
      <h2 lang="de" className="text-center font-serif text-3xl font-medium leading-tight">{l.title}</h2>
      <Two t={l.place} className="mt-3 text-center text-lg leading-relaxed" />
      <div className="my-6 text-center">
        <button onClick={() => { setStarted(true); void play(); }} className={`${started ? btn.secondary : btn.primary} min-w-48`}><Play size={18} aria-hidden />{now !== null ? `${l.talk[now].who} is speaking` : started ? "Listen again" : "Play the dialogue"}</button>
      </div>
      {started && (
        <fieldset className="rise">
          <legend className="mb-3 w-full text-center font-medium"><Two t={l.gist.ask} /></legend>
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
    <Frame how="The dialogue again. Listen, then read it out loud" foot={<Go onClick={onNext}>Continue</Go>}>
      <div className="mb-4 flex flex-wrap justify-center gap-3">
        <button onClick={() => void play()} className={btn.small}><Play size={14} aria-hidden />Play all</button>
        <button onClick={() => setShown(shown.length ? [] : l.talk.map((_, k) => k))} className={btn.small}>{shown.length ? "Hide the meaning" : "Show the meaning"}</button>
      </div>
      <ul className="space-y-2.5">
        {l.talk.map((x, k) => (
          <li key={k} className={`flex items-start gap-1 rounded-xl border p-3 pl-4 ${now === k ? "border-ink bg-mark-soft" : "border-line bg-surface"} ${x.who === "Anil" ? "sm:ml-10" : "sm:mr-10"}`}>
            <button type="button" onClick={() => setShown((s) => (s.includes(k) ? s.filter((y) => y !== k) : [...s, k]))} aria-expanded={shown.includes(k)} className="min-w-0 flex-1 text-left">
              <span className="block text-sm text-muted">{x.who}</span>
              <span lang="de" className="block font-serif text-lg font-medium leading-snug">{x.de}</span>
              {shown.includes(k) && <Two t={x.t} className="mt-1 text-ui" small="text-sm" />}
            </button>
            <Say stage={stage} i={i} line={k} text={x.de} />
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/* ---------- One grammar point ---------- */
export function Rule({ stage, i, onNext }: { stage: number; i: number; onNext: () => void }) {
  const r = LESSONS[stage][i].rule;
  return (
    <Frame how="One thing to notice" foot={<Go onClick={onNext}>Try it</Go>}>
      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 lang="de" className="font-serif text-2xl font-medium">{r.title}</h2>
        <ul className="my-4 space-y-2 border-y border-line py-4">
          {r.ex.map((x) => <li key={x} lang="de" className="font-serif text-xl">{parts(x).map((s, k) => (k % 2 ? <mark key={k} className="rounded bg-mark px-0.5 text-on-mark">{s}</mark> : s))}</li>)}
        </ul>
        <Two t={r.text} className="text-lg leading-relaxed" />
        <p className="mt-4 text-xs text-muted">Not checked by a teacher yet</p>
      </section>
    </Frame>
  );
}

/* ---------- Exercises ---------- */
function Option({ o, state, onPick }: { o: string | Pair; state: "open" | "right" | "wrong" | "off"; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick} aria-disabled={state !== "open"} className={`flex min-h-13 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors ${{ open: "border-line bg-surface hover:bg-tint", right: "border-good bg-good-soft", wrong: "border-bad bg-bad-soft", off: "border-line bg-surface opacity-50" }[state]}`}>
      <span className="flex-1">{typeof o === "string" ? <span lang="de" className="font-serif text-lg">{o}</span> : <Two t={o} small="text-sm" />}</span>
      {state === "right" && <Check size={18} strokeWidth={2} className="shrink-0 text-good" aria-label="Correct answer" />}
      {state === "wrong" && <X size={18} strokeWidth={2} className="shrink-0 text-bad" aria-label="Your answer" />}
    </button>
  );
}
const TONE = { right: ["bg-good-soft", "text-good", "Richtig"], almost: ["bg-warn-soft", "text-warn", "Fast richtig"], wrong: ["bg-bad-soft", "text-bad", "Noch nicht"] } as const;
/** The answer and the reason, always in the same place. */
function Why({ v, show, why, onNext }: { v: Verdict | null; show: string; why: Pair; onNext: () => void }) {
  if (!v) return <div aria-live="polite" className="h-[76px]" />;
  const [bg, text, head] = TONE[v.state], Icon = { right: Check, almost: CircleAlert, wrong: X }[v.state];
  return (
    <div aria-live="polite" className={`rise ${bg} pb-[env(safe-area-inset-bottom)]`}>
      <div className="mx-auto flex max-h-[45dvh] w-full max-w-xl flex-col gap-3 overflow-y-auto px-4 py-3.5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 gap-3">
          <Icon size={22} strokeWidth={2} className={`mt-0.5 shrink-0 ${text}`} aria-hidden />
          <div className="min-w-0"><p className={`font-medium ${text}`}>{head}{v.note && <span className="font-normal"> · {v.note}</span>}</p><p lang="de" className="font-serif text-lg font-medium leading-snug">{show}</p><Two t={why} className="mt-1 text-ui leading-relaxed" small="text-sm" /></div>
        </div>
        <button autoFocus onClick={onNext} className={`${btn.primary} shrink-0`}>Continue</button>
      </div>
    </div>
  );
}
type TaskProps = { step: Extract<Step, { k: "task" }>; onResult: (ok: boolean) => void; onNext: () => void };
export function TaskView({ step, onResult, onNext }: TaskProps) {
  const { task, stage, lesson, old } = step;
  const [v, setV] = useState<Verdict | null>(null);
  const answer = (x: Verdict) => { if (v) return; setV(x); onResult(x.counts); };
  const line = task.k === "hear" ? LESSONS[stage][lesson].talk[task.line - 1] : null;
  const show = task.k === "pick" ? task.de.replace("___", task.o[0]) : task.k === "order" ? task.de : task.k === "write" ? `${task.a[0]}${/^(W|Bist|Kommst|Wohnst)/.test(task.a[0]) ? "?" : "."}` : line!.de;
  const how = { pick: "Fill the gap", hear: "Listen", order: "Put the words in order", write: "Write it in German" }[task.k];
  useEffect(() => { if (line) void sayLine(lineKey(stage, lesson, (task as { line: number }).line - 1), line.de); return stopAudio; }, [line, stage, lesson, task]);
  return (
    <Frame how={old ? `From an earlier lesson: ${how.toLowerCase()}` : how} foot={<Why v={v} show={show} why={task.why} onNext={onNext} />}>
      {(task.k === "pick" || task.k === "hear") && <Pick task={task} stage={stage} lesson={lesson} done={!!v} onAnswer={answer} />}
      {task.k === "order" && <Order task={task} done={!!v} onAnswer={answer} />}
      {task.k === "write" && <Write task={task} done={!!v} onAnswer={answer} />}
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
        <div className="mb-6 text-center">
          <Say big stage={stage} i={lesson} line={task.line - 1} text={LESSONS[stage][lesson].talk[task.line - 1].de} />
          <Two t={task.ask} className="mt-5 text-lg font-medium" />
        </div>
      ) : (
        <div className="mb-6 text-center">
          {task.t && <Two t={task.t} className="mb-3" />}
          <p lang="de" className="font-serif text-3xl font-medium leading-snug">{task.de.split("___")[0]}{done ? <span className="rounded bg-mark-soft px-1">{task.o[0]}</span> : <span aria-label="gap" className="inline-block w-20 border-b-2 border-ink" />}{task.de.split("___")[1]}</p>
        </div>
      )}
      <div className="space-y-2.5">{options.map((o) => <Option key={name(o)} o={o} onPick={() => pick(o)} state={!picked ? "open" : o === right ? "right" : o === picked ? "wrong" : "off"} />)}</div>
    </>
  );
}

function Order({ task, done, onAnswer }: { task: Extract<Task, { k: "order" }>; done: boolean; onAnswer: (v: Verdict) => void }) {
  const end = task.de.slice(-1), words = task.de.slice(0, -1).split(" ");
  const [bank] = useState(() => { let b = shuffle(words.map((_, k) => k)); while (b.every((x, k) => x === k)) b = shuffle(b); return b; });
  const [used, setUsed] = useState<number[]>([]);
  const chip = "min-h-11 rounded-lg border border-line bg-surface px-3.5 font-serif text-lg transition-colors hover:bg-tint disabled:opacity-25";
  return (
    <>
      <Two t={task.t} className="mb-5 text-center text-lg font-medium" />
      <div role="group" aria-label="Your sentence" className="flex min-h-16 flex-wrap items-center gap-2 border-b-2 border-ink pb-3">
        {used.map((k) => <button key={k} type="button" lang="de" disabled={done} onClick={() => setUsed(used.filter((x) => x !== k))} className={`${chip} disabled:opacity-100`}>{words[k]}</button>)}
        <span className="font-serif text-xl">{end}</span>
      </div>
      <div role="group" aria-label="Words" className="mt-5 flex flex-wrap justify-center gap-2">
        {bank.map((k) => <button key={k} type="button" lang="de" disabled={done || used.includes(k)} onClick={() => setUsed([...used, k])} className={chip}>{words[k]}</button>)}
      </div>
      {!done && <button type="button" disabled={used.length < words.length} onClick={() => onAnswer(verdict(used.map((k) => words[k]).join(" ") === words.join(" ")))} className={`${btn.primary} mt-6 w-full`}>Check</button>}
    </>
  );
}

function Write({ task, done, onAnswer }: { task: Extract<Task, { k: "write" }>; done: boolean; onAnswer: (v: Verdict) => void }) {
  const [text, setText] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!done && text.trim()) onAnswer(checkText(text, task.a)); }}>
      <Two t={task.t} className="mb-5 text-center text-xl font-medium" />
      <input autoFocus lang="de" aria-label="Your sentence" value={text} readOnly={done} onChange={(e) => setText(e.target.value)} maxLength={120} autoComplete="off" autoCapitalize="sentences" autoCorrect="off" spellCheck={false} className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-center font-serif text-xl" />
      <div className="mt-3 flex justify-center gap-2">{["ä", "ö", "ü", "ß"].map((c) => <button key={c} type="button" disabled={done} onClick={() => setText(text + c)} aria-label={`Add ${c}`} className="h-11 w-11 rounded-lg border border-line font-serif text-lg transition-colors hover:bg-tint">{c}</button>)}</div>
      {!done && <button disabled={!text.trim()} className={`${btn.primary} mt-5 w-full`}>Check</button>}
    </form>
  );
}

/* ---------- Now you ---------- */
export function SayIt({ stage, i, onNext }: { stage: number; i: number; onNext: () => void }) {
  const s = LESSONS[stage][i].say;
  const [sample, setSample] = useState(false);
  return (
    <Frame how="Now you. Say it out loud" foot={<Go onClick={onNext}>I said it</Go>}>
      <Two t={s.task} className="text-center text-lg font-medium leading-relaxed" />
      <ul lang="de" className="my-5 flex flex-wrap justify-center gap-2">{s.help.map((x) => <li key={x} className="rounded-lg bg-mark-soft px-3 py-1.5 font-serif text-lg">{x}</li>)}</ul>
      <div className="rounded-xl border border-line bg-surface p-4"><Recorder /></div>
      <div className="mt-4 text-center">{sample ? <p lang="de" className="rise font-serif text-lg leading-relaxed">{s.sample}</p> : <button type="button" onClick={() => setSample(true)} className={btn.small}>Show a sample</button>}</div>
    </Frame>
  );
}

export function LessonEnd({ cfg, right, total, slips, onClose, onOpen }: { cfg: SessionConfig; right: number; total: number; slips: number; onClose: () => void; onOpen: (c: SessionConfig) => void }) {
  const { stage, i } = cfg.lesson!, l = LESSONS[stage][i], me = useMe();
  useEffect(() => finish(stage, `l${i + 1}`), [stage, i]);
  return (
    <Frame how={cfg.title} foot={<Foot><button onClick={onClose} className={`${btn.secondary} flex-1`}>Done</button>{cfg.next ? <button autoFocus onClick={() => onOpen(cfg.next!.config())} className={`${btn.primary} flex-[2]`}>{cfg.next.label}</button> : <Link href={`/learn/${stage}/grammar`} className={`${btn.primary} flex-[2]`}>Check yourself</Link>}</Foot>}>
      <div className="text-center"><h2 className="text-3xl font-medium">Now you can</h2></div>
      <ul className="mt-5 divide-y divide-line rounded-xl border border-line bg-surface">
        {l.can.map((c) => <li key={c[0]} className="flex gap-3 px-5 py-3.5"><Check size={20} strokeWidth={2} className="mt-0.5 shrink-0 text-good" aria-hidden /><Two t={c} className="text-lg" /></li>)}
      </ul>
      <p className="mt-5 text-center text-muted">{right} of {total} right on the first try. The words come back tomorrow{slips > 0 ? `, and ${slips === 1 ? "the exercise you missed comes" : "the exercises you missed come"} back in a later lesson` : ""}.</p>
      {!me && <div className="mt-5 rounded-xl border-2 border-ink p-4 text-center"><Two t={["Your progress is only on this device. Save it with a free account.", "तपाईंको प्रगति यही उपकरणमा मात्र छ। निःशुल्क खाता बनाएर सेभ गर्नुहोस्।"]} /><Link href={`/join?next=/learn/${stage}`} className={`${btn.secondary} mt-3`}>Create an account</Link></div>}
      <p className="mt-2 text-center text-sm text-muted">Lesson {i + 1} of {LESSONS[stage].length} in stage {inLevel(stage)}</p>
    </Frame>
  );
}
