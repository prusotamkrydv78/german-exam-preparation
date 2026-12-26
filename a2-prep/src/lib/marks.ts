"use client";

import { createStore } from "./store";

// Small marks per word, next to the schedule: 1 = right last time, 0 = wrong last time.
// They show what a word still needs, but never change when it comes back.
export type Marks = {
  w?: 0 | 1; // wrote the German word
  a?: 0 | 1; // article
  f?: 0 | 1; // plural or Perfekt
  m?: number; // how often it was forgotten since it was last known
  h?: string; // the learner's own memory hook
  t?: number; // when it last changed
};
export const STUBBORN = 3;

const store = createStore<Record<string, Marks>>("a2prep:marks", {}, (raw) => JSON.parse(raw));
export const useMarks = store.use;
export const readMarks = store.get;
export function setMark(id: string, change: Partial<Marks>) {
  const all = store.get();
  store.set({ ...all, [id]: { ...all[id], ...change, t: Date.now() } });
}
export function countMiss(id: string, ok: boolean, known: boolean) {
  const m = store.get()[id]?.m ?? 0;
  if (!ok) setMark(id, { m: m + 1 });
  else if (known && m > 0) setMark(id, { m: 0 });
}
export const isStubborn = (all: Record<string, Marks>, id: string) => (all[id]?.m ?? 0) >= STUBBORN;
