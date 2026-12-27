import { HOEREN, trackKey, type HoerenQuestion } from "@/data/hoeren";
import { TEILE, type PracticeSet, type Question } from "@/data/lesen";
import { STAGES } from "@/data/course";
import { LENGTH, countWords } from "./writing";

// The practice exam: the written part of Goethe A2 in one go. It uses texts of the practice area.
export const EXAM_ID = "exam/1"; // key of the best score, points out of 50 for reading and listening
export const MINUTES = { lesen: 30, schreiben: 30 };
export const POINT = 1.25; // the exam gives 25 points for 20 questions
export const PASS = 45; // of 75 in the written part

export const LESEN_PART = TEILE.map((t) => ({ number: t.number, name: t.name, set: t.sets[1] as PracticeSet }));
export const HOEREN_PART = HOEREN.map((t) => ({ slug: t.slug, number: t.number, name: t.name, plays: t.plays, set: t.sets[0] }));
export const WRITE_PART = [13, 12].map((n) => STAGES[n - 1].write);

export const lKey = (teil: number, q: Question) => `L${teil}-${q.id}`;
export const hKey = (q: HoerenQuestion) => `H-${q.id}`;
export const lesenRight = (a: Record<string, string>) => LESEN_PART.reduce((n, p) => n + p.set.questions.filter((q) => a[lKey(p.number, q)] === q.answer).length, 0);
export const hoerenRight = (a: Record<string, string>) => HOEREN_PART.reduce((n, p) => n + p.set.questions.filter((q) => a[hKey(q)] === q.answer).length, 0);

/** The listening part runs by itself: read, listen, answer. track: the recording of the question, or none at the end. */
export type Cue = { teil: number; track?: string; wait?: number; play?: string; text: string };
export const CUES: Cue[] = [
  ...HOEREN_PART.flatMap((p) => p.set.tracks.flatMap((t): Cue[] => {
    const many = p.set.tracks.length > 1, at = { teil: p.number, track: t.id };
    const play = { ...at, play: trackKey(p.slug, p.set.slug, t.id) };
    return [
      { ...at, wait: many ? 10 : p.number === 2 ? 25 : 30, text: many ? "Read the question" : "Read all questions of this part" },
      { ...play, text: p.plays === 2 ? "Listen, first time" : "Listen, you hear it once" },
      ...(p.plays === 2 ? [{ ...at, wait: many ? 4 : 10, text: "It plays again in a moment" }, { ...play, text: "Listen, second time" }] : []),
      { ...at, wait: many ? 6 : 12, text: "Choose your answer" },
    ];
  })),
  { teil: 0, wait: 60, text: "Look at your answers again" },
];

// The four marks for writing, as in the exam: the task and the language of each text.
export const BANDS = [5, 3.5, 2, 0.5, 0];
export type Marks = Record<string, number>; // "0-task", "0-language", "1-task", "1-language"
export const tooShort = (i: number, text: string) => countWords(text) < LENGTH[WRITE_PART[i].kind][0] / 2;
/** Points for writing out of 25, or null while a mark is missing. A text under half the length gets nothing. */
export function writingPoints(texts: string[], marks: Marks): number | null {
  let sum = 0;
  for (const i of [0, 1]) {
    if (tooShort(i, texts[i] ?? "")) continue;
    const a = marks[`${i}-task`], b = marks[`${i}-language`];
    if (a === undefined || b === undefined) return null;
    sum += a === 0 ? 0 : a + b;
  }
  return sum * POINT;
}
