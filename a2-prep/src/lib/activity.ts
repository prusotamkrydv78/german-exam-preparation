"use client";

import { createStore } from "./store";

// Answers per day on this device. Study groups add these up for their weekly goal, and the profile shows them.
const KEEP = 200; // days
const days = createStore<Record<string, number>>("a2prep:activity", {}, (raw) => JSON.parse(raw));
const localDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
export const useDays = days.use;
export function countActivity(n = 1) {
  const d = localDay();
  const recent = Object.fromEntries(Object.entries(days.get()).filter(([k]) => Number(k) > d - KEEP));
  try { days.set({ ...recent, [d]: (recent[d] ?? 0) + n }); } catch { /* storage is full */ }
}
/** The last days, for the account: older ones are there already. */
export const readActivity = () => Object.entries(days.get()).map(([d, n]) => ({ d: Number(d), n })).filter((x) => x.d > localDay() - 8);
