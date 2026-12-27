"use client";

import { LESSONS, type Task } from "@/data/lessons";
import { createStore } from "./store";

// Exercises that went wrong on the first try. They come back at the start of a later lesson,
// until they are right on the first try there. "101-1-2": stage, lesson and exercise, counted from 0 inside the lesson.
const store = createStore<Record<string, number>>("a2prep:slips", {}, (raw) => JSON.parse(raw));
export const taskId = (stage: number, lesson: number, task: number) => `${stage}-${lesson}-${task}`;
export const findTask = (id: string): { task: Task; stage: number; lesson: number } | null => {
  const [stage, lesson, n] = id.split("-").map(Number), task = LESSONS[stage]?.[lesson]?.tasks[n];
  return task ? { task, stage, lesson } : null;
};
export const addSlip = (id: string) => { if (!store.get()[id]) store.set({ ...store.get(), [id]: Date.now() }); };
export const clearSlip = (id: string) => store.set(Object.fromEntries(Object.entries(store.get()).filter(([k]) => k !== id)));
/** The oldest mistakes of other lessons, two at most, so that a lesson never starts with a pile. */
export const oldSlips = (stage: number, lesson: number) =>
  Object.entries(store.get()).filter(([id]) => findTask(id) && !id.startsWith(`${stage}-${lesson}-`)).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([id]) => id);
