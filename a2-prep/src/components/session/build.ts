import { isNoun, kind, sameMeaning, short, type Word } from "@/data/vocab";
import { isCore } from "@/data/core";
import { otherForm } from "@/lib/answer";
import { isKnown, pickWeakest, type Progress } from "@/lib/vocabProgress";
import { mixFrom, spreadGroups } from "@/lib/mix";
import { shuffle } from "@/lib/speak";
import { LESSONS, type Task } from "@/data/lessons";
import { findTask, oldSlips, taskId } from "@/lib/slips";

export type Mode = "learn" | "cards" | "match" | "write" | "articles" | "review" | "test" | "check" | "forms" | "gap" | "listen" | "stubborn";
export type Step =
  | { k: "intro"; w: Word }
  | { k: "card"; w: Word; check?: boolean }
  | { k: "choice"; w: Word; toEn: boolean; options: Word[] }
  | { k: "match"; words: Word[]; scored: boolean }
  | { k: "type"; w: Word }
  | { k: "article"; w: Word }
  | { k: "gap"; w: Word } // the word's sentence with a gap
  | { k: "form"; w: Word } // plural or Perfekt
  | { k: "hear"; w: Word }
  | { k: "help"; w: Word }
  // the parts of a real lesson (lessons.ts)
  | { k: "scene" | "read" | "rule" | "say"; stage: number; i: number }
  | { k: "task"; id: string; task: Task; stage: number; lesson: number; old: boolean };

export function choice(w: Word, pool: Word[], toEn: boolean): Step {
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
/** Up to 15 words fit in one lesson, because a last lesson of 1 to 3 words isn't worth starting. */
export const lessonSize = (n: number) => (n <= LEARN_SIZE + 3 ? n : LEARN_SIZE);

/** The next new words from several units, mixed so similar ones don't arrive together. */
export function mixedBatch(units: Word[][], p: Progress, n: number): Word[] {
  return mixFrom(units.map((u) => u.filter((w) => !p[w.id])), n);
}

export function build(mode: Mode, words: Word[], pool: Word[], p: Progress): Step[] {
  switch (mode) {
    case "learn": {
      // New words first, then the weakest. Four at a time: meet them, match them, choose them.
      // At the end, after a pause, recall all of them from memory: only that round counts.
      const fresh = words.filter((w) => !p[w.id]);
      const batch = [...fresh, ...pickWeakest(words.filter((w) => p[w.id]), p, words.length)].slice(0, lessonSize(words.length));
      const lesson = spreadGroups(batch).flatMap((g): Step[] => [
        ...g.filter((w) => !p[w.id]).map((w): Step => ({ k: "intro", w })),
        ...(g.length > 2 ? [{ k: "match", words: g, scored: false } as Step] : []),
        ...shuffle(g).map((w, i) => choice(w, pool, i % 2 === 0)),
      ]);
      return [...lesson, ...shuffle(batch).map((w): Step => ({ k: "card", w }))];
    }
    case "cards":
      return shuffle(pickWeakest(words, p, 20)).map((w) => ({ k: "card", w }));
    case "match":
      return groups(shuffle(pickWeakest(words, p, 20)), 5, 3).map((g) => ({ k: "match", words: g, scored: true }));
    case "write":
      return shuffle(pickWeakest(words, p, 15)).map((w) => ({ k: "type", w }));
    case "articles":
      return shuffle(pickWeakest(words.filter(isNoun), p, 20)).map((w) => ({ k: "article", w }));
    case "test":
      return shuffle(words).map((w) => ({ k: "type", w }));
    case "review": {
      // Always from memory. Slot 1 and 2: the meaning. Slot 3: write the word. Slot 4 and up: fill its sentence.
      // Words outside the core only need to be understood, so they stay on meaning cards.
      const main = words.map((w): Step => {
        const box = p[w.id]?.box ?? 0;
        if (box < 3 || !mustUse(w)) return { k: "card", w };
        return box >= 4 && isCore(w.id) ? { k: "gap", w } : { k: "type", w };
      });
      // Plural and Perfekt only once the meaning holds, a few at a time.
      const extra = shuffle(words.filter((w) => isKnown(p, w.id) && mustUse(w) && otherForm(w))).slice(0, 4);
      return [...main, ...extra.map((w): Step => ({ k: "form", w }))];
    }
    case "check":
      return words.map((w) => ({ k: "card", w, check: true }));
    case "forms":
      return shuffle(pickWeakest(words.filter(otherForm), p, 15)).map((w) => ({ k: "form", w }));
    case "gap":
      return shuffle(pickWeakest(words.filter((w) => isCore(w.id)), p, 15)).map((w) => ({ k: "gap", w }));
    case "listen":
      return shuffle(pickWeakest(words, p, 20)).map((w) => ({ k: "hear", w }));
    case "stubborn":
      return [...words.map((w): Step => ({ k: "help", w })), ...shuffle(words).map((w): Step => ({ k: "card", w }))];
  }
}

/** A real lesson: old mistakes, the dialogue, its words, one grammar point, exercises, the words from memory, speaking. */
export function buildLesson(stage: number, i: number, words: Word[], pool: Word[], p: Progress): Step[] {
  const here = { stage, i };
  const task = (id: string, old: boolean): Step[] => { const f = findTask(id); return f ? [{ k: "task", id, old, ...f }] : []; };
  const learn = spreadGroups(words).flatMap((g): Step[] => [
    ...g.filter((w) => !p[w.id]).map((w): Step => ({ k: "intro", w })),
    ...(g.length > 2 ? [{ k: "match", words: g, scored: false } as Step] : g.map((w) => choice(w, pool, true))),
  ]);
  return [
    ...oldSlips(stage, i).flatMap((id) => task(id, true)),
    { k: "scene", ...here }, ...learn, { k: "read", ...here }, { k: "rule", ...here },
    ...LESSONS[stage][i].tasks.flatMap((_, n) => task(taskId(stage, i, n), false)),
    ...shuffle(words).map((w): Step => ({ k: "card", w })),
    { k: "say", ...here },
  ];
}

/** Words the learner should be able to say and write: the core words and the class words. */
const mustUse = (w: Word) => isCore(w.id) || w.id.startsWith("class-");
