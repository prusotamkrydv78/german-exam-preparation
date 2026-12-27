"use client";

import type { LevelId } from "@/data/levels";
import { createStore } from "./store";
import { EXAMS, type Marks, type Part } from "./exam";

/** One practice exam on this device. It is saved all the time, so a reload loses nothing.
    ends: when the time is over; null: the part has not been started. */
export type Run = { part: Part; ends: number | null; cue: number; answers: Record<string, string>; texts: string[]; marks: Marks };

function createRun(level: LevelId, key: string) {
  const fresh: Run = { part: EXAMS[level].order[0], ends: null, cue: 0, answers: {}, texts: EXAMS[level].letters.map(() => ""), marks: {} };
  const store = createStore<Run | null>(key, null, (raw) => {
    const r = JSON.parse(raw);
    return ["lesen", "hoeren", "schreiben", "result"].includes(r?.part) && r.texts?.length === fresh.texts.length ? { ...fresh, ...r } : null;
  });
  const read = () => store.get() ?? fresh;
  return { fresh, read, useRun: store.use, change: (part: Partial<Run>) => store.set({ ...read(), ...part }), end: () => store.set(null) };
}
export type RunStore = ReturnType<typeof createRun>;
export const RUNS: Record<LevelId, RunStore> = { a1: createRun("a1", "a2prep:exam-run-a1"), a2: createRun("a2", "a2prep:exam-run") };
