"use client";

import { useEffect } from "react";

/** Starts the service worker in the built site. In development it would only show old files. */
export default function Offline() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
