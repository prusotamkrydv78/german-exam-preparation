"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { BookOpenText, Check, ClipboardCheck, ChevronLeft, ChevronRight, Flag, Languages, Lock, MessageCircle, PenLine, Shapes } from "lucide-react";
import { getLevel, getStage, inLevel, levelOf } from "@/data/levels";
import { levelWords, stageWords, topicOf } from "@/data/path";
import { setLevel, useChosen, useLevel } from "@/lib/level";
import { usePath } from "@/lib/path";
import { isStarted, useProgress } from "@/lib/vocabProgress";
import { LESSONS, pair } from "@/data/lessons";
import { useGuest } from "@/lib/plan";
import { useSession } from "./session/Session";
import { lessonConfig } from "./session/lesson";
import { quizConfig } from "./session/quiz";
import { quizId, quizStages } from "@/lib/slips";
import { useBest } from "@/lib/scores";
import { Meeting } from "./People";
import { Landscape, Train } from "./Scene";
import { SaveNudge } from "./Guest";
import { Road, Stop } from "./Route";
import { btn } from "./ui";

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
    ...(LESSONS[n] ?? []).map((l, i) => ({ Icon: BookOpenText, title: `Lesson ${i + 1}: ${l.title}`, meta: `${l.rule.title}, ${lessons[i].length} words, about 10 minutes`, done: st.words[i], pic: <Meeting place={l.at} left={pair(l)[0]} right={pair(l)[1]} now={null} />, run: () => open(lessonConfig(n, i)) })),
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
  // the short test after every third stage is extra: it does not count as a step, so nobody falls back
  const quiz = quizStages(n), best = useBest(quizId(n)), quizNow = !!quiz && next < 0 && best === null;
  // a visitor can do the first step of a level; the rest opens with a free account
  const guest = useGuest(), locked = (i: number) => guest && (i > 0 || inLevel(n) > 1), join = `/join?next=/learn/${n}`;
  return (
    <>
      <StageHead n={n} total={rows.length} count={rows.filter((r) => r.done).length} />
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-8">
      {guest && (inLevel(n) > 1 || rows[0].done) && <SaveNudge text="Go on with a free account: your progress stays safe, and you get your own plan" />}
      {guest && inLevel(n) === 1 && !rows[0].done && <p className="mb-3 flex items-center gap-2 text-lg"><Lock size={18} strokeWidth={1.75} aria-hidden />The first step is open for everyone. The rest opens with a free account</p>}
      <Road>
        {rows.map((r, i) => locked(i) && !r.done ? <Stop key={r.title} state={i === next ? "here" : "ahead"} mark={<Lock size={16} strokeWidth={1.75} />} title={r.title} meta={<>{r.meta}<span className="sr-only">. Opens with a free account</span></>} href={join} /> : <Stop key={r.title} state={i === next ? "here" : r.done ? "done" : "ahead"} mark={<r.Icon size={16} strokeWidth={1.75} />} title={r.title} meta={r.meta} pic={r.pic} href={r.href} run={r.run} />)}
        {quiz && <Stop state={quizNow ? "here" : best === null ? "ahead" : "done"} mark={guest ? <Lock size={16} strokeWidth={1.75} /> : <ClipboardCheck size={16} strokeWidth={1.75} />} title={`Short test: stages ${inLevel(quiz[0])} to ${inLevel(n)}`} meta={guest ? "15 exercises. Opens with a free account" : best === null ? "15 exercises, one from each lesson, about 6 minutes" : `Your best result: ${best}%. Try again with other exercises`} href={guest ? join : undefined} run={() => open(quizConfig(n))} />}
      </Road>
      {next < 0 && inLevel(n) < level.stages.length && <Link href={`/learn/${n + 1}`} className={`${quizNow ? btn.secondary : btn.primary} mt-5`}>Go to stage {inLevel(n + 1)}: {getStage(n + 1)!.title}</Link>}
      {next < 0 && level.id === "a1" && inLevel(n) === level.stages.length && <Link href="/learn" onClick={() => setLevel("a2")} className={`${btn.primary} mt-5`}>Go on with A2</Link>}
      </div>
      {node}
    </>
  );
}
