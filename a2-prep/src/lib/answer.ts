import { kind, label, plural, sameMeaning, type Word } from "@/data/vocab";

export type Verdict = {
  state: "right" | "almost" | "wrong";
  counts: boolean; // counts as correct for score and review
  note?: string;
  art?: boolean; // was the article right? A wrong article is practised on its own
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
      return { state: "right", counts: true, note: "Nouns start with a capital letter", art: true };
    return noun ? { state: "right", counts: true, art: true } : { state: "right", counts: true };
  }
  if (wide(given) === wide(want) || bare(given) === bare(want))
    return { state: "almost", counts: true, note: "Watch the ä, ö, ü or ß" };

  if (noun) {
    const word = clean(w.word);
    const m = given.match(/^(der|die|das) (.+)$/);
    const givenWord = m ? m[2] : given;
    if (bare(givenWord) === bare(word) || wide(givenWord) === wide(word))
      return { state: "almost", counts: true, art: false, note: m ? "Right word, wrong article" : "Add the article: der, die or das" };
    if (m && m[1] === want.slice(0, 3) && word.length >= 5 && distance(givenWord, word) === 1)
      return { state: "almost", counts: true, note: "One letter is different" };
  } else if (want.length >= 5 && distance(given, want) === 1) {
    return { state: "almost", counts: true, note: "One letter is different" };
  }
  return { state: "wrong", counts: false };
}

/** A whole sentence. No forgiving of single letters here: heiße and heißt differ in one, and that is the grammar. */
export function checkText(input: string, answers: string[]): Verdict {
  const given = clean(input);
  if (answers.some((a) => clean(a) === given)) return { state: "right", counts: true };
  if (answers.some((a) => wide(clean(a)) === wide(given))) return { state: "right", counts: true };
  if (answers.some((a) => bare(clean(a)) === bare(given))) return { state: "almost", counts: true, note: "Watch the ä, ö, ü or ß" };
  return { state: "wrong", counts: false };
}

/** The missing word in a sentence. The dictionary form is close enough to count. */
export function checkGap(input: string, want: string, w: Word): Verdict {
  const given = clean(input).replace(/^(der|die|das|den|dem|ein|eine|einen) (?=\S)/, "");
  const goal = clean(want);
  if (given === goal || clean(input) === goal) return { state: "right", counts: true };
  if (given && (wide(given) === wide(goal) || bare(given) === bare(goal))) return { state: "almost", counts: true, note: "Watch the ä, ö, ü or ß" };
  if (given === clean(w.word)) return { state: "almost", counts: true, note: `Right word. In this sentence: ${want}` };
  if (goal.length >= 5 && distance(given, goal) === 1) return { state: "almost", counts: true, note: "One letter is different" };
  return { state: "wrong", counts: false };
}

/** The form a learner should know besides the word itself: "die Häuser" or "hat gewohnt". */
export function otherForm(w: Word): string | null {
  const pl = plural(w);
  if (pl) return pl;
  return kind(w) === "verb" ? w.extra.split(/[/,(]/)[0].trim() : null;
}
export function checkForm(input: string, w: Word): Verdict {
  const want = clean(otherForm(w) ?? "").replace(/^(hat|ist) sich /, "$1 ");
  const given = clean(input).replace(/^(hat|ist) sich /, "$1 ");
  if (given === want) return { state: "right", counts: true };
  const [first, ...rest] = want.split(" ");
  const last = rest.join(" ");
  if (given === last) return first === "die" ? { state: "right", counts: true } : { state: "almost", counts: true, note: `With ${first}` };
  if (given && (wide(given) === wide(want) || bare(given) === bare(want)) && given !== clean(label(w))) return { state: "almost", counts: true, note: "Watch the ä, ö, ü or ß" };
  if (/^(hat|ist) /.test(given) && given.slice(4) === last) return { state: "almost", counts: false, note: `Right form, but with ${first}` };
  return { state: "wrong", counts: false };
}
