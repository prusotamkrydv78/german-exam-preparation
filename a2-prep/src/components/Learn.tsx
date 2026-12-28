"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpenText, Check, ChevronLeft, ChevronRight, Flag, Languages, MessageCircle, PenLine, Shapes } from "lucide-react";
import type { Stage } from "@/data/course";
import { grammarNe } from "@/data/grammar.ne";
import { getLevel, getStage, inLevel, levelOf } from "@/data/levels";
import { levelWords, stageWords, topicOf } from "@/data/path";
import { setLevel, useChosen, useLevel } from "@/lib/level";
import { api } from "@/lib/api";
import { countActivity } from "@/lib/activity";
import { DRAFT_MAX, setDraft, useDrafts } from "@/lib/drafts";
import { useMe } from "@/lib/me";
import { lang } from "@/lib/settings";
import { finish, usePath } from "@/lib/path";
import { countWords, lengthOf } from "@/lib/writing";
import { isStarted, useProgress } from "@/lib/vocabProgress";
import { useRouter } from "next/navigation";
import { LESSONS } from "@/data/lessons";
import { useSession } from "./session/Session";
import { lessonConfig } from "./session/lesson";
import { Area, Form } from "./social";
import Recorder from "./Recorder";
import Sample from "./Sample";
import WritingCheck from "./WritingCheck";
import { Meeting } from "./People";
import { Landscape, Train } from "./Scene";
import { Road, Stop } from "./Route";
import { btn, panel } from "./ui";

/** The whole course as one railway line. The landscape runs down into the map; on a computer the line turns after four stops. */
export function StageList() {
  const { current, state } = usePath();
  const { base, stages, exam, name } = getLevel(useLevel()), known = useChosen() !== null;
  const all = stages.map((s, i) => { const st = state(base + i + 1); return { ...s, n: base + i + 1, st, done: st.count === st.total }; });
  const finished = all.filter((x) => x.done).length, here = all.find((x) => x.n === current && !x.done);
  return (
    <div className={known ? "" : "invisible"}>
      <section className="relative overflow-hidden bg-[var(--scene-sky)]">
        <Landscape className="absolute inset-x-0 -bottom-[3vw] h-44 sm:aspect-[16/4.2] sm:h-auto" />
        <div className="relative mx-auto max-w-6xl px-4 pb-44 pt-7 sm:px-8 sm:pb-[max(9rem,16vw)] sm:pt-10">
          <h1 className="text-lg font-semibold tracking-normal">Learn {name}: {finished} of {stages.length} stages done</h1>
          <h2 className="mt-1 max-w-[16ch] text-5xl font-extrabold leading-none text-balance sm:text-6xl">{here ? here.title : `Ready for ${exam}`}</h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-snug">{here ? here.can : "You have finished every stage. Now practise for the exam"}</p>
          <Link href={here ? `/learn/${here.n}` : "/exam"} className="mt-6 inline-flex h-14 w-full items-center justify-center rounded-lg bg-mark px-9 text-lg font-semibold text-on-mark transition-transform active:scale-[0.98] sm:w-auto">{here ? `${here.st.count ? "Go on with" : "Start"} stage ${inLevel(here.n)}` : "Go to the exam"}</Link>
        </div>
      </section>
      <section className="bg-[var(--scene-field)] pb-14 pt-10 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-14">
          <ol className="line-map">
            {all.map((x, i) => {
              const row = Math.floor(i / 4), back = row % 2 === 1, col = back ? 4 - (i % 4) : (i % 4) + 1, turn = i % 4 === 3, now = x === here;
              return (
                <li key={x.title} style={{ "--row": row + 1, "--col": col } as React.CSSProperties} data-back={back || undefined} data-turn={turn || undefined} data-last={i === all.length - 1 || undefined} data-done={x.done || undefined} data-before={(i > 0 && all[i - 1].done) || undefined}>
                  <span className="line" aria-hidden /><span className="curve" aria-hidden />
                  {now && <span className="absolute left-14 top-[-7px] hidden w-24 lg:block"><Train /></span>}
                  <Link href={`/learn/${x.n}`} className="group relative flex gap-4 lg:block">
                    <span aria-hidden className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-4 font-sign text-lg font-bold tabular-nums ${now ? "border-white bg-mark text-on-mark" : x.done ? "border-white bg-white text-on-mark" : "border-white/45 bg-[var(--scene-field)]"}`}>{x.done ? <Check size={22} strokeWidth={3} /> : i + 1}</span>
                    <span className="block min-w-0 pb-7 lg:pb-0 lg:pr-6 lg:pt-3">
                      <span className={`font-sign text-2xl font-bold leading-tight underline-offset-4 group-hover:underline ${now ? "inline-block rounded-md bg-mark px-2.5 py-1 text-on-mark" : "block"}`}>{x.done && <span className="sr-only">Done: </span>}{x.title}</span>
                      <span className="mt-1 block leading-snug text-white/85">{x.can}</span>
                      {!x.done && x.st.count > 0 && <span className="mt-1.5 block font-semibold tabular-nums">{x.st.count} of {x.st.total} done</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Link href="/exam" className="relative z-10 mt-2 flex items-center gap-4 rounded-xl bg-white px-6 py-5 text-on-mark lg:ml-auto lg:mt-0 lg:w-1/2">
            <Flag size={28} strokeWidth={2} className="shrink-0" aria-hidden />
            <span className="min-w-0 flex-1"><span className="block font-sign text-2xl font-bold leading-tight">{exam}</span><span className="block">Where the line ends: practise all four parts</span></span>
            <ChevronRight size={22} strokeWidth={2} className="shrink-0" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}

/** The top of a stage: what you will be able to do, and the train on the line of its steps. */
function StageHead({ n, total, count }: { n: number; total: number; count: number }) {
  const s = getStage(n)!;
  return (
    <header className="bg-[var(--scene-sky)]">
      <div className="mx-auto max-w-5xl px-4 pb-6 pt-5 sm:px-8 sm:pt-7">
        <Link href="/learn" className="-ml-1 inline-flex h-9 items-center gap-1 font-medium underline-offset-4 hover:underline"><ChevronLeft size={18} strokeWidth={2} aria-hidden />All stages</Link>
        <p className="mt-4 text-lg font-semibold">{levelOf(n).name}, stage {inLevel(n)}</p>
        <h1 className="mt-1 text-5xl font-extrabold leading-none text-balance sm:text-6xl">{s.title}</h1>
        <p className="mt-3 max-w-[40ch] text-xl leading-snug">{s.can}</p>
        <div className="mt-7 flex items-end gap-5">
          <div className="track relative h-12 flex-1" aria-hidden>
            <span className="absolute inset-x-0 bottom-2 h-1 rounded-full bg-ink/25" />
            <span className="absolute inset-x-0 bottom-2 h-1 origin-left rounded-full bg-ink" style={{ transform: `scaleX(${count / total})` }} />
            {Array.from({ length: total + 1 }, (_, k) => <span key={k} className={`absolute bottom-1 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-ink ${k <= count ? "bg-ink" : "bg-[var(--scene-sky)]"}`} style={{ left: `${(k / total) * 100}%` }} />)}
            <span className="scene-train absolute bottom-3 left-0 block w-28" style={{ "--at": count / total } as React.CSSProperties}><Train /></span>
          </div>
          <p className="shrink-0 font-semibold tabular-nums">{count} of {total} done</p>
        </div>
      </div>
    </header>
  );
}

export function StageSteps({ n }: { n: number }) {
  const s = getStage(n)!, lessons = stageWords(n), level = levelOf(n);
  const st = usePath().state(n);
  const p = useProgress();
  const { open, node } = useSession();
  const rows: { Icon: typeof Check; title: string; meta: string; done: boolean; pic?: ReactNode; href?: string; run?: () => void }[] = [
    ...(LESSONS[n] ?? []).map((l, i) => ({ Icon: BookOpenText, title: `Lesson ${i + 1}: ${l.title}`, meta: `${l.rule.title}, ${lessons[i].length} words, about 10 minutes`, done: st.words[i], pic: <Meeting place={l.at} left="Anil" right={l.talk.find((x) => x.who !== "Anil")!.who} now={null} />, run: () => open(lessonConfig(n, i)) })),
    ...(LESSONS[n] ? [] : lessons).map((words, i) => ({
      Icon: Languages, title: `Words ${i + 1}`, meta: [...new Set(words.map(topicOf))].slice(0, 2).join(", ") + (words.some((w) => isStarted(p, w.id)) && !st.words[i] ? `, ${words.filter((w) => isStarted(p, w.id)).length} of ${words.length} met` : ` and more, ${words.length} words`), done: st.words[i],
      run: () => open({ title: `Stage ${inLevel(n)}, words ${i + 1}`, mode: st.words[i] ? "cards" : "learn", words, pool: levelWords(level.id) }),
    })),
    { Icon: Shapes, title: LESSONS[n] ? "Check yourself" : "Grammar", meta: s.grammar.title, done: st.steps.grammar, href: `/learn/${n}/grammar` },
    ...(s.read ? [{ Icon: BookOpenText, title: "Reading", meta: "Lesen, 5 questions", done: !!st.read, href: `/lesen/${s.read}` }] : []),
    { Icon: PenLine, title: "Writing", meta: `${s.write.kind} to ${s.write.to}`, done: st.steps.write, href: `/learn/${n}/write` },
    { Icon: MessageCircle, title: "Speaking", meta: `Sprechen Teil ${s.speak.teil}, with a partner or alone`, done: st.steps.speak, href: `/learn/${n}/speak` },
  ];
  const next = rows.findIndex((r) => !r.done);
  return (
    <>
      <StageHead n={n} total={rows.length} count={rows.filter((r) => r.done).length} />
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-8">
      <Road>
        {rows.map((r, i) => <Stop key={r.title} state={i === next ? "here" : r.done ? "done" : "ahead"} mark={<r.Icon size={16} strokeWidth={1.75} />} title={r.title} meta={r.meta} pic={r.pic} href={r.href} run={r.run} />)}
      </Road>
      {next < 0 && inLevel(n) < level.stages.length && <Link href={`/learn/${n + 1}`} className={`${btn.primary} mt-5`}>Go to stage {inLevel(n + 1)}: {getStage(n + 1)!.title}</Link>}
      {next < 0 && level.id === "a1" && inLevel(n) === level.stages.length && <Link href="/learn" onClick={() => setLevel("a2")} className={`${btn.primary} mt-5`}>Go on with A2</Link>}
      </div>
      {node}
    </>
  );
}

const Back = ({ n }: { n: number }) => <Link href={`/learn/${n}`} className={`${btn.primary} w-full sm:w-auto sm:px-8`}>Back to stage {inLevel(n)}</Link>;

export function Grammar({ n }: { n: number }) {
  const g = getStage(n)!.grammar;
  const l = lang.use();
  const [picks, setPicks] = useState<Record<number, string>>({});
  const all = g.q.every((_, i) => picks[i]);
  const right = g.q.filter((q, i) => picks[i] === q.o[0]).length;
  const pick = (i: number, o: string) => {
    if (picks[i]) return;
    const next = { ...picks, [i]: o };
    setPicks(next);
    countActivity();
    if (g.q.every((_, k) => next[k])) finish(n, "grammar");
  };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className={`${panel} p-5 sm:p-6`}>
        {l !== "ne" && <p className="text-lg leading-relaxed">{g.text}</p>}
        {l !== "en" && <p lang="ne" className={`text-lg leading-relaxed ${l === "both" ? "mt-4 border-t border-line pt-4" : ""}`}>{grammarNe(n)}</p>}
        <ul className="mt-5 divide-y divide-line border-t border-line">
          {g.ex.map(([de, en]) => <li key={de} className="py-3"><p lang="de" className="font-serif text-xl font-medium leading-snug">{de}</p><p className="mt-0.5 text-ui text-muted">{en}</p></li>)}
        </ul>
      </section>
      <section className={`${panel} p-5 sm:p-6`}>
        <h2 className="text-xl font-bold">Try it</h2>
        <ol className="mt-3 space-y-5">
          {g.q.map((q, i) => (
            <li key={q.s}>
              <p lang="de" className="font-serif text-lg leading-snug">{q.s.split("___")[0]}{picks[i] ? <span className="rounded bg-mark-soft px-1 font-medium">{q.o[0]}</span> : <span aria-label="gap" className="inline-block w-14 border-b-2 border-ink" />}{q.s.split("___")[1]}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[...q.o].sort((a, b) => a.localeCompare(b, "de")).map((o) => {
                  const good = !!picks[i] && o === q.o[0], bad = picks[i] === o && !good;
                  return <button key={o} lang="de" disabled={!!picks[i]} onClick={() => pick(i, o)} className={`min-h-11 rounded-lg border px-4 transition-colors ${good ? "border-good bg-good-soft text-good" : bad ? "border-bad bg-bad-soft text-bad" : "border-line hover:bg-tint disabled:opacity-50"}`}>{o}{good && <span className="sr-only"> (right)</span>}{bad && <span className="sr-only"> (wrong)</span>}</button>;
                })}
              </div>
            </li>
          ))}
        </ol>
        {all && <div role="status" className="mt-6 border-t border-line pt-5"><p className="mb-4 text-lg">{right} of {g.q.length} right</p><div className="flex flex-wrap gap-3"><Back n={n} />{right < g.q.length && <button onClick={() => setPicks({})} className={btn.secondary}>Try again</button>}</div></div>}
      </section>
      <NotChecked />
    </div>
  );
}
const NotChecked = () => <p className="text-sm text-muted lg:col-span-2">Not checked by a teacher yet</p>;
export function Write({ n }: { n: number }) {
  const w: Stage["write"] = getStage(n)!.write;
  const text = useDrafts()[n]?.x ?? "";
  const me = useMe();
  const router = useRouter();
  const [sample, setSample] = useState(false);
  const words = countWords(text);
  const [from, to] = lengthOf(w);
  const [ticked, setTicked] = useState<string[]>([]);
  const set = (t: string) => setDraft(n, t);
  const done = () => { finish(n, "write"); countActivity(5); };
  const post = async () => {
    const r = await api<{ id: string }>("posts", { kind: "writing", stage: n, level: levelOf(n).id, title: `${w.kind} to ${w.to}`, body: text });
    done();
    router.push(`/community/post?id=${r.id}`);
  };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <section className={`${panel} p-5`}>
        <p className="text-sm text-muted">Write an {w.kind} to {w.to}</p>
        <p className="mt-2 text-lg leading-relaxed">{w.task}</p>
        <fieldset className="mt-4"><legend className="text-sm text-muted">Tick each point when it is in your text</legend>
          {w.points.map((x) => <label key={x} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={ticked.includes(x)} onChange={() => setTicked((t) => (t.includes(x) ? t.filter((y) => y !== x) : [...t, x]))} className="h-5 w-5 shrink-0 accent-[var(--color-good)]" />{x}</label>)}
        </fieldset>
        <p className="mt-4 text-sm text-muted">{from} to {to} words, all three points. {w.kind === "SMS" ? "Friends say du." : "Start with a greeting and end with a goodbye."}</p>
      </section>
      <section className={`${panel} p-5`}>
        <Area label="Your text" lang="de" rows={7} maxLength={DRAFT_MAX} value={text} spellCheck={false} onChange={(e) => set(e.target.value)} />
        <div className="mt-2 flex items-center gap-1.5">
          {["ä", "ö", "ü", "ß"].map((c) => <button key={c} type="button" onClick={() => set(text + c)} aria-label={`Add ${c}`} className="h-10 w-10 rounded-lg border border-line font-serif text-lg transition-colors hover:bg-tint">{c}</button>)}
          <span className={`ml-auto text-sm tabular-nums ${words >= from ? "text-good" : "text-muted"}`}>{words} words</span>
        </div>
        {words > 0 && (
          <div className="mt-5 border-t border-line pt-5" role="group" aria-label="Checklist">
            <h2 className="mb-2 font-medium">Before you send it</h2>
            <WritingCheck text={text} task={w} />
            {ticked.length < 3 && <p className="mt-1.5 text-ui text-muted">{3 - ticked.length} of 3 points not ticked yet</p>}
            <p className="mt-2 text-sm text-muted">This list can&apos;t see grammar mistakes or missing points. A person has to read the text for that.</p>
          </div>
        )}
        <div className="mt-5 border-t border-line pt-5">
          {words < Math.min(15, from) ? <p className="text-muted">Write at least {Math.min(15, from)} words. Then you can compare it with a sample and ask others to correct it.</p> : (
            <Form onSend={me ? post : async () => router.push(`/join?next=/learn/${n}/write`)} button={me ? "Ask others to correct it" : "Create an account to get it corrected"}>
              <button type="button" onClick={() => { setSample(!sample); done(); }} className={btn.secondary}>{sample ? "Hide the sample" : "Compare with a sample"}</button>
            </Form>
          )}
          {sample && <div className="rise mt-5 rounded-xl bg-tint p-4"><p className="text-sm text-muted">One possible answer, not checked by a teacher yet</p><p lang="de" className="mt-1.5 whitespace-pre-line font-serif text-lg leading-relaxed">{w.sample}</p></div>}
        </div>
      </section>
    </div>
  );
}

export function Speak({ n }: { n: number }) {
  const s = getStage(n)!.speak;
  const [i, setI] = useState(0);
  const end = i >= s.cards.length;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className={`${panel} p-5 sm:p-6`}>
        <p className="text-lg leading-relaxed">{s.task}</p>
        <div className="my-6 flex min-h-44 items-center justify-center rounded-xl bg-mark-soft p-6 text-center">
          {end ? <p className="text-xl font-medium">All cards done. Now try again without the phrases</p> : <p key={i} lang="de" className="rise font-serif text-3xl font-medium">{s.cards[i]}</p>}
        </div>
        <div className="flex items-center gap-3">
          {end ? <><Back n={n} /><button onClick={() => setI(0)} className={btn.secondary}>Again</button></> : <><button onClick={() => { if (i === s.cards.length - 1) { finish(n, "speak"); countActivity(5); } setI(i + 1); }} className={`${btn.primary} flex-1 sm:flex-none sm:px-8`}>I said it</button><span className="text-sm tabular-nums text-muted">Card {i + 1} of {s.cards.length}</span></>}
        </div>
        <div className="mt-6 space-y-5 border-t border-line pt-5"><Recorder /><Sample n={n} />
          {s.teil === 3 && levelOf(n).id === "a2" && <p className="text-ui">Practise with a partner who answers: <Link href="/sprechen/teil-3" className="underline underline-offset-4">Find a time together</Link></p>}
        </div>
      </section>
      <aside className={`${panel} p-5`}>
        <h2 className="text-xl font-bold">Phrases that help</h2>
        <ul className="mt-2 divide-y divide-line">{s.say.map((x) => <li key={x} lang="de" className="py-2.5 font-serif text-lg leading-snug">{x}</li>)}</ul>
        <p className="mt-4 border-t border-line pt-4 text-ui leading-relaxed text-muted">Speak out loud. It works best with someone from your <Link href="/groups" className="underline underline-offset-4 hover:text-ink">study group</Link>, in one room or on a call.</p>
      </aside>
      <NotChecked />
    </div>
  );
}
