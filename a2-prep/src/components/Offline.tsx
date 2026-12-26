"use client";

import { useEffect } from "react";
import { api } from "@/lib/api";
import { readMe, setMe, type Me } from "@/lib/me";
import { reports, sendReport } from "@/lib/reports";
import { syncNow } from "@/lib/sync";

/** Starts the service worker in the built site. In development it would only show old files. */
export default function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

/** Keeps the account up to date: when the site opens, comes back, goes away, and every minute in between. */
export function Sync() {
  useEffect(() => {
    let last = 0;
    const go = async (force = false) => {
      if (!navigator.onLine || (!force && Date.now() - last < 15_000)) return;
      last = Date.now();
      for (const r of reports.get()) if (await sendReport(r)) reports.set(reports.get().filter((x) => x !== r && x.at + x.id + x.what !== r.at + r.id + r.what)); else break;
      if (readMe()) await syncNow().catch(() => {});
    };
    const quiet = () => void go();
    const seen = () => void go(document.visibilityState === "hidden");
    if (readMe()) api<{ me: Me | null }>("me").then((r) => { if (r.me && readMe()) setMe(r.me); }).catch(() => {});
    void go(true);
    const timer = setInterval(() => { if (document.visibilityState === "visible") quiet(); }, 60_000);
    window.addEventListener("online", quiet);
    document.addEventListener("visibilitychange", seen);
    return () => { clearInterval(timer); window.removeEventListener("online", quiet); document.removeEventListener("visibilitychange", seen); };
  }, []);
  return null;
}
