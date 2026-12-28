"use client";

import { isLevel } from "@/data/levels";
import { cleanDrafts } from "./drafts";
import { DEFAULT_PACE, PACES } from "./schedule";

// Everything the learner has done, as one piece of text that can be sent to another phone.
// The answer history is left out because it is large and only used on this device.
const PREFIX = "A2P1.";
const KEYS = ["a2prep:vocab", "a2prep:marks", "a2prep:lesen-best", "a2prep:exam-date", "a2prep:pace", "a2prep:lang", "a2prep:level", "a2prep:path", "a2prep:drafts", "a2prep:slips", "a2prep:goal", "a2prep:minutes", "a2prep:days"] as const;
const LAST = "a2prep:last-backup";

async function squeeze(data: Uint8Array<ArrayBuffer>, how: CompressionStream | DecompressionStream) {
  return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(how)).arrayBuffer());
}

export async function makeBackup(): Promise<string> {
  const data = Object.fromEntries(KEYS.map((k) => [k, localStorage.getItem(k)]).filter(([, v]) => v !== null));
  const small = await squeeze(new TextEncoder().encode(JSON.stringify(data)), new CompressionStream("deflate-raw"));
  let bytes = "";
  for (const b of small) bytes += String.fromCharCode(b);
  return PREFIX + btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// A backup can come from anywhere, so only well-formed values are let in.
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const record = (raw: unknown): Record<string, unknown> => {
  const v = JSON.parse(String(raw));
  if (typeof v !== "object" || v === null || Array.isArray(v)) throw new Error("bad data");
  return v;
};
const obj = (v: unknown) => (typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {});
const CLEAN: Record<(typeof KEYS)[number], (raw: unknown) => string | null> = {
  "a2prep:vocab": (raw) => JSON.stringify(Object.fromEntries(Object.entries(record(raw)).flatMap(([id, v]) => {
    const e = obj(v);
    if (!isNum(e.box) || !isNum(e.due) || e.box < 1 || e.box > 6) return [];
    const extra = Object.fromEntries(["days", "on", "met", "t"].filter((k) => isNum(e[k])).map((k) => [k, e[k]]));
    return [[id, { box: Math.round(e.box), due: e.due, ...extra }]];
  }))),
  "a2prep:marks": (raw) => JSON.stringify(Object.fromEntries(Object.entries(record(raw)).map(([id, v]) => {
    const m = obj(v);
    const nums = Object.fromEntries(["w", "a", "f", "m", "t"].filter((k) => isNum(m[k])).map((k) => [k, m[k]]));
    return [id, { ...nums, ...(typeof m.h === "string" ? { h: m.h.slice(0, 200) } : {}) }];
  }))),
  "a2prep:lesen-best": (raw) => JSON.stringify(Object.fromEntries(Object.entries(record(raw)).filter(([, v]) => isNum(v)))),
  "a2prep:exam-date": (raw) => (/^\d{4}-\d{2}-\d{2}$/.test(String(raw)) && !Number.isNaN(Date.parse(String(raw))) ? String(raw) : null),
  "a2prep:pace": (raw) => String(PACES.includes(Number(raw)) ? Number(raw) : DEFAULT_PACE),
  "a2prep:path": (raw) => JSON.stringify(Object.fromEntries(Object.entries(record(raw)).filter(([k, v]) => /^\d+-[a-z]+\d*$/.test(k) && isNum(v)))),
  "a2prep:slips": (raw) => JSON.stringify(Object.fromEntries(Object.entries(record(raw)).filter(([k, v]) => /^\d+-\d+-\d+$/.test(k) && isNum(v)))),
  "a2prep:drafts": (raw) => JSON.stringify(cleanDrafts(String(raw))),
  "a2prep:level": (raw) => (isLevel(raw) ? raw : null),
  "a2prep:goal": (raw) => (/^(work|study|family|exam|fun)$/.test(String(raw)) ? String(raw) : null),
  "a2prep:minutes": (raw) => (/^(5|10|20)$/.test(String(raw)) ? String(raw) : null),
  "a2prep:days": (raw) => (/^(?=.)1?2?3?4?5?6?7?$/.test(String(raw)) ? String(raw) : null),
  "a2prep:lang": (raw) => (["both", "ne", "en"].includes(String(raw)) ? String(raw) : null),
};

/** Reads a backup without changing anything yet. Throws if the text is not a complete backup. */
export async function readBackup(text: string) {
  const code = text.replace(/\s/g, "");
  if (!code.startsWith(PREFIX)) throw new Error("not a backup");
  const bytes = Uint8Array.from(atob(code.slice(PREFIX.length).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const data = record(new TextDecoder().decode(await squeeze(bytes, new DecompressionStream("deflate-raw"))));
  const values = KEYS.flatMap((k) => {
    const v = k in data ? CLEAN[k](data[k]) : null;
    return v === null ? [] : [[k, v] as const];
  });
  const words = Object.keys(JSON.parse(values.find(([k]) => k === "a2prep:vocab")?.[1] ?? "{}")).length;
  return {
    words,
    restore: () => {
      for (const k of KEYS) localStorage.removeItem(k);
      for (const [k, v] of values) localStorage.setItem(k, v);
      localStorage.removeItem("a2prep:guest"); // someone who learned before
      localStorage.removeItem("a2prep:sync"); // with an account: compare everything again
      location.reload();
    },
  };
}

export const markBackup = () => localStorage.setItem(LAST, new Date().toISOString().slice(0, 10));
export const lastBackup = () => localStorage.getItem(LAST);

export function clearLearning() {
  for (const k of Object.keys(localStorage)) if (k.startsWith("a2prep:")) localStorage.removeItem(k);
}
export async function deleteEverything() {
  clearLearning();
  if ("caches" in window) for (const k of await caches.keys()) if (k.startsWith("a2prep-")) await caches.delete(k);
  location.reload();
}
