"use client";

import Link from "next/link";
import { TOPICS, lessons } from "@/data/vocab";
import { TEILE } from "@/data/lesen";
import { isDue, isKnown, useProgress } from "@/lib/vocabProgress";
import { useAllBest } from "@/lib/scores";
import { setExamDate, useDaysLeft, useExamDate } from "@/lib/examDate";

export default function Dashboard() {
  const progress = useProgress();
  const best = useAllBest();
  const exam = useExamDate();

  const allWords = TOPICS.flatMap((t) => t.words);
  const known = allWords.filter((w) => isKnown(progress, w.id)).length;
  const due = allWords.filter((w) => isDue(progress, w.id)).length;

  // next vocab lesson = first lesson with an unknown word
  let nextLesson: { topic: (typeof TOPICS)[number]; n: number } | null = null;
  for (const t of TOPICS) {
    const i = lessons(t.words).findIndex((c) => c.some((w) => !isKnown(progress, w.id)));
    if (i >= 0) { nextLesson = { topic: t, n: i + 1 }; break; }
  }

  const sets = TEILE.flatMap((t) => t.sets.map((s) => ({ t, s, id: `${t.slug}/${s.slug}` })));
  const perfect = sets.filter((x) => best[x.id] === x.s.questions.length).length;
  const nextSet = sets.find((x) => best[x.id] === undefined) ?? sets.find((x) => best[x.id] !== x.s.questions.length);

  const days = useDaysLeft();

  const tasks = [
    due > 0 && {
      href: "/vocab/review",
      kicker: "1 · Review",
      title: `${due} word${due > 1 ? "s" : ""} due`,
      text: "Do this first. It takes 5–10 minutes.",
      cta: "Start review",
      strong: true,
    },
    nextLesson && {
      href: `/vocab/${nextLesson.topic.id}`,
      kicker: `${due > 0 ? "2" : "1"} · New words`,
      title: `${nextLesson.topic.title}`,
      text: `Lesson ${nextLesson.n}: read, flashcards, quiz.`,
      cta: "Learn",
    },
    nextSet && {
      href: `/lesen/${nextSet.t.slug}/${nextSet.s.slug}`,
      kicker: "Reading",
      title: `Teil ${nextSet.t.number}: ${nextSet.s.title}`,
      text: best[nextSet.id] === undefined ? "5 questions with explanations." : `Your best: ${best[nextSet.id]}/5. Try for 5/5.`,
      cta: "Practise",
    },
  ].filter(Boolean) as { href: string; kicker: string; title: string; text: string; cta: string; strong?: boolean }[];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      {/* Today */}
      <section aria-labelledby="today">
        <h2 id="today" className="text-sm font-semibold text-muted">Today</h2>
        <ol className="mt-3 space-y-3">
          {tasks.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                className={`group flex items-center gap-4 rounded-2xl border p-5 transition-colors ${t.strong ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-ink/30"}`}
              >
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-semibold ${t.strong ? "text-accent" : "text-muted"}`}>{t.kicker}</p>
                  <p className="mt-0.5 text-lg font-semibold truncate">{t.title}</p>
                  <p className="text-sm text-muted">{t.text}</p>
                </div>
                <span className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium ${t.strong ? "bg-accent text-paper" : "bg-tint group-hover:bg-line"}`}>
                  {t.cta} →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Progress */}
      <aside aria-label="Your progress" className="space-y-3">
        <h2 className="text-sm font-semibold text-muted">Your progress</h2>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs text-muted">Exam in</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">{days ?? "–"} <span className="text-base font-normal text-muted">days</span></p>
          <label className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
            Exam date
            <input
              type="date"
              value={exam}
              onChange={(e) => e.target.value && setExamDate(e.target.value)}
              className="rounded-md border border-line bg-paper px-2 py-1 text-ink"
            />
          </label>
        </div>
        <Meter label="Words known" value={known} total={allWords.length} href="/vocab" />
        <Meter label="Reading sets perfect" value={perfect} total={sets.length} href="/lesen" />
      </aside>
    </div>
  );
}

function Meter({ label, value, total, href }: { label: string; value: number; total: number; href: string }) {
  return (
    <Link href={href} className="block rounded-2xl border border-line bg-surface p-5 hover:border-ink/30 transition-colors">
      <div className="flex items-baseline justify-between">
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-semibold">{value}<span className="font-normal text-muted"> / {total}</span></p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-tint">
        <div className="h-full bg-good transition-all" style={{ width: `${(value / total) * 100}%` }} />
      </div>
    </Link>
  );
}
