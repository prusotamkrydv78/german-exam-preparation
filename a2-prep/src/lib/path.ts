"use client";

import { STAGES, STEPS, type StepName } from "@/data/course";
import { STAGE_WORDS } from "@/data/path";
import { createStore } from "./store";
import { isStarted, useProgress, type Progress } from "./vocabProgress";
import { useAllBest } from "./scores";

// Finished steps of the course, "3-write": when. Words and reading are read from their own progress.
export type Done = Record<string, number>;
const store = createStore<Done>("a2prep:path", {}, (raw) => JSON.parse(raw));
export const readDone = store.get;
export const useDone = store.use;
export const finish = (stage: number, step: StepName) => { const k = `${stage}-${step}`; if (!store.get()[k]) store.set({ ...store.get(), [k]: Date.now() }); };

/** How far one stage is: one point per word lesson and per step. n counts from 1. */
export function stageState(n: number, p: Progress, best: Record<string, number>, done: Done) {
  const s = STAGES[n - 1];
  const words = STAGE_WORDS[n - 1].map((l) => l.every((w) => isStarted(p, w.id)));
  const steps = Object.fromEntries(STEPS.map((x) => [x, !!done[`${n}-${x}`]])) as Record<StepName, boolean>;
  const read = s.read ? best[s.read] !== undefined : null;
  const all = [...words, ...STEPS.map((x) => steps[x]), ...(read === null ? [] : [read])];
  return { words, steps, read, count: all.filter(Boolean).length, total: all.length };
}
export function currentStage(p: Progress, best: Record<string, number>, done: Done) {
  for (let n = 1; n <= STAGES.length; n++) { const s = stageState(n, p, best, done); if (s.count < s.total) return n; }
  return STAGES.length;
}
export function usePath() {
  const p = useProgress(), best = useAllBest(), done = useDone();
  return { current: currentStage(p, best, done), state: (n: number) => stageState(n, p, best, done) };
}
