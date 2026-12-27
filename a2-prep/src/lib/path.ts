"use client";

import { STEPS, type StepName } from "@/data/course";
import { LESSONS } from "@/data/lessons";
import { getLevel, getStage, type LevelId } from "@/data/levels";
import { stageWords } from "@/data/path";
import { useLevel } from "./level";
import { createStore } from "./store";
import { isStarted, useProgress, type Progress } from "./vocabProgress";
import { useAllBest } from "./scores";

// Finished steps of the course, "3-write": when. Words and reading are read from their own progress.
export type Done = Record<string, number>;
const store = createStore<Done>("a2prep:path", {}, (raw) => JSON.parse(raw));
export const readDone = store.get;
export const useDone = store.use;
export const finish = (stage: number, step: StepName | `l${number}`) => { const k = `${stage}-${step}`; if (!store.get()[k]) store.set({ ...store.get(), [k]: Date.now() }); };

/** How far one stage is: one point per lesson and per step. words: the lessons, or the word lists where a stage has no real lessons yet. n: see levels.ts. */
export function stageState(n: number, p: Progress, best: Record<string, number>, done: Done) {
  const s = getStage(n)!;
  // Who did the grammar and met the words before there were lessons does not have to start again.
  const words = stageWords(n).map((l, i) => (LESSONS[n] ? !!done[`${n}-l${i + 1}`] || (!!done[`${n}-grammar`] && l.every((w) => isStarted(p, w.id))) : l.every((w) => isStarted(p, w.id))));
  const steps = Object.fromEntries(STEPS.map((x) => [x, !!done[`${n}-${x}`]])) as Record<StepName, boolean>;
  const read = s.read ? best[s.read] !== undefined : null;
  const all = [...words, ...STEPS.map((x) => steps[x]), ...(read === null ? [] : [read])];
  return { words, steps, read, count: all.filter(Boolean).length, total: all.length };
}
export function currentStage(p: Progress, best: Record<string, number>, done: Done, level: LevelId) {
  const { base, stages } = getLevel(level), last = base + stages.length;
  for (let n = base + 1; n <= last; n++) { const s = stageState(n, p, best, done); if (s.count < s.total) return n; }
  return last;
}
/** How much of a level is done, from 0 to 1: where the train stands. */
export function useTrip() {
  const { state } = usePath(), { base, stages } = getLevel(useLevel());
  const all = stages.map((_, i) => state(base + i + 1));
  return all.reduce((s, x) => s + x.count, 0) / all.reduce((s, x) => s + x.total, 0);
}
export function usePath() {
  const p = useProgress(), best = useAllBest(), done = useDone(), level = useLevel();
  return { current: currentStage(p, best, done, level), state: (n: number) => stageState(n, p, best, done) };
}
