"use client";

import { createStore } from "./store";

// Answers per day on this device. Study groups add these up for their weekly goal.
const days = createStore<Record<string, number>>("a2prep:activity", {}, (raw) => JSON.parse(raw));
const localDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
export function countActivity(n = 1) {
  const d = localDay();
  const recent = Object.fromEntries(Object.entries(days.get()).filter(([k]) => Number(k) > d - 8));
  try { days.set({ ...recent, [d]: (recent[d] ?? 0) + n }); } catch { /* storage is full */ }
}
export const readActivity = () => Object.entries(days.get()).map(([d, n]) => ({ d: Number(d), n }));
