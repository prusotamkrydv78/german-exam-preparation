import { isNoun, kind, sameMeaning, short, type Word } from "@/data/vocab";
import { pickWeakest, type Progress } from "@/lib/vocabProgress";
import { shuffle } from "@/lib/speak";

export type Mode = "learn" | "cards" | "match" | "write" | "articles" | "review" | "test";
export type Step =
  | { k: "intro"; w: Word }
  | { k: "card"; w: Word }
  | { k: "choice"; w: Word; toEn: boolean; options: Word[] }
  | { k: "match"; words: Word[]; graded: boolean }
  | { k: "type"; w: Word }
  | { k: "article"; w: Word };

function choice(w: Word, pool: Word[], toEn: boolean): Step {
  const seen = new Set([short(w.en).toLowerCase()]);
  const others = shuffle(pool).filter((x) => {
    const e = short(x.en).toLowerCase();
    if (x.word === w.word || seen.has(e) || sameMeaning(x, w)) return false;
    seen.add(e);
    return true;
  });
  // wrong options of the same kind (noun, verb …) make the learner really think
  others.sort((a, b) => Number(kind(b) === kind(w)) - Number(kind(a) === kind(w)));
  return { k: "choice", w, toEn, options: shuffle([w, ...others.slice(0, 3)]) };
}

function groups<T>(items: T[], size: number, min: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  if (out.length > 1 && out[out.length - 1].length < min) {
    const last = out.pop()!;
    out[out.length - 1].push(...last);
  }
  return out;
}

export const LEARN_SIZE = 12;

export function build(mode: Mode, words: Word[], pool: Word[], p: Progress): Step[] {
  switch (mode) {
    case "learn": {
      // new words first, then the weakest; four at a time: meet them, match them, choose them
      const fresh = words.filter((w) => !p[w.id]);
      const batch = [...fresh, ...pickWeakest(words.filter((w) => p[w.id]), p, LEARN_SIZE)].slice(0, LEARN_SIZE);
      return groups(batch, 4, 3).flatMap((g): Step[] => [
        ...g.filter((w) => !p[w.id]).map((w): Step => ({ k: "intro", w })),
        ...(g.length > 2 ? [{ k: "match", words: g, graded: false } as Step] : []),
        ...shuffle(g).map((w, i) => choice(w, pool, i % 2 === 0)),
      ]);
    }
    case "cards":
      return shuffle(pickWeakest(words, p, 20)).map((w) => ({ k: "card", w }));
    case "match":
      return groups(shuffle(pickWeakest(words, p, 20)), 5, 3).map((g) => ({ k: "match", words: g, graded: true }));
    case "write":
      return shuffle(pickWeakest(words, p, 15)).map((w) => ({ k: "type", w }));
    case "articles":
      return shuffle(pickWeakest(words.filter(isNoun), p, 20)).map((w) => ({ k: "article", w }));
    case "test":
      return shuffle(words).map((w) => ({ k: "type", w }));
    case "review":
      // the better a word is known, the harder the question
      return words.map((w) => {
        const box = p[w.id]?.box ?? 0;
        return box >= 3 ? { k: "type", w } : choice(w, pool, box <= 1);
      });
  }
}
