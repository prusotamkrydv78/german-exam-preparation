"use client";

// The student's own plan: why, how long and on which days. It is saved with the settings of the account.
import { useSyncExternalStore } from "react";
import { getLevel, type LevelId } from "@/data/levels";
import { levelWords } from "@/data/path";
import { useDays } from "./activity";
import { useMe } from "./me";
import { FINAL_WEEK } from "./schedule";
import { createStore } from "./store";
import { isStarted, type Progress } from "./vocabProgress";

export const GOALS = { work: "Work in Germany", study: "Study or Ausbildung", family: "Family or friends", exam: "Pass the exam", fun: "Just for me" } as const;
export type Goal = keyof typeof GOALS;
export const isGoal = (x: unknown): x is Goal => typeof x === "string" && Object.hasOwn(GOALS, x);
export const goal = createStore<Goal | "">("a2prep:goal", "", (raw) => (isGoal(raw) ? raw : ""));

/** Minutes a day, and how many new words fit into them. */
export const MINUTES = [5, 10, 20] as const;
export const minutes = createStore<string>("a2prep:minutes", "", (raw) => (MINUTES.some((m) => String(m) === raw) ? raw : ""));
export const paceFor = (m: number) => m;
/** We can't see minutes, only answers: about four in a minute. */
export const answersFor = (m: number) => m * 4;

/** Learning days as digits, 1 = Monday to 7 = Sunday. */
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const isDays = (x: unknown): x is string => typeof x === "string" && /^1?2?3?4?5?6?7?$/.test(x) && x.length > 0;
export const learnDays = createStore<string>("a2prep:days", "", (raw) => (isDays(raw) ? raw : ""));
export const weekday = (day: number) => ((day + 3) % 7) + 1; // day number 0 was a Thursday
export const monday = (day: number) => day - ((day + 3) % 7);

const noop = () => () => {};
export const localDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
/** null while the page is made on the server */
export const useToday = () => useSyncExternalStore(noop, localDay, () => null);

/** This week from Monday: was there practice, is it a learning day, is it today? */
export function useWeek() {
  const now = useToday(), done = useDays(), plan = learnDays.use();
  const from = now === null ? 0 : monday(now);
  const list = DAY_NAMES.map((name, i) => ({ name, n: now === null ? 0 : done[from + i] ?? 0, planned: plan.includes(String(i + 1)), today: from + i === now, future: now !== null && from + i > now }));
  return { list, days: list.filter((d) => d.n > 0).length, today: now === null ? 0 : done[now] ?? 0, planned: plan.length };
}

/** How long the words of a level take at this speed, and if that is before the exam. */
export function forecast(level: LevelId, p: Progress, pace: number, daysAWeek: number, daysLeft: number) {
  const left = levelWords(level).filter((w) => !isStarted(p, w.id)).length;
  const weeks = Math.ceil(left / (pace * daysAWeek));
  return { left, weeks, words: levelWords(level).length, stages: getLevel(level).stages.length, inTime: daysLeft === 0 ? null : weeks * 7 <= daysLeft - FINAL_WEEK };
}

// ---- Who needs an account ----
// Visitors since the free account became part of the course carry this mark (set in layout.tsx before the first paint).
// Students who learned without an account before that don't have it, and keep everything open.
const mark = createStore<boolean>("a2prep:guest", false, (raw) => raw === "1");
export const useGuest = () => { const m = mark.use(), me = useMe(); return m && !me; };
