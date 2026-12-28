"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PACE, PACES } from "./schedule";

const KEY = "a2prep:exam-date";
const EVENT = "a2prep:exam-date";
export const DEFAULT_EXAM = "2027-01-31";
/** Learning from the time before students chose a level. The app assumed one exam date for them. */
export const hasOldProgress = () => ["vocab", "path", "lesen-best", "drafts"].some((k) => (localStorage.getItem("a2prep:" + k) ?? "{}") !== "{}");
/** A visitor who only tried some words is not a student from that time. */
const visitor = () => localStorage.getItem("a2prep:guest") === "1" && !localStorage.getItem("a2prep:me");
/** The date of the exam, or "" for a student who has none. */
const readExam = () => localStorage.getItem(KEY) || (!localStorage.getItem("a2prep:level") && !visitor() && hasOldProgress() ? DEFAULT_EXAM : "");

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
  return useSyncExternalStore(subscribe, readExam, () => "");
}

const dayOf = (date: string) => !date ? 0 : Math.floor(new Date(date).getTime() / 86_400_000);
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
/** True after the exam, and when there is no date. */
export function useExamOver(): boolean {
  const exam = useExamDate();
  const now = useSyncExternalStore(noop, localDay, () => null);
  return now !== null && dayOf(exam) < now;
}

// The exam as a day number, comparable with the day numbers in schedule.ts.
export const examDay = () => dayOf(readExam());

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
