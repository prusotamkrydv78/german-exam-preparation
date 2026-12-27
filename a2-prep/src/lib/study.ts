"use client";

import { ALL_WORDS } from "@/data/allWords";
import { isKnown, isStarted, readLog, readProgress } from "./vocabProgress";
import { SITE } from "./site";
import { lang } from "./settings";

const LANG = { both: "Nepali and English", ne: "Nepali", en: "English" };

/** A short summary for a test group. No name, no id: the learner decides whether to send it. */
export function weekSummary(): string {
  const week = Date.now() / 1000 - 7 * 86400;
  const log = readLog().filter((l) => l.at > week);
  const p = readProgress();
  const recall = log.filter((l) => ["card", "type", "gap"].includes(l.task));
  const right = recall.filter((l) => l.ok).length;
  const days = new Set(log.map((l) => new Date(l.at * 1000).toDateString())).size;
  return [
    `${SITE}, my last 7 days`,
    `Days I practised: ${days} of 7`,
    `Answers: ${log.length}`,
    `Remembered: ${recall.length ? `${Math.round((right / recall.length) * 100)}%` : "no answers yet"}`,
    `Words met: ${ALL_WORDS.filter((w) => isStarted(p, w.id)).length}, known: ${ALL_WORDS.filter((w) => isKnown(p, w.id)).length}`,
    `Meanings shown in: ${LANG[lang.get()]}`,
  ].join("\n");
}
