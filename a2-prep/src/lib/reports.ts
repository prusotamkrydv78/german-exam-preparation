"use client";

import { ApiError, api } from "./api";
import { createStore } from "./store";

export type Report = { id: string; word: string; what: string; note: string; at: string };
export const reports = createStore<Report[]>("a2prep:reports", [], (raw) => JSON.parse(raw));
/** False when it could not be sent. Then it stays here and goes out with the next sync. */
export async function sendReport(r: Report) {
  try {
    await api("reports", { kind: "word", target: r.id, reason: r.what, note: r.note });
    return true;
  } catch (e) {
    return e instanceof ApiError && e.status === 400; // broken: do not try forever
  }
}

/** Send text with the phone's share menu, an email, or the clipboard. Nothing leaves the device without a tap. */
export async function sendText(title: string, text: string): Promise<"shared" | "copied" | "failed"> {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "failed";
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
