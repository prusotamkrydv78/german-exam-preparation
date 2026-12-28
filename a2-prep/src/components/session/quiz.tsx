"use client";

import { LESSONS } from "@/data/lessons";
import { getStage, inLevel, levelOf } from "@/data/levels";
import { levelWords } from "@/data/path";
import { findTask, quizStages, quizTasks } from "@/lib/slips";
import { Bar, btn } from "../ui";
import { lessonConfig } from "./lesson";
import { Foot, Frame } from "./parts";
import type { SessionConfig } from "./Session";

const PASS = 60; // percent, like in the Goethe exam

/** The short test after stage `last`: one exercise from every lesson of three stages. */
export function quizConfig(last: number): SessionConfig {
  const from = quizStages(last)![0];
  return { title: `Short test: stages ${inLevel(from)} to ${inLevel(last)}`, mode: "learn", words: [], pool: levelWords(levelOf(last).id), quiz: { last, ids: quizTasks(last, Math.floor(Math.random() * 10)) } };
}

/** The result: how each stage went, and the lessons that are worth doing again. */
export function QuizEnd({ last, ids, slips, onClose, onOpen }: { last: number; ids: string[]; slips: string[]; onClose: () => void; onOpen: (c: SessionConfig) => void }) {
  const right = ids.length - slips.length, passed = (right / ids.length) * 100 >= PASS;
  const missed = slips.map((id) => findTask(id)!);
  return (
    <Frame how={passed ? "You passed the short test" : "Not passed yet"} foot={<Foot><button onClick={() => onOpen(quizConfig(last))} className={`${btn.secondary} flex-1`}>Try again</button><button autoFocus onClick={onClose} className={`${btn.primary} flex-1`}>Done</button></Foot>}>
      <p className="font-sign text-6xl font-bold tabular-nums">{right}<span className="text-muted"> / {ids.length}</span></p>
      <p className="mt-2 text-lg text-muted">{passed ? "In the Goethe exam you also need 60 percent" : "You need 60 percent, 9 of 15, like in the Goethe exam. Repeat the lessons below, then try again"}</p>
      <ul className="mt-6 space-y-4">
        {quizStages(last)!.map((n) => {
          const all = ids.filter((id) => findTask(id)!.stage === n).length, ok = all - missed.filter((m) => m.stage === n).length;
          return <li key={n}><span className="mb-1.5 flex justify-between gap-3 font-medium"><span>Stage {inLevel(n)}: {getStage(n)!.title}</span><span className="tabular-nums">{ok} of {all}</span></span><Bar value={ok} total={all} /></li>;
        })}
      </ul>
      {missed.length > 0 && <>
        <h2 className="mt-8 font-sign text-2xl font-bold">Do these lessons again</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {missed.map(({ stage, lesson }) => <li key={`${stage}-${lesson}`}><button onClick={() => onOpen(lessonConfig(stage, lesson))} className="flex min-h-14 w-full items-center gap-3 py-2 text-left underline-offset-4 hover:underline"><span className="min-w-0 flex-1"><span lang="de" className="block font-serif text-lg font-medium">{LESSONS[stage][lesson].title}</span><span className="block text-ui text-muted">Stage {inLevel(stage)}, lesson {lesson + 1}</span></span></button></li>)}
        </ul>
      </>}
    </Frame>
  );
}
