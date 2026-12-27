"use client";

import { createStore } from "./store";

// Texts of the writing tasks, one per stage. They are synced, so logging out does not lose them.
export type Draft = { x: string; t: number }; // t: when it last changed
export type Drafts = Record<string, Draft>;
export const DRAFT_MAX = 3000;
export const OLD = 1; // saved before drafts had a time

/** Older versions saved only the text. Broken entries are left out. */
export function cleanDrafts(raw: string): Drafts {
  const v: unknown = JSON.parse(raw);
  if (typeof v !== "object" || v === null) return {};
  return Object.fromEntries(Object.entries(v).flatMap(([n, d]): [string, Draft][] => {
    const x = typeof d === "string" ? d : d?.x, t = typeof d === "string" ? OLD : d?.t;
    return /^\d+$/.test(n) && typeof x === "string" && Number.isFinite(t) ? [[n, { x: x.slice(0, DRAFT_MAX), t }]] : [];
  }));
}
const store = createStore<Drafts>("a2prep:drafts", {}, cleanDrafts);
export const readDrafts = store.get;
export const useDrafts = store.use;
export const setDraft = (stage: number, x: string) => { if (x.length <= DRAFT_MAX) store.set({ ...store.get(), [stage]: { x, t: Date.now() } }); };
