import { hoerenId } from "@/data/hoeren";
import { LEVELS } from "@/data/levels";
import { FORMS, formId } from "@/data/lesen.a1";
import { EXAMS } from "./exam";

/** Everything a teacher can set. k and i are the same as in the saved progress, so "done" needs no extra step. */
export type Task = { k: "p" | "l"; i: string; title: string; href: string };
export const TASKS: { group: string; tasks: Task[] }[] = LEVELS.flatMap(({ name, id, base, stages, lesen, hoeren }) => {
  const step = (what: string, part: "grammar" | "write" | "speak", title: (s: (typeof stages)[number]) => string) =>
    ({ group: `${name} ${what}`, tasks: stages.map((s, i): Task => ({ k: "p", i: `${base + i + 1}-${part}`, title: `${name} ${what} ${i + 1}: ${title(s)}`, href: `/learn/${base + i + 1}/${part}` })) });
  return [
    step("Grammar", "grammar", (s) => s.grammar.title),
    step("Writing", "write", (s) => `${s.write.kind} to ${s.write.to}`),
    step("Speaking", "speak", (s) => s.title),
    { group: `${name} Lesen`, tasks: lesen.flatMap((t) => t.sets.map((s): Task => ({ k: "l", i: `${t.slug}/${s.slug}`, title: `${name} Lesen Teil ${t.number}: ${s.title}`, href: `/lesen/${t.slug}/${s.slug}` }))) },
    { group: `${name} Hören`, tasks: hoeren.flatMap((t) => t.sets.map((s): Task => ({ k: "l", i: hoerenId(t.slug, s.slug), title: `${name} Hören Teil ${t.number}: ${s.title}`, href: `/${hoerenId(t.slug, s.slug)}` }))) },
    ...(id === "a1" ? [{ group: "A1 Forms", tasks: FORMS.map((f): Task => ({ k: "l", i: formId(f.slug), title: `A1 form: ${f.title}`, href: `/schreiben/${f.slug}` })) }] : []),
    { group: `${name} Exam`, tasks: [{ k: "l" as const, i: EXAMS[id].id, title: `${name} practice exam`, href: EXAMS[id].href }] },
  ];
});
const ALL = new Map(TASKS.flatMap((g) => g.tasks.map((t) => [`${t.k}|${t.i}`, t])));
export const taskOf = (k: string, i: string) => ALL.get(`${k}|${i}`);
