"use client";

import { useSyncExternalStore } from "react";

const KEY = "a2prep:lesen-best";
const EVENT = "a2prep:scores";

function read(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveBest(id: string, score: number) {
  const all = read();
  if (all[id] === undefined || score > all[id]) {
    all[id] = score;
    localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event(EVENT));
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function useBest(id: string): number | null {
  return useSyncExternalStore(
    subscribe,
    () => read()[id] ?? null,
    () => null,
  );
}
