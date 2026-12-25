"use client";

import { useSyncExternalStore } from "react";

// Simple spaced repetition (Leitner boxes).
// box 1 = just learned / got wrong → review tomorrow; box 5 → review in 16 days.
// A word counts as "known" from box 2 upwards.
const KEY = "a2prep:vocab";
const EVENT = "a2prep:vocab";
const INTERVALS = [0, 1, 2, 4, 8, 16];
const DAY = 86_400_000;
const today = () => Math.floor(Date.now() / DAY);

export type Progress = Record<string, { box: number; due: number }>;

let cache: { raw: string | null; value: Progress } = { raw: null, value: {} };
function read(): Progress {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    try {
      cache = { raw, value: raw ? JSON.parse(raw) : {} };
    } catch {
      cache = { raw, value: {} };
    }
  }
  return cache.value;
}

export function grade(id: string, knew: boolean) {
  const all = { ...read() };
  const box = knew ? Math.min((all[id]?.box ?? 0) + 1, 5) : 1;
  all[id] = { box, due: today() + INTERVALS[box] };
  localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

const EMPTY: Progress = {};
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const isKnown = (p: Progress, id: string) => (p[id]?.box ?? 0) >= 2;
export const isDue = (p: Progress, id: string) => p[id] !== undefined && p[id].due <= today();
