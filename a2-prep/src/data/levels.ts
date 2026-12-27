// The levels of the platform. A new level (B1) is one more entry here, with its stages, reading and listening.
//
// Every stage has one number for the whole platform: A2 is 1 to 20 and A1 is 101 to 112. A2 came first, so the
// progress, drafts, posts and homework saved before there were levels keep their meaning. Never change a base.
import { A1_STAGES } from "./a1";
import { STAGES, type Stage } from "./course";
import { HOEREN, type HoerenTeil } from "./hoeren";
import { HOEREN_A1 } from "./hoeren.a1";
import { TEILE, type Teil } from "./lesen";
import { TEILE_A1 } from "./lesen.a1";

export type LevelId = "a1" | "a2";
export type LevelInfo = { id: LevelId; name: string; base: number; exam: string; who: string; learn: string; stages: Stage[]; lesen: Teil[]; hoeren: HoerenTeil[] };
export const LEVELS: LevelInfo[] = [
  { id: "a1", name: "A1", base: 100, exam: "Start Deutsch 1", who: "I am new to German", learn: "Say hello, count, shop, ask the way and talk about yourself", stages: A1_STAGES, lesen: TEILE_A1, hoeren: HOEREN_A1 },
  { id: "a2", name: "A2", base: 0, exam: "Goethe-Zertifikat A2", who: "I know the basics", learn: "Talk about your past, plans and opinions, and write short letters", stages: STAGES, lesen: TEILE, hoeren: HOEREN },
];
export const isLevel = (x: unknown): x is LevelId => LEVELS.some((l) => l.id === x);
export const getLevel = (id: LevelId) => LEVELS.find((l) => l.id === id)!;
export const ALL_STAGES = LEVELS.flatMap((level) => level.stages.map((stage, i) => ({ n: level.base + i + 1, stage, level })));

const has = (l: LevelInfo, n: number) => n > l.base && n <= l.base + l.stages.length;
export const levelOf = (n: number) => LEVELS.find((l) => has(l, n)) ?? getLevel("a2");
export const getStage = (n: number): Stage | undefined => { const l = levelOf(n); return l.stages[n - l.base - 1]; };
export const inLevel = (n: number) => n - levelOf(n).base; // the number students see
export const stageName = (n: number) => `${levelOf(n).name}, stage ${inLevel(n)}`;
