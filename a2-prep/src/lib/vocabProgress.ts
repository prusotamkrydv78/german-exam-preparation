"use client";

import { useSyncExternalStore } from "react";
import { examDay } from "./examDate";
import { countActivity } from "./activity";
import { applyAnswer, dueDay, known, type How, type Progress } from "./schedule";

export type { Progress } from "./schedule";

const KEY = "a2prep:vocab";
const EVENT = "a2prep:vocab";
const DAY = 86_400_000;
// Day number in the learner's own time zone, so a new day starts at midnight.
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / DAY);

let cache: { raw: string | null; value: Progress } = { raw: null, value: {} };
export function readProgress(): Progress {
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

/** Save an answer. The rules are in schedule.ts. */
export function grade(id: string, ok: boolean, how: How) {
  const all = readProgress();
  const next = applyAnswer(all[id], id, ok, how, examDay(), today());
  if (next === all[id]) return;
  localStorage.setItem(KEY, JSON.stringify({ ...all, [id]: { ...next, t: Date.now() } }));
  window.dispatchEvent(new Event(EVENT));
}

// ---- History of every answer, one line each: seconds,word,task,ok,milliseconds.
// It stays in this browser. A smarter review plan can be built from it later.
const LOG_KEY = "a2prep:log";
const LOG_MAX = 600_000; // characters, about 10,000 answers
export type LogLine = { at: number; id: string; task: string; ok: boolean; ms: number };
export function readLog(): LogLine[] {
  return (localStorage.getItem(LOG_KEY) ?? "").split("\n").filter(Boolean).map((l) => {
    const [at, id, task, ok, ms] = l.split(",");
    return { at: Number(at), id, task, ok: ok === "1", ms: Number(ms) };
  });
}
export function logAnswer(id: string, task: string, ok: boolean, ms: number) {
  countActivity();
  try {
    let log = (localStorage.getItem(LOG_KEY) ?? "") + `${Math.floor(Date.now() / 1000)},${id},${task},${ok ? 1 : 0},${Math.round(ms)}\n`;
    if (log.length > LOG_MAX) log = log.slice(log.indexOf("\n", LOG_MAX / 4) + 1);
    localStorage.setItem(LOG_KEY, log);
  } catch {
    // storage is full: learning matters more than the history
  }
}

// Put the words that need practice first: weakest slots, then new words, then strong ones.
export function pickWeakest<T extends { id: string }>(words: T[], p: Progress, n: number): T[] {
  const rank = (id: string) => (p[id] ? p[id].box : 1.5);
  return [...words].sort((a, b) => rank(a.id) - rank(b.id)).slice(0, n);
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
  return useSyncExternalStore(subscribe, readProgress, () => EMPTY);
}

export const isStarted = (p: Progress, id: string) => p[id] !== undefined;
export const isKnown = (p: Progress, id: string) => known(p[id]);
export const isDue = (p: Progress, id: string) => p[id] !== undefined && dueDay(p[id], id, examDay(), today()) <= today();
/** Words answered from memory today: remembered, or forgotten and due again tomorrow. */
export const countReviewedToday = (p: Progress) => {
  const entries = Object.values(p);
  if (!entries.length) return 0;
  const d = today();
  return entries.filter((e) => e.met !== d && (e.on === d || (e.box === 1 && e.days === 0 && e.due === d + 1))).length;
};
export const countNewToday = (p: Progress) => {
  const entries = Object.values(p);
  return entries.length ? entries.filter((e) => e.met === today()).length : 0;
};
