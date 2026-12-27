"use client";

import Link from "next/link";
import { BookOpenText, ChevronRight, Headphones, MessageCircle, PenLine } from "lucide-react";
import { ALL_WORDS } from "@/data/allWords";
import { CORE_COUNT, isCore } from "@/data/core";
import { EXAM_ID } from "@/lib/exam";
import { useRun } from "@/lib/examRun";
import { useDone } from "@/lib/path";
import { readiness } from "@/lib/ready";
import { useAllBest } from "@/lib/scores";
import { isKnown, useProgress } from "@/lib/vocabProgress";
import { Bar, SectionTitle, btn, panel } from "./ui";

const ICONS = [BookOpenText, Headphones, PenLine, MessageCircle];
const LEVEL = { new: ["Not started", "text-muted"], practise: ["Keep practising", ""], good: ["Good level", "text-good"] } as const;

export default function ExamHub() {
  const best = useAllBest(), done = useDone(), p = useProgress(), run = useRun();
  const words = ALL_WORDS.filter((w) => isCore(w.id) && isKnown(p, w.id)).length;
  const running = !!run && run.part !== "result";
  return (
    <div className="space-y-8">
      <section className={`${panel} p-5 sm:p-6`}>
        <h2 className="text-lg font-medium">Practice exam</h2>
        <p className="mt-1 max-w-[65ch] leading-relaxed text-muted">Lesen, Hören and Schreiben in one go, about 75 minutes, with points at the end. Do it when you have time and quiet.</p>
        {best[EXAM_ID] !== undefined && <p className="mt-3 tabular-nums">Best result in Lesen and Hören: {best[EXAM_ID]} of 50</p>}
        <Link href="/exam/1" className={`${btn.primary} mt-4`}>{running ? "Go on with your exam" : run ? "See your result" : "Open the practice exam"}</Link>
      </section>

      <section>
        <SectionTitle title="Ready for the exam?" />
        <ul className={`${panel} divide-y divide-line overflow-hidden`}>
          {readiness(best, done).map((m, i) => {
            const Icon = ICONS[i], [label, color] = LEVEL[m.level];
            return (
              <li key={m.name} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                <Link href={m.href} className="flex min-w-56 flex-1 items-center gap-4 rounded-lg hover:underline">
                  <Icon size={20} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
                  <span><span className="block font-medium">{m.name}</span><span className="block text-sm tabular-nums text-muted">{m.text}</span></span>
                </Link>
                <span className={`text-sm ${color}`}>{label}</span>
                <Link href={m.next} aria-label={`Practise ${m.name}`} className={btn.small}>Practise <ChevronRight size={16} strokeWidth={1.5} aria-hidden /></Link>
              </li>
            );
          })}
          <li className="px-5 py-4">
            <p className="mb-2 flex justify-between gap-4"><span className="font-medium">Core words you know</span><span className="text-sm tabular-nums text-muted">{words} of {CORE_COUNT}</span></p>
            <Bar value={words} total={CORE_COUNT} />
          </li>
        </ul>
        <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-muted">Lesen and Hören show your best results here, not your future exam points. For Schreiben and Sprechen the app only counts what you did. Ask a teacher or your study group how good it is.</p>
      </section>
    </div>
  );
}
