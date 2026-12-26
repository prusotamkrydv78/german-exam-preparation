"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, errorText } from "./api";

/** Loads something from the backend and loads it again on request. */
export function useApi<T>(path: string | null) {
  const [got, setGot] = useState<{ path: string; data?: T; error?: string } | null>(null);
  const reload = useCallback(async () => {
    if (!path) return;
    try { const data = await api<T>(path); setGot({ path, data }); } catch (e) { setGot((g) => ({ path, data: g?.path === path ? g.data : undefined, error: errorText(e) })); }
  }, [path]);
  useEffect(() => { void reload(); }, [reload]);
  const now = got?.path === path ? got : null;
  return { data: now?.data, error: now?.error, reload };
}

/** A value from the address (?id=…). Pages that use it need <Suspense>, because they are built without an address. */
export const useQuery = (key: string) => useSearchParams().get(key);

export function ago(ms: number) {
  const min = Math.floor((Date.now() - ms) / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  if (min < 1440) return `${Math.floor(min / 60)} h ago`;
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
/** Only addresses inside this site. */
export const safeNext = (s: string | null) => (s && /^\/(?![/\\])/.test(s) ? s : "/");
