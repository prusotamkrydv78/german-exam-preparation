import { TOPIC_WORDS } from "@/data/allWords";
import { isNoun, label, type Word } from "@/data/vocab";
import { clash } from "./mix";

// Only endings that are safe for A2 words.
const ENDINGS: [string, string][] = [
  ["ung", "die"], ["heit", "die"], ["keit", "die"], ["schaft", "die"], ["tion", "die"], ["tät", "die"],
  ["chen", "das"], ["ling", "der"],
];
let nouns: Map<string, Word> | null = null;

/** Why a noun has its article, if there is a simple reason: a sure ending, or the last part of a long word. */
export function articleReason(w: Word): string | null {
  if (!isNoun(w)) return null;
  nouns ??= new Map(TOPIC_WORDS.filter(isNoun).map((x) => [x.word.toLowerCase(), x]));
  const word = w.word.toLowerCase();
  for (let i = 3; i <= word.length - 4; i++) {
    const last = nouns.get(word.slice(i));
    const first = word.slice(0, i);
    if (last && last.art === w.art && (nouns.has(first) || nouns.has(first.replace(/(s|n|en)$/, ""))))
      return `The last part decides: ${label(last)}`;
  }
  const end = ENDINGS.find(([e, art]) => word.endsWith(e) && word.length > e.length + 2 && w.art === art);
  return end ? `Words with -${end[0]} are ${end[1]}` : null;
}

/** A word that is easy to mix up with this one, to show side by side. */
export const lookAlike = (w: Word, pool: Word[]) => pool.find((x) => x.id !== w.id && x.word !== w.word && clash(w, x)) ?? null;
