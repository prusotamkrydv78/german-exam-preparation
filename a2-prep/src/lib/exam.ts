import { HOEREN, trackKey, type HoerenQuestion, type HoerenTeil } from "@/data/hoeren";
import { HOEREN_A1 } from "@/data/hoeren.a1";
import { TEILE, type PracticeSet, type Question, type Teil } from "@/data/lesen";
import { FORM_2, LETTER } from "@/data/a1.set2";
import { TEILE_A1, formRight, type FormTask } from "@/data/lesen.a1";
import type { LevelId } from "@/data/levels";
import { STAGES, type Stage } from "@/data/course";
import { countWords, lengthOf } from "./writing";

// The practice exams: the written part of the exam in one go. They use texts of the practice area.
export type Part = "lesen" | "hoeren" | "schreiben" | "result";
/** The listening part runs by itself: read, listen, answer. track: the recording of the question, or none at the end. */
export type Cue = { teil: number; track?: string; wait?: number; play?: string; text: string };
/** One thing to mark in a text. bands: the points for A, B, C … texts: what each of them means. */
export type Mark = { id: string; label: string; bands: number[]; texts: string[] };
export type Marks = Record<string, number>; // "<text>-<mark>", for example "0-task"
type ListenPart = Pick<HoerenTeil, "slug" | "number" | "name" | "plays"> & { set: HoerenTeil["sets"][number] };
export type Exam = {
  level: LevelId;
  id: string; // key of the best score, points out of 50 for reading and listening
  href: string;
  order: [Part, Part, Part];
  minutes: { lesen: number; schreiben: number };
  listening: number; // about how many minutes the recordings take
  point: number; // the exam gives 25 points for every part
  lesen: { number: number; name: string; set: PracticeSet }[];
  hoeren: ListenPart[];
  form?: FormTask;
  letters: Stage["write"][];
  marks: (letter: number) => Mark[];
  cues: Cue[];
};

const reading = (teile: Teil[]) => teile.map((t) => ({ number: t.number, name: t.name, set: t.sets[1] as PracticeSet }));
const listening = (teile: HoerenTeil[], set: number): ListenPart[] => teile.map((t) => ({ slug: t.slug, number: t.number, name: t.name, plays: t.plays, set: t.sets[set] }));
const cuesOf = (parts: ListenPart[]): Cue[] => [
  ...parts.flatMap((p) => p.set.tracks.flatMap((t): Cue[] => {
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

// A2: two texts with four marks. A1: a form, and one text with a mark for each of its three points.
const TASK = ["All three points done well, the right du or Sie", "Two points done well", "One point done well, or all only partly", "Very little of the task", "Another topic, or nothing"];
const LANGUAGE = ["Easy to understand, a few mistakes", "Some mistakes, still easy to understand", "Many mistakes, some parts are hard to understand", "Hard to understand", "Can't be understood"];
const A2_BANDS = [5, 3.5, 2, 0.5, 0];
const A2_MARKS: Mark[] = [{ id: "task", label: "The task", bands: A2_BANDS, texts: TASK }, { id: "language", label: "The language", bands: A2_BANDS, texts: LANGUAGE }];
const A1_MARKS: Mark[] = [
  ...LETTER.points.map((x, i): Mark => ({ id: `point${i}`, label: x, bands: [3, 1.5, 0], texts: ["Done, and easy to understand", "Only partly done, or hard to understand", "Missing, or can't be understood"] })),
  { id: "form", label: "Greeting, goodbye and the right du or Sie", bands: [1, 0.5, 0], texts: ["All right for this kind of text", "Something is missing or does not fit", "Not like a letter at all"] },
];

const A2_LISTEN = listening(HOEREN, 0), A1_LISTEN = listening(HOEREN_A1, 1);
export const EXAMS: Record<LevelId, Exam> = {
  a1: {
    level: "a1", id: "exam/a1", href: "/exam/a1", order: ["hoeren", "lesen", "schreiben"], minutes: { lesen: 25, schreiben: 20 }, listening: 10, point: 5 / 3,
    lesen: reading(TEILE_A1), hoeren: A1_LISTEN, form: FORM_2, letters: [LETTER], marks: () => A1_MARKS, cues: cuesOf(A1_LISTEN),
  },
  a2: {
    level: "a2", id: "exam/1", href: "/exam/1", order: ["lesen", "hoeren", "schreiben"], minutes: { lesen: 30, schreiben: 30 }, listening: 13, point: 1.25,
    lesen: reading(TEILE), hoeren: A2_LISTEN, letters: [13, 12].map((n) => STAGES[n - 1].write), marks: () => A2_MARKS, cues: cuesOf(A2_LISTEN),
  },
};
export const nextPart = (x: Exam, part: Part): Part => x.order[x.order.indexOf(part) + 1] ?? "result";

export const lKey = (teil: number, q: Question) => `L${teil}-${q.id}`;
export const hKey = (q: HoerenQuestion) => `H-${q.id}`;
export const fKey = (label: string) => `F-${label}`;
type Answers = Record<string, string>;
export const lesenRight = (x: Exam, a: Answers) => x.lesen.reduce((n, p) => n + p.set.questions.filter((q) => a[lKey(p.number, q)] === q.answer).length, 0);
export const hoerenRight = (x: Exam, a: Answers) => x.hoeren.reduce((n, p) => n + p.set.questions.filter((q) => a[hKey(q)] === q.answer).length, 0);
export const formScore = (x: Exam, a: Answers) => (x.form?.fields ?? []).filter((f) => f.ok && formRight(f.ok, a[fKey(f.label)] ?? "")).length;
export const questionsOf = (parts: { set: { questions: unknown[] } }[]) => parts.reduce((n, p) => n + p.set.questions.length, 0);

/** A2: a text under half the length gets nothing. A1 has no such rule, only an empty text gets nothing. */
export const tooShort = (x: Exam, i: number, text: string) => countWords(text) < (x.level === "a2" ? lengthOf(x.letters[i])[0] / 2 : 1);
/** Points for writing out of 25, or null while a mark is missing. */
export function writingPoints(x: Exam, texts: string[], marks: Marks, answers: Answers = {}): number | null {
  let sum = formScore(x, answers);
  for (let i = 0; i < x.letters.length; i++) {
    if (tooShort(x, i, texts[i] ?? "")) continue;
    const got = x.marks(i).map((m) => marks[`${i}-${m.id}`]);
    if (got.some((n) => n === undefined)) return null;
    // Nothing for the task (A2) or for every point (A1): the language does not count either.
    const task = x.level === "a2" ? got[0] : got[0] + got[1] + got[2];
    sum += task === 0 ? 0 : got.reduce((a, b) => a + b, 0);
  }
  return sum * x.point;
}

/** What the result means. A2: 45 of 75 in the written part. A1: 60 of 100 with speaking, there is no own limit for the written part. */
export function verdict(x: Exam, sure: number, writing: number | null): string {
  const n = (v: number) => (Math.ceil(v * 100 - 1e-6) / 100).toLocaleString("en", { maximumFractionDigits: 2 });
  const need = x.level === "a2" ? 45 : 60, all = sure + (writing ?? 0), miss = need - all, eps = 1e-6;
  if (x.level === "a2") {
    if (writing !== null) return miss <= eps ? `Passed. You need ${need} of 75` : `Not passed yet: ${n(miss)} points are missing for ${need}`;
    return miss <= eps ? "You have enough points already. Mark your writing for the full result" : miss > 25 + eps ? `You need ${need} of 75. That is no longer possible this time, even with full points in writing` : `You need ${need} of 75, so ${n(miss)} of 25 points from writing`;
  }
  if (writing === null) return miss > 50 + eps ? `You need ${need} of 100 with speaking. That is no longer possible this time` : "Mark your writing to see how many points you need in speaking";
  return miss <= eps ? `Enough to pass, even before speaking. You need ${need} of 100` : miss > 25 + eps ? `Not enough yet: you need ${need} of 100, and speaking gives at most 25` : `You need ${need} of 100, so ${n(miss)} of 25 points from speaking`;
}
