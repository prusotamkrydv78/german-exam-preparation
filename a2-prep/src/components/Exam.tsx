"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, Clock, Headphones, X } from "lucide-react";
import { AD_OPTIONS } from "@/data/lesen";
import type { Pic } from "@/data/hoeren";
import { countActivity } from "@/lib/activity";
import { BANDS, CUES, EXAM_ID, HOEREN_PART, LESEN_PART, MINUTES, PASS, POINT, WRITE_PART, hKey, hoerenRight, lKey, lesenRight, tooShort, writingPoints } from "@/lib/exam";
import { NEW_RUN, change, endRun, readRun, useRun, type Run } from "@/lib/examRun";
import { saveBest } from "@/lib/scores";
import { LENGTH, countWords } from "@/lib/writing";
import { Picture } from "./Listen";
import Passage from "./Passage";
import WritingCheck from "./WritingCheck";
import { Area } from "./social";
import { btn, panel } from "./ui";

const none = () => {};
const fmt = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 });
const choose = (key: string, v: string) => change({ answers: { ...readRun().answers, [key]: v } });
const toHoeren = () => { change({ part: "hoeren", ends: null, cue: 0 }); window.scrollTo({ top: 0 }); };
const toSchreiben = () => { change({ part: "schreiben", ends: null }); window.scrollTo({ top: 0 }); };
const toResult = () => {
  const { part, answers } = readRun();
  if (part === "result") return;
  saveBest(EXAM_ID, Math.round((lesenRight(answers) + hoerenRight(answers)) * POINT));
  countActivity(50);
  change({ part: "result", ends: null });
  window.scrollTo({ top: 0 });
};

/** Time left of a part. When it is over, the exam goes on by itself, also after a reload. */
function Countdown({ ends, onEnd }: { ends: number; onEnd: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    const tick = () => { setNow(Date.now()); if (Date.now() >= ends) { clearInterval(t); end.current(); } };
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [ends]);
  const s = Math.max(0, Math.ceil((ends - now) / 1000));
  return <span role="timer" className={`flex items-center gap-1.5 text-lg font-medium tabular-nums ${s < 300 ? "text-warn" : ""}`}><Clock size={18} strokeWidth={1.5} aria-label="Time left" />{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</span>;
}

const TopBar = ({ children }: { children: ReactNode }) => <div className="sticky top-0 z-10 -mx-4 mb-4 flex items-center gap-3 border-b border-line bg-paper px-4 py-3">{children}</div>;
const Start = ({ title, children, button, onStart }: { title: string; children: ReactNode; button: string; onStart: () => void }) => (
  <section className={`${panel} max-w-2xl p-6`}><h2 className="text-xl font-medium">{title}</h2><div className="mt-3 space-y-2 leading-relaxed">{children}</div><button onClick={onStart} className={`${btn.primary} mt-6`}>{button}</button></section>
);

type Opt = { key: string; text: string; pic?: Pic };
function Ask({ id, n, prompt, options, value }: { id: string; n: number; prompt: string; options: Opt[]; value?: string }) {
  const letters = options.every((o) => !o.text && !o.pic), pics = options.some((o) => o.pic);
  return (
    <fieldset className={`${panel} p-4`}>
      <legend className="sr-only">Question {n}</legend>
      <p lang="de" className="flex gap-2.5 font-medium leading-relaxed"><span className="tabular-nums text-muted">{n}</span>{prompt}</p>
      <div className={`mt-3 ${letters ? "grid grid-cols-8 gap-1.5" : pics ? "grid grid-cols-3 gap-2" : options.length === 2 ? "grid grid-cols-2 gap-2" : "space-y-2"}`}>
        {options.map((o) => (
          <button key={o.key} type="button" lang="de" aria-pressed={value === o.key} onClick={() => choose(id, o.key)}
            className={`flex min-h-12 w-full items-center gap-3 rounded-[10px] border transition-colors ${letters ? "justify-center font-medium" : o.pic ? "flex-col justify-center gap-1! px-1 py-3" : "px-3.5 py-2 text-left"} ${value === o.key ? "border-ink bg-mark-soft" : "border-line hover:bg-tint"}`}>
            {o.key.length === 1 && <span className={letters ? "" : "text-sm text-muted"}>{o.key}</span>}
            {o.pic && <Picture pic={o.pic} named={false} />}
            {o.text && <span className="flex-1 leading-snug">{o.text}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Lesen({ run }: { run: Run & { ends: number } }) {
  const [at, setAt] = useState(1);
  const p = LESEN_PART[at - 1], ads = p.set.passage.kind === "ads";
  const open = LESEN_PART.reduce((n, x) => n + x.set.questions.filter((q) => !run.answers[lKey(x.number, q)]).length, 0);
  const go = (n: number) => { setAt(n); window.scrollTo({ top: 0 }); };
  const finish = () => { if (!open || confirm(`${open} questions have no answer. Finish Lesen anyway? You can't come back.`)) toHoeren(); };
  return (
    <>
      <TopBar>
        <div className="flex gap-1" role="group" aria-label="Part">
          {LESEN_PART.map((x) => <button key={x.number} onClick={() => go(x.number)} aria-pressed={at === x.number} className={`h-10 rounded-lg px-2.5 text-sm font-medium sm:px-4 ${at === x.number ? "bg-ink text-paper" : "bg-tint"}`}>Teil {x.number}</button>)}
        </div>
        <span className="ml-auto"><Countdown ends={run.ends} onEnd={toHoeren} /></span>
      </TopBar>
      <div key={at} className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <section aria-label="Text" className={`${panel} p-5 sm:p-6`}><Passage passage={p.set.passage} marks={[]} glossary={[]} onWord={none} /></section>
        <section aria-label="Questions" className="space-y-3">
          {p.set.questions.map((q, i) => <Ask key={q.id} id={lKey(at, q)} n={(at - 1) * 5 + i + 1} prompt={q.prompt} options={ads ? AD_OPTIONS.map((key) => ({ key, text: "" })) : q.options} value={run.answers[lKey(at, q)]} />)}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {at < 4 && <button onClick={() => go(at + 1)} className={btn.primary}>Teil {at + 1}</button>}
            <button onClick={finish} className={at < 4 ? btn.secondary : btn.primary}>Finish Lesen</button>
            <span className="text-sm text-muted">{open ? `${open} open` : "All answered"}</span>
          </div>
        </section>
      </div>
    </>
  );
}

function Hoeren({ run }: { run: Run }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const cue = CUES[run.cue] ?? CUES[CUES.length - 1];

  useEffect(() => {
    if (!on) return;
    const next = () => { if (run.cue + 1 < CUES.length) change({ cue: run.cue + 1 }); else toSchreiben(); };
    if (cue.wait) {
      const until = Date.now() + cue.wait * 1000;
      const tick = () => { const s = Math.ceil((until - Date.now()) / 1000); if (s <= 0) { clearInterval(t); next(); } else setLeft(s); };
      const t = setInterval(tick, 250);
      return () => { clearInterval(t); setLeft(null); };
    }
    const a = audio.current!;
    const fail = () => { setFailed(true); setOn(false); };
    a.muted = false;
    a.onended = next;
    a.onerror = fail;
    a.src = `/audio/${cue.play}.mp3`;
    a.play().catch((e: Error) => { if (e.name !== "AbortError") fail(); });
    return () => { a.onended = a.onerror = null; a.pause(); };
  }, [on, run.cue, cue]);

  const start = () => {
    const a = (audio.current ??= new Audio());
    if (cue.wait) { // phones only allow sound later if something played on the tap
      a.muted = true;
      a.src = `/audio/${CUES[1].play}.mp3`;
      a.play().then(() => { if (a.muted) a.pause(); }).catch(none);
    }
    setFailed(false);
    setOn(true);
  };
  if (!on) return (
    <Start title={failed ? "The recording did not play" : run.cue ? "Go on with Hören" : "Hören"} button={failed ? "Try again" : run.cue ? "Go on" : "Start listening"} onStart={start}>
      {failed ? <p role="alert">Check your internet and the sound. Then it goes on with the same recording.</p> : <>
        <p>About 13 minutes. The recordings start by themselves and you can&apos;t stop them, as in the exam.</p>
        <p>Turn your sound on now. Teil 1 and Teil 4 play twice, Teil 2 and Teil 3 only once.</p></>}
    </Start>
  );
  const parts = cue.teil ? HOEREN_PART.filter((p) => p.number === cue.teil) : HOEREN_PART;
  return (
    <>
      <TopBar>
        <Headphones size={18} strokeWidth={1.5} aria-hidden />
        <span className="font-medium" role="status">{cue.teil ? `Teil ${cue.teil}: ` : ""}{cue.text}</span>
        <span className="ml-auto text-lg font-medium tabular-nums">{left !== null ? left : ""}</span>
        {!cue.teil && <button onClick={toSchreiben} className={btn.small}>Finish</button>}
      </TopBar>
      <div className="max-w-3xl space-y-3">
        {parts.map((p) => (
          <div key={p.number} className="space-y-3">
            {p.set.intro && <p lang="de" className="text-lg font-medium">{p.set.intro}</p>}
            {p.set.pics && <ul lang="de" className={`${panel} grid grid-cols-3 gap-2 p-4`}>{p.set.pics.map((x) => <li key={x.key} className="flex flex-col items-center gap-1 rounded-[10px] border border-line py-3"><span className="text-sm text-muted">{x.key}</span><Picture pic={x} named={false} /></li>)}</ul>}
            {p.set.example && <p className="text-[15px] text-muted">Example: <span lang="de">{p.set.example.prompt}</span> = {p.set.example.answer}</p>}
            {p.set.questions.map((q) => (
              <div key={q.id} className={cue.teil && q.track !== cue.track ? "opacity-50" : ""}>
                <Ask id={hKey(q)} n={Number(q.id)} prompt={q.prompt} value={run.answers[hKey(q)]}
                  options={p.set.pics ? p.set.pics.filter((x) => x.key !== p.set.example?.answer).map((x) => ({ key: x.key, text: "" })) : q.pics ? q.pics.map((x) => ({ key: x.key, text: "", pic: x })) : q.options} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

const Task = ({ i }: { i: number }) => {
  const w = WRITE_PART[i];
  return <><h2 className="font-medium">Teil {i + 1}: {w.kind} to {w.to}</h2><p className="mt-1 leading-relaxed">{w.task}</p><ul className="my-3 list-disc space-y-1 pl-5">{w.points.map((x) => <li key={x}>{x}</li>)}</ul></>;
};
function Schreiben({ run }: { run: Run & { ends: number } }) {
  const set = (i: number, x: string) => change({ texts: readRun().texts.map((t, k) => (k === i ? x : t)) });
  return (
    <>
      <TopBar><span className="font-medium">Schreiben</span><span className="ml-auto"><Countdown ends={run.ends} onEnd={toResult} /></span></TopBar>
      <div className="grid gap-4 lg:grid-cols-2">
        {WRITE_PART.map((w, i) => (
          <section key={w.kind} className={`${panel} p-5`}>
            <Task i={i} />
            <Area label={`Your text, ${LENGTH[w.kind].join(" to ")} words`} lang="de" rows={8} maxLength={2000} spellCheck={false} value={run.texts[i]} onChange={(e) => set(i, e.target.value)} />
            <p className="mt-2 text-sm tabular-nums text-muted">{countWords(run.texts[i])} words</p>
          </section>
        ))}
      </div>
      <button onClick={() => { if (confirm("Finish the exam? You can't change your texts after this.")) toResult(); }} className={`${btn.primary} mt-5`}>Finish the exam</button>
    </>
  );
}

const TASK = ["All three points done well, the right du or Sie", "Two points done well", "One point done well, or all only partly", "Very little of the task", "Another topic, or nothing"];
const LANGUAGE = ["Easy to understand, a few mistakes", "Some mistakes, still easy to understand", "Many mistakes, some parts are hard to understand", "Hard to understand", "Can't be understood"];

function Result({ run }: { run: Run }) {
  const l = lesenRight(run.answers), h = hoerenRight(run.answers), w = writingPoints(run.texts, run.marks);
  const sure = (l + h) * POINT, all = sure + (w ?? 0);
  const rows = [
    ...LESEN_PART.flatMap((p) => p.set.questions.map((q, i) => ({ q, part: "Lesen", n: (p.number - 1) * 5 + i + 1, got: run.answers[lKey(p.number, q)], teil: p.number }))),
    ...HOEREN_PART.flatMap((p) => p.set.questions.map((q) => ({ q, part: "Hören", n: Number(q.id), got: run.answers[hKey(q)], teil: p.number }))),
  ];
  const mark = (key: string, label: string, texts: string[]) => (
    <label className="mt-3 block text-[15px]">{label}
      <select value={run.marks[key] ?? ""} onChange={(e) => change({ marks: { ...run.marks, [key]: Number(e.target.value) } })} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-paper px-3 text-base">
        <option value="" disabled>Choose</option>
        {BANDS.map((b, i) => <option key={b} value={b}>{"ABCDE"[i]}, {b}: {texts[i]}</option>)}
      </select>
    </label>
  );
  return (
    <div className="space-y-6">
      <section role="status" className={`${panel} p-6`}>
        <p className="text-4xl font-medium tabular-nums tracking-tight">{fmt(all)}<span className="text-muted"> / {w === null ? 50 : 75}</span></p>
        <p className="mt-1 text-lg">{w === null
          ? sure >= PASS ? "You have enough points already. Mark your writing for the full result" : PASS - sure > 25 ? `You need ${PASS} of 75. That is no longer possible this time, even with full points in writing` : `You need ${PASS} of 75, so ${fmt(PASS - sure)} of 25 points from writing`
          : all >= PASS ? `Passed. You need ${PASS} of 75` : `Not passed yet: ${fmt(PASS - all)} points are missing for ${PASS}`}</p>
        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4 tabular-nums">
          {[["Lesen", `${fmt(l * POINT)} / 25`], ["Hören", `${fmt(h * POINT)} / 25`], ["Schreiben", w === null ? "Mark it below" : `${fmt(w)} / 25`]].map(([a, b]) => <div key={a}><dt className="text-sm text-muted">{a}</dt><dd className="font-medium">{b}</dd></div>)}
        </dl>
        <p className="mt-4 text-sm text-muted">This is only an estimate. The speaking exam is separate: there you need 15 of 25.</p>
      </section>

      <section>
        <h2 className="text-lg font-medium">Mark your writing</h2>
        <p className="mb-3 mt-1 max-w-[65ch] text-muted">Be strict, or better, ask a teacher or a friend. The levels are the ones of the exam, in short.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {WRITE_PART.map((x, i) => (
            <div key={x.kind} className={`${panel} p-5`}>
              <Task i={i} />
              <p lang="de" className="whitespace-pre-line rounded-xl bg-tint p-4 font-serif text-lg leading-relaxed">{run.texts[i] || "–"}</p>
              <div className="mt-4"><WritingCheck text={run.texts[i]} task={x} /></div>
              {tooShort(i, run.texts[i]) ? <p className="mt-3 font-medium">0 points, because the text is too short</p> : <>{mark(`${i}-task`, "The task", TASK)}{mark(`${i}-language`, "The language", LANGUAGE)}</>}
              <details className="mt-4"><summary className="cursor-pointer text-[15px] underline underline-offset-4">Show a sample</summary><p lang="de" className="mt-2 whitespace-pre-line font-serif text-lg leading-relaxed">{x.sample}</p></details>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">Your answers</h2>
        <ul className={`${panel} divide-y divide-line`}>
          {rows.map(({ q, part, n, got, teil }) => {
            const ok = got === q.answer;
            return (
              <li key={part + n} className="flex gap-3 px-5 py-3">
                {ok ? <Check size={18} className="mt-1 shrink-0 text-good" aria-label="Right" /> : <X size={18} className="mt-1 shrink-0 text-bad" aria-label="Wrong" />}
                <div className="min-w-0 text-[15px] leading-relaxed">
                  <p><span className="text-muted">{part} {n}, Teil {teil}</span> <span lang="de" className="font-medium">{q.prompt}</span></p>
                  {!ok && <p>{got ? `You chose ${got}` : "No answer"}, the answer is {q.answer}. {q.explain}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="flex flex-wrap gap-3">
        <Link href="/hoeren" className={btn.secondary}>Listen again with the text</Link>
        <button onClick={() => { if (confirm("Start again? Your answers and texts of this exam are deleted.")) endRun(); }} className={btn.secondary}>Do it again</button>
      </div>
    </div>
  );
}

export default function Exam() {
  const run = useRun() ?? NEW_RUN;
  const timed = (r: Run): r is Run & { ends: number } => r.ends !== null;
  const start = (m: number) => { change({ ends: Date.now() + m * 60_000 }); window.scrollTo({ top: 0 }); };
  const body =
    run.part === "lesen" ? timed(run) ? <Lesen run={run} /> : (
      <Start title="Before you start" button="Start with Lesen" onStart={() => start(MINUTES.lesen)}>
        <p>Three parts without a break, about 75 minutes: Lesen (30), Hören (about 13) and Schreiben (30).</p>
        <p>Put your phone on silent and don&apos;t use a dictionary. The clock of Lesen and Schreiben keeps running, even if you close this page.</p>
        <p className="text-muted">The texts come from the practice area. If you have done them before, your result will be better than in a real exam.</p>
      </Start>)
    : run.part === "hoeren" ? <Hoeren run={run} />
    : run.part === "schreiben" ? timed(run) ? <Schreiben run={run} /> : (
      <Start title="Schreiben" button="Start writing" onStart={() => start(MINUTES.schreiben)}>
        <p>30 minutes for two texts: an SMS and an e-mail. Write about all three points each time.</p>
      </Start>)
    : <Result run={run} />;
  return (
    <>
      {body}
      {run.part !== "result" && (run.part !== "lesen" || run.ends) && <p className="mt-10 border-t border-line pt-4"><button onClick={() => { if (confirm("Stop this exam? Your answers are deleted.")) endRun(); }} className="h-9 text-sm text-muted underline underline-offset-4 hover:text-ink">Stop this exam</button></p>}
    </>
  );
}
