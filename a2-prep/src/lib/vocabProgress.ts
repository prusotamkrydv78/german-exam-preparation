"use client";

import { useSyncExternalStore } from "react";

// Simple spaced repetition (Leitner boxes).
// box 1 = just learned or got wrong → review tomorrow; box 5 → review in 16 days.
// A word counts as "known" from box 2 upwards.
const KEY = "a2prep:vocab";
const EVENT = "a2prep:vocab";
const INTERVALS = [0, 1, 2, 4, 8, 16];
const DAY = 86_400_000;
// Day number in the learner's own time zone, so a new day starts at midnight.
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / DAY);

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

// A word moves up at most once per review date. Repeating it on the same day is good
// practice, but it doesn't prove the word will still be there tomorrow.
// firstBox: 1 when the word was just taught, 2 when the learner knew it without help.
export function grade(id: string, knew: boolean, firstBox: 1 | 2 = 1) {
  const all = { ...read() };
  const cur = all[id];
  let box: number;
  if (!knew) box = 1;
  else if (!cur) box = firstBox;
  else if (cur.due <= today()) box = Math.min(cur.box + 1, 5);
  else box = 0; // not due yet: keep its place
  if (box) all[id] = { box, due: today() + INTERVALS[box] };
  localStorage.setItem(KEY, JSON.stringify(all));
  logActivity();
  window.dispatchEvent(new Event(EVENT));
}

// ---- Daily activity: how many answers per day (for the daily goal and heatmap) ----
const ACT_KEY = "a2prep:activity";
export type Activity = Record<string, number>; // day number → answers
let actCache: { raw: string | null; value: Activity } = { raw: null, value: {} };
function readActivity(): Activity {
  const raw = localStorage.getItem(ACT_KEY);
  if (raw !== actCache.raw) {
    try {
      actCache = { raw, value: raw ? JSON.parse(raw) : {} };
    } catch {
      actCache = { raw, value: {} };
    }
  }
  return actCache.value;
}
function logActivity() {
  const a = { ...readActivity() };
  const d = String(today());
  a[d] = (a[d] ?? 0) + 1;
  localStorage.setItem(ACT_KEY, JSON.stringify(a));
}
const EMPTY_ACT: Activity = {};
export function useActivity(): Activity {
  return useSyncExternalStore(subscribe, readActivity, () => EMPTY_ACT);
}
export const DAILY_GOAL = 30; // answers per day
export const todayNumber = today;

// Put the words that need practice first: weakest boxes, then new words, then strong ones.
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
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const isStarted = (p: Progress, id: string) => p[id] !== undefined;
export const isKnown = (p: Progress, id: string) => (p[id]?.box ?? 0) >= 2;
export const isDue = (p: Progress, id: string) => p[id] !== undefined && p[id].due <= today();
