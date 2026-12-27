"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PACE, PACES } from "./schedule";

const KEY = "a2prep:exam-date";
const EVENT = "a2prep:exam-date";
export const DEFAULT_EXAM = "2027-01-31";

export function setExamDate(v: string) {
  localStorage.setItem(KEY, v);
  window.dispatchEvent(new Event(EVENT));
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function useExamDate() {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) || DEFAULT_EXAM, () => DEFAULT_EXAM);
}

const dayOf = (date: string) => Math.floor(new Date(date).getTime() / 86_400_000);
// The calendar day where the learner is, so the number changes at midnight there.
const localDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
export const daysUntil = (exam: string, day: number) => Math.max(0, dayOf(exam) - day);

// Days until the exam, calculated in the browser only (null while pre-rendering).
const noop = () => () => {};
export function useDaysLeft(): number | null {
  const exam = useExamDate();
  const now = useSyncExternalStore(noop, localDay, () => null);
  return now === null ? null : daysUntil(exam, now);
}
/** True after the exam, also when the date was never chosen and the default one is over. */
export function useExamOver(): boolean {
  const exam = useExamDate();
  const now = useSyncExternalStore(noop, localDay, () => null);
  return now !== null && dayOf(exam) < now;
}

// The exam as a day number, comparable with the day numbers in schedule.ts.
export const examDay = () => dayOf(localStorage.getItem(KEY) || DEFAULT_EXAM);

// ---- New words per day, chosen by the learner ----
const PACE_KEY = "a2prep:pace";
export function setPace(n: number) {
  localStorage.setItem(PACE_KEY, String(n));
  window.dispatchEvent(new Event(EVENT));
}
export function usePace() {
  return useSyncExternalStore(
    subscribe,
    () => {
      const n = Number(localStorage.getItem(PACE_KEY));
      return PACES.includes(n) ? n : DEFAULT_PACE;
    },
    () => DEFAULT_PACE,
  );
}
