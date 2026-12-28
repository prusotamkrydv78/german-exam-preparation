"use client";

import { ApiError, api } from "./api";
import { readActivity } from "./activity";
import { OLD, readDrafts, type Drafts } from "./drafts";
import { readDone, currentStage, type Done } from "./path";
import { createStore } from "./store";
import { readLevel } from "./level";
import { isKnown, readProgress, type Progress } from "./vocabProgress";
import { readMarks, type Marks } from "./marks";
import { PACES } from "./schedule";

// The device keeps the full copy, so everything works offline. This file compares it with the account:
// send what changed here, take what changed elsewhere. The newer answer wins.
type Row = { k: string; i: string; d: unknown; t: number };
type State = { since: number; sent: number; set: Record<string, string>; device: string };
const KEY = "a2prep:sync";
const SETTINGS = ["exam-date", "pace", "lang", "level", "goal", "minutes", "days"];
export const unread = createStore<boolean>("a2prep:unread", false, (raw) => raw === "true");

const state = (): State => {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? ""); if (s.device) return s; } catch { /* first time */ }
  return { since: 0, sent: 0, set: {}, device: Math.random().toString(36).slice(2, 14) };
};
const read = <T,>(k: string): Record<string, T> => { try { return JSON.parse(localStorage.getItem(k) ?? "{}"); } catch { return {}; } };

async function run() {
  if (!localStorage.getItem("a2prep:me")) return;
  const s = state(), started = Date.now();
  const words = readProgress(), marks = readMarks(), best = read<number>("a2prep:lesen-best"), done = readDone();
  const items: Row[] = [];
  const add = (k: string, i: string, d: unknown, t = 1) => { if (t >= s.sent || s.sent === 0) items.push({ k, i, d, t }); };
  for (const [i, e] of Object.entries(words)) add("v", i, e, e.t);
  for (const [i, e] of Object.entries(marks)) add("m", i, e, e.t);
  for (const [i, n] of Object.entries(best)) items.push({ k: "l", i, d: n, t: started });
  for (const [i, t] of Object.entries(done)) add("p", i, 1, t);
  for (const [i, e] of Object.entries(readDrafts())) if (e.t === OLD) items.push({ k: "d", i, d: e.x, t: OLD }); else add("d", i, e.x, e.t);
  for (const i of SETTINGS) {
    const v = localStorage.getItem(`a2prep:${i}`);
    // on a new device the account's settings win over the ones already there
    if (v !== null && v !== s.set[i]) items.push({ k: "s", i, d: v, t: s.since ? started : 1 });
  }
  const ids = Object.keys(words);
  const res = await api<{ now: number; items: Row[]; unread: boolean }>("sync", {
    since: s.since, device: s.device, days: readActivity(), items,
    met: ids.length, known: ids.filter((i) => isKnown(words, i)).length, stage: currentStage(words, best, done, readLevel()),
  });
  // someone logged out while this was on its way
  if (!localStorage.getItem("a2prep:me")) return;
  merge(res.items);
  const set = Object.fromEntries(SETTINGS.map((i) => [i, localStorage.getItem(`a2prep:${i}`) ?? ""]));
  localStorage.setItem(KEY, JSON.stringify({ since: res.now, sent: started, set, device: s.device } satisfies State));
  if (unread.get() !== res.unread) { localStorage.setItem("a2prep:unread", String(res.unread)); window.dispatchEvent(new Event("a2prep:unread")); }
}

function merge(rows: Row[]) {
  // read again: the student may have answered while the request was on its way
  const words: Progress = { ...readProgress() }, marks: Record<string, Marks> = { ...readMarks() }, best = read<number>("a2prep:lesen-best"), done: Done = { ...readDone() }, drafts: Drafts = { ...readDrafts() };
  const changed = new Set<string>();
  const put = (k: string, v: string, event = k) => { localStorage.setItem(k, v); changed.add(event); };
  let w = false, m = false, l = false, p = false, d = false;
  for (const r of rows) {
    if (r.k === "v" && r.t > (words[r.i]?.t ?? 0)) { words[r.i] = { ...(r.d as Progress[string]), t: r.t }; w = true; }
    if (r.k === "m" && r.t > (marks[r.i]?.t ?? 0)) { marks[r.i] = { ...(r.d as Marks), t: r.t }; m = true; }
    if (r.k === "l" && Number(r.d) > (best[r.i] ?? -1)) { best[r.i] = Number(r.d); l = true; }
    if (r.k === "p" && !done[r.i]) { done[r.i] = r.t; p = true; }
    if (r.k === "d" && typeof r.d === "string" && r.t > (drafts[r.i]?.t ?? 0)) { drafts[r.i] = { x: r.d, t: r.t }; d = true; }
    if (r.k === "s" && SETTINGS.includes(r.i) && typeof r.d === "string" && localStorage.getItem(`a2prep:${r.i}`) !== r.d && (r.i !== "pace" || PACES.includes(Number(r.d))))
      put(`a2prep:${r.i}`, r.d, r.i !== "pace" && r.i !== "exam-date" ? `a2prep:${r.i}` : "a2prep:exam-date");
  }
  if (w) put("a2prep:vocab", JSON.stringify(words));
  if (m) put("a2prep:marks", JSON.stringify(marks));
  if (l) put("a2prep:lesen-best", JSON.stringify(best), "a2prep:scores");
  if (p) put("a2prep:path", JSON.stringify(done));
  if (d) put("a2prep:drafts", JSON.stringify(drafts));
  for (const e of changed) window.dispatchEvent(new Event(e));
}

let running: Promise<void> | null = null;
/** One at a time. Asking during a run waits for a second one, so nothing newer is left behind. */
export async function syncNow(): Promise<void> {
  if (running) { await running.catch(() => {}); if (running) return running; }
  running = run().finally(() => { running = null; });
  try { await running; } catch (e) {
    // logged out elsewhere: keep the progress here, ask for a login
    if (e instanceof ApiError && e.status === 401) { localStorage.removeItem("a2prep:me"); window.dispatchEvent(new Event("a2prep:me")); }
    throw e;
  }
}
