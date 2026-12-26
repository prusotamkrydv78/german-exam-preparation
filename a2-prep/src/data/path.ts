// Which words belong to which stage. Every stage takes the next core words from all four word groups,
// so a lesson is always a mix and similar words don't arrive together.
import { GROUPS, TOPICS, type Word } from "./vocab";
import { isCore } from "./core";
import { STAGES } from "./course";
import { mixFrom } from "@/lib/mix";

const lists = GROUPS.map((g) => TOPICS.filter((t) => t.group === g.id).flatMap((t) => t.words.filter((w) => isCore(w.id))));
export const LESSONS = 4;
const cut = <T,>(l: T[], i: number, n: number) => l.slice(Math.round((l.length * i) / n), Math.round((l.length * (i + 1)) / n));

/** For each stage its word lessons, about 10 words each. */
export const STAGE_WORDS: Word[][][] = STAGES.map((_, i) => {
  const mixed = mixFrom(lists.map((l) => cut(l, i, STAGES.length)), 999);
  return Array.from({ length: LESSONS }, (_, k) => cut(mixed, k, LESSONS));
});
export const PATH_WORDS: Word[] = STAGE_WORDS.flat(2);
export const topicOf = (w: Word) => TOPICS.find((t) => t.words.includes(w))?.title ?? "";
