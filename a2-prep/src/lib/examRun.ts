"use client";

import { createStore } from "./store";
import type { Marks } from "./exam";

export type Part = "lesen" | "hoeren" | "schreiben" | "result";
/** One practice exam on this device. It is saved all the time, so a reload loses nothing.
    ends: when the time is over; null: the part has not been started. */
export type Run = { part: Part; ends: number | null; cue: number; answers: Record<string, string>; texts: string[]; marks: Marks };
export const NEW_RUN: Run = { part: "lesen", ends: null, cue: 0, answers: {}, texts: ["", ""], marks: {} };

const store = createStore<Run | null>("a2prep:exam-run", null, (raw) => {
  const r = JSON.parse(raw);
  return ["lesen", "hoeren", "schreiben", "result"].includes(r?.part) && r.texts?.length === 2 ? { ...NEW_RUN, ...r } : null;
});
export const useRun = store.use;
export const readRun = () => store.get() ?? NEW_RUN;
export const change = (part: Partial<Run>) => store.set({ ...readRun(), ...part });
export const endRun = () => store.set(null);
