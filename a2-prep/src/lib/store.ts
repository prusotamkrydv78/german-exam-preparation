"use client";

import { useSyncExternalStore } from "react";

/** A value kept in localStorage that every open page sees change at once. */
export function createStore<T>(key: string, fallback: T, parse: (raw: string) => T) {
  let cache: { raw: string | null; value: T } = { raw: null, value: fallback };
  const get = (): T => {
    const raw = localStorage.getItem(key);
    if (raw !== cache.raw) {
      let value = fallback;
      try {
        if (raw) value = parse(raw);
      } catch {
        // broken data: use the default
      }
      cache = { raw, value };
    }
    return cache.value;
  };
  const set = (value: T) => {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    window.dispatchEvent(new Event(key));
  };
  const subscribe = (cb: () => void) => {
    window.addEventListener("storage", cb);
    window.addEventListener(key, cb);
    return () => {
      window.removeEventListener("storage", cb);
      window.removeEventListener(key, cb);
    };
  };
  const use = () => useSyncExternalStore(subscribe, get, () => fallback);
  return { get, set, use };
}
