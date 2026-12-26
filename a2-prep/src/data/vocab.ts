// Vocabulary types and helpers. The word data lives in vocab.generated.ts,
// built from vocab-src/*.txt by `node scripts/build-vocab.mjs`.

export type Word = { id: string; art: string; word: string; extra: string; en: string };
export type Topic = { id: string; title: string; icon: string; group: string; words: Word[] };
export type Group = { id: string; title: string };

export { GROUPS } from "./vocab.generated";
export { plural } from "../lib/forms";
import { TOPICS as RAW } from "./vocab.generated";
import { core, isCore } from "./core";
import { PUBLIC } from "../lib/edition";

// Core words come first in every topic. The public edition has only core words.
export const TOPICS: Topic[] = RAW.map((t) => ({
  ...t,
  words: [...t.words.filter((w) => isCore(w.id)), ...(PUBLIC ? [] : t.words.filter((w) => !isCore(w.id)))],
})).filter((t) => t.words.length);

export const getTopic = (id: string) => TOPICS.find((t) => t.id === id);

export function label(w: Word) {
  if (w.art === "pl") return `die ${w.word}`;
  return w.art ? `${w.art} ${w.word}` : w.word;
}

// "to pass (an exam); bestehen aus = to consist of" → "to pass"
export const short = (en: string) => en.split(/[;(]/)[0].trim() || en;

// Do two words share a meaning? "room" and "room, space" do, so neither may count
// as a wrong answer for the other.
const meanings = (w: Word) => short(w.en).toLowerCase().split(/[,/]/).map((s) => s.trim()).filter(Boolean);
export const sameMeaning = (a: Word, b: Word) => {
  const m = meanings(b);
  const ne = core(a.id)?.ne;
  return meanings(a).some((x) => m.includes(x)) || (!!ne && ne === core(b.id)?.ne);
};

export const isNoun = (w: Word) => ["der", "die", "das"].includes(w.art);

export const kind = (w: Word): "noun" | "verb" | "other" =>
  isNoun(w) || w.art === "pl" ? "noun" : /^(hat|ist) /.test(w.extra) ? "verb" : "other";

// Split a topic into lessons of ~12 words (a short last chunk joins the previous one).
export function lessons(words: Word[], size = 12): Word[][] {
  const out: Word[][] = [];
  for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size));
  if (out.length > 1 && out[out.length - 1].length < 6) {
    const last = out.pop()!;
    out[out.length - 1].push(...last);
  }
  return out;
}
