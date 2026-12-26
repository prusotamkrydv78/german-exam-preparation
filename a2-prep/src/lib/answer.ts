import { label, sameMeaning, type Word } from "@/data/vocab";

export type Verdict = {
  state: "right" | "almost" | "wrong";
  counts: boolean; // counts as correct for score and review
  note?: string;
};

const clean = (s: string) =>
  s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[.,!?…"„“]/g, "").replace(/\s+/g, " ").trim().replace(/^sich /, "");
const wide = (s: string) => s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const bare = (s: string) => s.replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

export function checkGerman(input: string, w: Word, pool: Word[] = []): Verdict {
  const given = clean(input);
  if (given && given !== clean(label(w)) && pool.some((x) => clean(label(x)) === given && sameMeaning(x, w)))
    return { state: "right", counts: true, note: "Also correct. This card says:" };
  const want = clean(label(w));
  const noun = !!w.art;
  if (given === want) {
    const typedNoun = input.trim().split(/\s+/).pop() ?? "";
    if (noun && typedNoun[0] === typedNoun[0]?.toLowerCase())
      return { state: "right", counts: true, note: "Nouns start with a capital letter" };
    return { state: "right", counts: true };
  }
  if (wide(given) === wide(want) || bare(given) === bare(want))
    return { state: "almost", counts: true, note: "Watch the ä, ö, ü or ß" };

  if (noun) {
    const word = clean(w.word);
    const m = given.match(/^(der|die|das) (.+)$/);
    const givenWord = m ? m[2] : given;
    if (bare(givenWord) === bare(word) || wide(givenWord) === wide(word))
      return { state: "almost", counts: false, note: m ? "Right word, wrong article" : "Add the article: der, die or das" };
    if (m && m[1] === want.slice(0, 3) && word.length >= 5 && distance(givenWord, word) === 1)
      return { state: "almost", counts: true, note: "One letter is different" };
  } else if (want.length >= 5 && distance(given, want) === 1) {
    return { state: "almost", counts: true, note: "One letter is different" };
  }
  return { state: "wrong", counts: false };
}
