// Which words belong to which stage. In A1 they are chosen by hand (a1.ts), in A2 every stage takes the next core words from all four word groups,
// so a lesson is always a mix and similar words don't arrive together.
import { GROUPS, TOPICS, type Word } from "./vocab";
import { isCore } from "./core";
import { A1_ONLY } from "./core.generated";
import { A1_STAGES } from "./a1";
import { STAGES } from "./course";
import { inLevel, levelOf, type LevelId } from "./levels";
import { mixFrom } from "@/lib/mix";

const lists = GROUPS.map((g) => TOPICS.filter((t) => t.group === g.id).flatMap((t) => t.words.filter((w) => isCore(w.id) && !A1_ONLY.has(w.id))));
export const LESSONS = 4;
const cut = <T,>(l: T[], i: number, n: number) => l.slice(Math.round((l.length * i) / n), Math.round((l.length * (i + 1)) / n));

/** For each A2 stage its word lessons, about 10 words each. */
export const STAGE_WORDS: Word[][][] = STAGES.map((_, i) => {
  const mixed = mixFrom(lists.map((l) => cut(l, i, STAGES.length)), 999);
  return Array.from({ length: LESSONS }, (_, k) => cut(mixed, k, LESSONS));
});
export const PATH_WORDS: Word[] = STAGE_WORDS.flat(2);
const byId = new Map(TOPICS.flatMap((t) => t.words.map((w) => [w.id, w])));
export const A1_STAGE_WORDS: Word[][][] = A1_STAGES.map((s) => s.words.map((l) => l.split(" ").map((id) => byId.get(id)!)));
const A1_WORDS = A1_STAGE_WORDS.flat(2);
/** The word lessons of a stage. n: its number on the platform. A word of both levels has one progress. */
export const stageWords = (n: number) => (levelOf(n).id === "a1" ? A1_STAGE_WORDS : STAGE_WORDS)[inLevel(n) - 1];
/** All course words of a level, in the order of the course. */
export const levelWords = (id: LevelId) => (id === "a1" ? A1_WORDS : PATH_WORDS);
export const topicOf = (w: Word) => TOPICS.find((t) => t.words.includes(w))?.title ?? "";
