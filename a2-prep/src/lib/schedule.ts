// The learning rules, without React or storage, so they can be tested on their own.
//
// A word sits in one of 5 slots (6 is "slot 5 again": a month until the next review). Recalling it on the day it is due moves it one slot on;
// forgetting it sends it back to slot 1. Choosing from options or matching pairs is a
// warm-up: it can be a lucky guess, so it never moves a word.

export const INTERVALS = [0, 1, 2, 4, 8, 16, 30]; // days until the next review, per slot
export const FINAL_WEEK = 6; // days before the exam: no new words, every word once more
export const DEFAULT_PACE = 20;
export const PACES = [5, 10, 15, 20, 25, 30];

export type Entry = {
  box: number;
  due: number; // day number
  days?: number; // on how many different days the word was recalled since it was last forgotten
  on?: number; // last day it was recalled
  met?: number; // day it was first learned
  t?: number; // when it last changed: the newer copy wins when two devices meet
};
export type Progress = Record<string, Entry>;
export type How = "recall" | "warmup" | "check"; // check: the quick "do you know this?" round

// Entries saved before `days` existed: a word in slot 3+ had passed at least two review days.
const recallDays = (e: Entry) => e.days ?? e.box - 1;

export const known = (e: Entry | undefined) => !!e && recallDays(e) >= 2;

// Same word, same answer every time; spreads the last reviews evenly over the final week.
function spread(id: string, n: number) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % n;
}

/** The day a word comes back. A gap never jumps over the exam: such words return in the final week. */
export function dueDay(e: Entry, id: string, exam: number, today: number): number {
  const from = exam - FINAL_WEEK;
  if (exam <= today || e.due < exam) return e.due;
  const last = e.due - INTERVALS[e.box];
  return last >= from ? e.due : from + spread(id, FINAL_WEEK);
}

export function applyAnswer(e: Entry | undefined, id: string, ok: boolean, how: How, exam: number, today: number): Entry {
  if (!e) {
    // Known before the first lesson: come back once to make sure. It is not one of today's new words.
    if (how === "check") return { box: 3, due: today + INTERVALS[3], days: 1, on: today };
    return how === "recall" && ok
      ? { box: 2, due: today + INTERVALS[2], days: 1, on: today, met: today } // knew it without a lesson
      : { box: 1, due: today + INTERVALS[1], days: 0, met: today };
  }
  if (how !== "recall") return e;
  if (!ok) return { ...e, box: 1, due: today + INTERVALS[1], days: 0, on: undefined };
  const next: Entry = { ...e, days: recallDays(e) + (e.on === today ? 0 : 1), on: today };
  if (dueDay(e, id, exam, today) <= today) {
    next.box = Math.min(e.box + 1, INTERVALS.length - 1);
    next.due = today + INTERVALS[next.box];
  }
  return next;
}

/** How many new words to learn today. */
export function newLeftToday(pace: number, daysLeft: number, newToday: number) {
  if (daysLeft > 0 && daysLeft <= FINAL_WEEK) return 0;
  return Math.max(0, pace - newToday);
}

/** How many new words this pace reaches before the final week. */
export function reachable(pace: number, daysLeft: number, newToday: number, unseen: number) {
  const later = Math.max(0, daysLeft - FINAL_WEEK - 1) * pace;
  return Math.min(unseen, later + newLeftToday(pace, daysLeft, newToday));
}

// ---- After a break: a fixed amount each day instead of a growing pile ----
export const CATCH_UP_FROM = 80; // so many words waiting means the learner has fallen behind
export const CATCH_UP_DAILY = 60;

/** How many reviews to ask for today, and whether new words should wait. */
export function reviewPlan(due: number, doneToday: number, daysLeft: number) {
  const finalWeek = daysLeft > 0 && daysLeft <= FINAL_WEEK;
  const behind = !finalWeek && due + doneToday > CATCH_UP_FROM && due > 20;
  return { behind, left: behind ? Math.max(0, Math.min(due, CATCH_UP_DAILY - doneToday)) : due };
}
