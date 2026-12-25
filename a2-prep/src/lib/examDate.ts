"use client";

import { useSyncExternalStore } from "react";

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

// Days until the exam, calculated in the browser only (null while pre-rendering).
const noop = () => () => {};
export function useDaysLeft(): number | null {
  const exam = useExamDate();
  const now = useSyncExternalStore(noop, () => Math.floor(Date.now() / 60_000), () => null);
  if (now === null) return null;
  return Math.max(0, Math.ceil((new Date(exam).getTime() - now * 60_000) / 86_400_000));
}
