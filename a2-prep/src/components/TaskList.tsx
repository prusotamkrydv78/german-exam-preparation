"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { STAGES } from "@/data/course";
import { useDrafts } from "@/lib/drafts";
import { useDone } from "@/lib/path";
import { panel } from "./ui";

/** All writing or speaking tasks of the course in one list, for students who only want to practise the exam. */
export default function TaskList({ step }: { step: "write" | "speak" }) {
  const done = useDone(), drafts = useDrafts();
  const groups = step === "write"
    ? (["SMS", "E-Mail"] as const).map((k, i) => ({ title: `Teil ${i + 1}: ${k}`, on: (s: (typeof STAGES)[number]) => s.write.kind === k }))
    : ([1, 2, 3] as const).map((t) => ({ title: `Teil ${t}: ${["ask and answer", "tell about yourself", "plan something together"][t - 1]}`, on: (s: (typeof STAGES)[number]) => s.speak.teil === t }));
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {groups.map((g) => (
        <section key={g.title} className={`${panel} overflow-hidden`}>
          <h2 className="p-5 pb-3 text-lg font-medium">{g.title}</h2>
          <ul className="divide-y divide-line border-t border-line">
            {STAGES.map((s, i) => g.on(s) && (
              <li key={s.title}>
                <Link href={`/learn/${i + 1}/${step}`} className="flex min-h-14 items-center gap-3 px-5 py-2.5 transition-colors hover:bg-tint">
                  <span className="min-w-0 flex-1"><span className="block font-medium leading-snug">{step === "write" ? `To ${s.write.to}` : s.title}</span><span className="block text-sm text-muted">{step === "write" ? s.write.task : s.speak.task}</span></span>
                  <span className={`flex shrink-0 items-center gap-1 text-sm ${done[`${i + 1}-${step}`] ? "text-good" : "text-muted"}`}>{done[`${i + 1}-${step}`] ? <><Check size={16} aria-hidden />Done</> : step === "write" && drafts[i + 1]?.x ? "Draft" : "New"}</span>
                  <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
