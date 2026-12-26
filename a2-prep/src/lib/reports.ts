"use client";

import { createStore } from "./store";

export type Report = { id: string; word: string; what: string; note: string; at: string };
export const reports = createStore<Report[]>("a2prep:reports", [], (raw) => JSON.parse(raw));
export const REPORT_EMAIL = process.env.NEXT_PUBLIC_REPORT_EMAIL ?? "";

export const reportText = (list: Report[]) =>
  list.map((r) => `${r.word} (${r.id}): ${r.what}${r.note ? `. ${r.note}` : ""}`).join("\n");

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
