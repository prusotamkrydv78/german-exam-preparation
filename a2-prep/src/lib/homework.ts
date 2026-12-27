import { STAGES } from "@/data/course";
import { HOEREN, hoerenId } from "@/data/hoeren";
import { TEILE } from "@/data/lesen";
import { EXAM_ID } from "./exam";

/** Everything a teacher can set. k and i are the same as in the saved progress, so "done" needs no extra step. */
export type Task = { k: "p" | "l"; i: string; title: string; href: string };
export const TASKS: { group: string; tasks: Task[] }[] = [
  { group: "Grammar", tasks: STAGES.map((s, n) => ({ k: "p", i: `${n + 1}-grammar`, title: `Grammar ${n + 1}: ${s.grammar.title}`, href: `/learn/${n + 1}/grammar` })) },
  { group: "Writing", tasks: STAGES.map((s, n) => ({ k: "p", i: `${n + 1}-write`, title: `Writing ${n + 1}: ${s.write.kind} to ${s.write.to}`, href: `/learn/${n + 1}/write` })) },
  { group: "Speaking", tasks: STAGES.map((s, n) => ({ k: "p", i: `${n + 1}-speak`, title: `Speaking ${n + 1}: ${s.title}`, href: `/learn/${n + 1}/speak` })) },
  { group: "Lesen", tasks: TEILE.flatMap((t) => t.sets.map((s): Task => ({ k: "l", i: `${t.slug}/${s.slug}`, title: `Lesen Teil ${t.number}: ${s.title}`, href: `/lesen/${t.slug}/${s.slug}` }))) },
  { group: "Hören", tasks: HOEREN.flatMap((t) => t.sets.map((s): Task => ({ k: "l", i: hoerenId(t.slug, s.slug), title: `Hören Teil ${t.number}: ${s.title}`, href: `/${hoerenId(t.slug, s.slug)}` }))) },
  { group: "Exam", tasks: [{ k: "l", i: EXAM_ID, title: "Practice exam", href: "/exam/1" }] },
];
const ALL = new Map(TASKS.flatMap((g) => g.tasks.map((t) => [`${t.k}|${t.i}`, t])));
export const taskOf = (k: string, i: string) => ALL.get(`${k}|${i}`);
