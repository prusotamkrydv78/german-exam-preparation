"use client";

import { useSyncExternalStore } from "react";
import { isLevel, type LevelId } from "@/data/levels";
import { createStore } from "./store";
import { DEFAULT_EXAM, hasOldProgress, setExamDate } from "./examDate";

// Which level the student learns now. Words, results and reviews are shared by all levels.
// Students from the time before levels never chose one: they are in A2.
const store = createStore<LevelId | "">("a2prep:level", "", (raw) => (isLevel(raw) ? raw : ""));
export const readLevel = (): LevelId => store.get() || "a2";
export const useLevel = (): LevelId => store.use() || "a2";

export function setLevel(id: LevelId) {
  // the date that was only assumed until now must not disappear with the first choice
  if (!store.get() && localStorage.getItem("a2prep:guest") !== "1" && hasOldProgress() && !localStorage.getItem("a2prep:exam-date")) setExamDate(DEFAULT_EXAM);
  store.set(id);
}

const EVENTS = ["storage", "a2prep:level", "a2prep:vocab", "a2prep:path", "a2prep:scores", "a2prep:exam-date"];
const subscribe = (cb: () => void) => {
  for (const e of EVENTS) window.addEventListener(e, cb);
  return () => { for (const e of EVENTS) window.removeEventListener(e, cb); };
};
/** false: a new student who has to choose. null: not known yet, while the page is made on the server. */
export const useChosen = () => useSyncExternalStore(subscribe, () => !!store.get() || hasOldProgress() || !!localStorage.getItem("a2prep:exam-date"), () => null);
