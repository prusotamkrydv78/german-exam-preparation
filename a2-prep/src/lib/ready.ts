import { HOEREN, hoerenId } from "@/data/hoeren";
import { TEILE } from "@/data/lesen";
import { STAGES } from "@/data/course";

export type Level = "new" | "practise" | "good";
export type Module = { name: string; href: string; next: string; level: Level; text: string };
const LESEN = TEILE.flatMap((t) => t.sets.map((s) => ({ id: `${t.slug}/${s.slug}`, href: `/lesen/${t.slug}/${s.slug}`, total: s.questions.length })));
const HOER = HOEREN.flatMap((t) => t.sets.map((s) => ({ id: hoerenId(t.slug, s.slug), href: `/${hoerenId(t.slug, s.slug)}`, total: s.questions.length })));

/** Reading and listening are measured with the best results. Writing and speaking can only be counted:
    no program here can say how good they are, so they never become "good". */
export function readiness(best: Record<string, number>, done: Record<string, number>): Module[] {
  const tested = (name: string, href: string, sets: typeof LESEN): Module => {
    const did = sets.filter((s) => best[s.id] !== undefined);
    const right = did.reduce((n, s) => n + best[s.id], 0), of = did.reduce((n, s) => n + s.total, 0);
    const share = of ? right / of : 0;
    const next = sets.find((s) => best[s.id] === undefined) ?? [...sets].sort((a, b) => best[a.id] / a.total - best[b.id] / b.total)[0];
    return {
      name, href, next: next.href, level: !did.length ? "new" : share >= 0.75 && did.length * 2 >= sets.length ? "good" : "practise",
      text: did.length ? `${Math.round(share * 100)}% right in ${did.length} of ${sets.length} sets` : `${sets.length} sets, 5 questions each`,
    };
  };
  const counted = (name: string, href: string, step: "write" | "speak"): Module => {
    const n = STAGES.filter((_, i) => done[`${i + 1}-${step}`]).length;
    const open = STAGES.findIndex((_, i) => !done[`${i + 1}-${step}`]);
    return { name, href, next: `/learn/${open < 0 ? 1 : open + 1}/${step}`, level: n ? "practise" : "new", text: `${n} of ${STAGES.length} tasks done` };
  };
  return [tested("Lesen", "/lesen", LESEN), tested("Hören", "/hoeren", HOER), counted("Schreiben", "/schreiben", "write"), counted("Sprechen", "/sprechen", "speak")];
}
