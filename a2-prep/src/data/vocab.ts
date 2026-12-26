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

// "to pass (an exam); bestehen aus = to consist of" → "to pass"
export const short = (en: string) => en.split(/[;(]/)[0].trim() || en;

// Do two words share a meaning? "room" and "room, space" do, so neither may count
// as a wrong answer for the other.
const meanings = (w: Word) => short(w.en).toLowerCase().split(/[,/]/).map((s) => s.trim()).filter(Boolean);
export const sameMeaning = (a: Word, b: Word) => {
  const m = meanings(b);
  return meanings(a).some((x) => m.includes(x));
};

export const isNoun = (w: Word) => ["der", "die", "das"].includes(w.art);

// Turn short plural notation into the full plural: "-¨e" + "Bahnhof" → "die Bahnhöfe".
const UMLAUT: Record<string, string> = { a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" };
function umlaut(word: string) {
  // the last a/o/u (au → äu) in the word gets the umlaut
  const m = word.match(/^(.*?)(au|a|o|u)([^aou]*)$/i);
  if (!m) return word;
  const [, pre, v, post] = m;
  const changed = v.toLowerCase() === "au" ? (v[0] === "A" ? "Äu" : "äu") : UMLAUT[v];
  return pre + changed + post;
}

export function plural(w: Word): string | null {
  if (!isNoun(w) || !w.extra) return null;
  const e = w.extra.trim();
  if (e === "-") return `die ${w.word}`;
  if (e === "-¨") return `die ${umlaut(w.word)}`;
  if (e.startsWith("-¨")) return `die ${umlaut(w.word)}${e.slice(2)}`;
  if (e.startsWith("-")) return `die ${w.word}${e.slice(1)}`;
  return `die ${e.replace(/^die\s+/, "")}`; // full irregular form, e.g. "Museen"
}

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
