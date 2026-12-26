import type { Word } from "../data/vocab";

const isNoun = (w: Word) => ["der", "die", "das"].includes(w.art);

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
