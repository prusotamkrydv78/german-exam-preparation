// Vocabulary types and helpers. The word data lives in vocab.generated.ts,
// built from vocab-src/*.txt by `node scripts/build-vocab.mjs`.

export type Word = { id: string; art: string; word: string; extra: string; en: string };
export type Topic = { id: string; title: string; icon: string; group: string; words: Word[] };
export type Group = { id: string; title: string };

export { TOPICS, GROUPS } from "./vocab.generated";
import { TOPICS } from "./vocab.generated";

export const getTopic = (id: string) => TOPICS.find((t) => t.id === id);

export function label(w: Word) {
  if (w.art === "pl") return `die ${w.word}`;
  return w.art ? `${w.art} ${w.word}` : w.word;
}

export const isNoun = (w: Word) => ["der", "die", "das"].includes(w.art);
