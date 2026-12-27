"use client";

import Link from "next/link";
import { BookOpenText, ChevronRight, Headphones, MessageCircle, PenLine } from "lucide-react";
import { getLevel } from "@/data/levels";
import { levelWords } from "@/data/path";
import { useLevel } from "@/lib/level";
import { EXAMS } from "@/lib/exam";
import { RUNS } from "@/lib/examRun";
import { useDone } from "@/lib/path";
import { readiness } from "@/lib/ready";
import { useAllBest } from "@/lib/scores";
import { isKnown, useProgress } from "@/lib/vocabProgress";
import { Bar, SectionTitle, btn, panel } from "./ui";

const ICONS = [BookOpenText, Headphones, PenLine, MessageCircle];
const LEVEL = { new: ["Not started", "text-muted"], practise: ["Keep practising", ""], good: ["Good level", "text-good"] } as const;

export default function ExamHub() {
  const best = useAllBest(), done = useDone(), p = useProgress(), runs = { a1: RUNS.a1.useRun(), a2: RUNS.a2.useRun() };
  const level = getLevel(useLevel()), exam = EXAMS[level.id], run = runs[level.id], course = levelWords(level.id);
  const words = course.filter((w) => isKnown(p, w.id)).length;
  const running = !!run && run.part !== "result";
  return (
    <div className="space-y-8">
      {level.id === "a1" && <A1Exam />}
      <section className={`${panel} p-5 sm:p-6`}>
        <h2 className="text-lg font-medium">Practice exam</h2>
        <p className="mt-1 max-w-[65ch] leading-relaxed text-muted">{level.id === "a1" ? "Hören, Lesen and Schreiben in one go, about 55 minutes" : "Lesen, Hören and Schreiben in one go, about 75 minutes"}, with points at the end. It uses set {level.id === "a1" ? "2 of every part, so do the exam before you practise those" : "2 of every Lesen part"}. Do it when you have time and quiet.</p>
        {best[exam.id] !== undefined && <p className="mt-3 tabular-nums">Best result in Lesen and Hören: {best[exam.id]} of 50</p>}
        <Link href={exam.href} className={`${btn.primary} mt-4`}>{running ? "Go on with your exam" : run ? "See your result" : "Open the practice exam"}</Link>
      </section>

      <section>
        <SectionTitle title="Ready for the exam?" />
        <ul className={`${panel} divide-y divide-line overflow-hidden`}>
          {readiness(best, done, level.id).map((m, i) => {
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
            <p className="mb-2 flex justify-between gap-4"><span className="font-medium">{level.name} words you know</span><span className="text-sm tabular-nums text-muted">{words} of {course.length}</span></p>
            <Bar value={words} total={course.length} />
          </li>
        </ul>
        <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-muted">Lesen and Hören show your best results here, not your future exam points. For Schreiben and Sprechen the app only counts what you did. Ask a teacher or your study group how good it is.</p>
      </section>
    </div>
  );
}

const A1_PARTS = [
  ["Hören", "about 20 minutes", "Short talks, announcements and phone messages"],
  ["Lesen", "25 minutes", "Two letters, pairs of ads and signs"],
  ["Schreiben", "20 minutes", "Complete a form and write a short message"],
  ["Sprechen", "about 15 minutes, in a group", "Introduce yourself, ask and answer, ask for something"],
];
function A1Exam() {
  return (
    <section className={`${panel} p-5 sm:p-6`}>
      <h2 className="text-lg font-medium">The exam Start Deutsch 1</h2>
      <p className="mt-1 max-w-[65ch] leading-relaxed text-muted">Four parts with 25 points each. You pass with 60 of 100 points.</p>
      <dl className="mt-4 divide-y divide-line border-t border-line">
        {A1_PARTS.map(([name, time, what]) => <div key={name} className="grid gap-x-4 py-2.5 sm:grid-cols-[7rem_14rem_1fr]"><dt className="font-medium">{name}</dt><dd className="text-muted">{time}</dd><dd>{what}</dd></div>)}
      </dl>
    </section>
  );
}
