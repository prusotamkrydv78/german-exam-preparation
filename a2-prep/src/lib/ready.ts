import { hoerenId } from "@/data/hoeren";
import { getLevel, type LevelId } from "@/data/levels";

export type Level = "new" | "practise" | "good";
export type Module = { name: string; href: string; next: string; level: Level; text: string };
type Set = { id: string; href: string; total: number };
const lesen = (id: LevelId): Set[] => getLevel(id).lesen.flatMap((t) => t.sets.map((s) => ({ id: `${t.slug}/${s.slug}`, href: `/lesen/${t.slug}/${s.slug}`, total: s.questions.length })));
const hoeren = (id: LevelId): Set[] => getLevel(id).hoeren.flatMap((t) => t.sets.map((s) => ({ id: hoerenId(t.slug, s.slug), href: `/${hoerenId(t.slug, s.slug)}`, total: s.questions.length })));

/** Reading and listening are measured with the best results. Writing and speaking can only be counted:
    no program here can say how good they are, so they never become "good". */
export function readiness(best: Record<string, number>, done: Record<string, number>, level: LevelId): Module[] {
  const { base, stages } = getLevel(level);
  const tested = (name: string, href: string, sets: Set[]): Module => {
    const did = sets.filter((s) => best[s.id] !== undefined);
    const right = did.reduce((n, s) => n + best[s.id], 0), of = did.reduce((n, s) => n + s.total, 0);
    const share = of ? right / of : 0;
    const next = sets.find((s) => best[s.id] === undefined) ?? [...sets].sort((a, b) => best[a.id] / a.total - best[b.id] / b.total)[0];
    return {
      name, href, next: next.href, level: !did.length ? "new" : share >= 0.75 && did.length * 2 >= sets.length ? "good" : "practise",
      text: did.length ? `${Math.round(share * 100)}% right in ${did.length} of ${sets.length} sets` : `${sets.length} sets to practise`,
    };
  };
  const counted = (name: string, href: string, step: "write" | "speak"): Module => {
    const n = stages.filter((_, i) => done[`${base + i + 1}-${step}`]).length;
    const open = stages.findIndex((_, i) => !done[`${base + i + 1}-${step}`]);
    return { name, href, next: `/learn/${base + (open < 0 ? 1 : open + 1)}/${step}`, level: n ? "practise" : "new", text: `${n} of ${stages.length} tasks done` };
  };
  return [tested("Lesen", "/lesen", lesen(level)), tested("Hören", "/hoeren", hoeren(level)), counted("Schreiben", "/schreiben", "write"), counted("Sprechen", "/sprechen", "speak")];
}
