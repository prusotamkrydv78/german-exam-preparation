"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { TOPICS, lessons, short, type Word } from "@/data/vocab";
import { CLASS_TOPICS } from "@/data/classWords";
import { ALL_WORDS, TOPIC_WORDS } from "@/data/allWords";
import { TEILE } from "@/data/lesen";
import { DAILY_GOAL, isDue, isKnown, isStarted, pickWeakest, todayNumber, useActivity, useProgress } from "@/lib/vocabProgress";
import { useAllBest } from "@/lib/scores";
import { setExamDate, useDaysLeft, useExamDate } from "@/lib/examDate";
import { useSession } from "./session/Session";
import { type Mode } from "./session/build";
import { ArticleTab } from "./IndexCard";
import Karteikasten from "./Karteikasten";
import { Bar, btn, panel } from "./ui";

export default function Dashboard() {
  const p = useProgress();
  const best = useAllBest();
  const activity = useActivity();
  const days = useDaysLeft();
  const { open, node } = useSession();

  const met = ALL_WORDS.filter((w) => isStarted(p, w.id));
  const due = met.filter((w) => isDue(p, w.id));
  const unseen = TOPIC_WORDS.filter((w) => !isStarted(p, w.id)).length;

  let next: { topic: (typeof TOPICS)[number]; n: number; words: Word[] } | null = null;
  for (const topic of TOPICS) {
    const chunks = lessons(topic.words);
    const i = chunks.findIndex((c) => c.some((w) => !isStarted(p, w.id)));
    if (i >= 0) { next = { topic, n: i + 1, words: chunks[i] }; break; }
  }
  const sets = TEILE.flatMap((t) => t.sets.map((s) => ({ t, s, id: `${t.slug}/${s.slug}` })));
  const set = sets.find((x) => best[x.id] === undefined) ?? sets.find((x) => best[x.id] < x.s.questions.length);
  const kapitel = CLASS_TOPICS.find((t) => t.words.some((w) => !isKnown(p, w.id)));

  // One next step: review first, then new words.
  const review = due.length > 0;
  const batch = review ? pickWeakest(due, p, 20) : next?.words ?? [];
  const nouns = batch.filter((w) => ["der", "die", "das"].includes(w.art) && w.word.length < 13);
  // one card per article when the lesson has them
  const firsts = ["der", "die", "das"].flatMap((a) => nouns.find((w) => w.art === a) ?? []);
  const sample = [...firsts, ...nouns.filter((w) => !firsts.includes(w))].slice(0, 3);
  const title = review ? `Review ${batch.length} ${batch.length === 1 ? "word" : "words"}` : next ? `${next.topic.title}, lesson ${next.n}` : "Every word met";
  const start = () =>
    review
      ? open({ title: "Review", mode: "review", words: batch, pool: ALL_WORDS })
      : next && open({ title: `${next.topic.title}, lesson ${next.n}`, mode: "learn" as Mode, words: next.words, pool: next.topic.words });

  const answered = days === null ? 0 : (activity[String(todayNumber())] ?? 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        {/* Next step */}
        <section className={`${panel} flex flex-col overflow-hidden sm:flex-row`}>
          <div className="flex flex-1 flex-col justify-center p-5 sm:p-7">
            <p className="text-sm text-muted">{review ? "First, before they fade" : "Next lesson"}</p>
            <h2 className="mt-1 text-2xl font-medium leading-tight">{title}</h2>
            <p className="mt-1.5 text-muted">{review ? `${due.length} due today, the weakest first` : next ? `${next.words.length} new words, about 5 minutes` : "Keep your cards moving with Review"}</p>
            {batch.length > 0 && <button onClick={start} className={`${btn.primary} mt-5 w-full sm:w-fit sm:px-8`}>{review ? "Start review" : "Start lesson"}</button>}
          </div>
          {sample.length === 3 && (
            <div aria-hidden className="relative order-first h-40 shrink-0 overflow-hidden bg-mark sm:order-none sm:h-auto sm:min-h-64 sm:w-72">
              {sample.map((w, i) => (
                <div key={w.id} className="absolute left-1/2 w-52" style={{ top: 14 + i * 46, transform: `translateX(-50%) rotate(${[-3, 2, -1][i]}deg)` }}>
                  <div className="flex justify-end pr-3"><ArticleTab word={w} small /></div>
                  <div className="h-36 rounded-xl border border-line bg-surface px-4 py-2 shadow-[0_2px_8px_rgba(0,0,0,0.10)]">
                    <p className="font-serif text-xl font-medium leading-tight">{w.word}</p>
                    {i === 2 && <p className="mt-1.5 border-t border-line pt-1.5 text-sm text-muted">{short(w.en)}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Exam */}
        <ExamPanel days={days} unseen={unseen} answered={answered} />
      </div>

      <ul className={`${panel} divide-y divide-line overflow-hidden`}>
        {review && next && <Row href={`/vocab/${next.topic.id}`} kind="New" title={`${next.topic.title}, lesson ${next.n}`} meta={`${next.words.length} words`} />}
        {set && <Row href={`/lesen/${set.t.slug}/${set.s.slug}`} kind="Lesen" title={set.s.title} meta={best[set.id] === undefined ? `Teil ${set.t.number}` : `Best ${best[set.id]} / ${set.s.questions.length}`} />}
        {kapitel && <Row href={`/class/${kapitel.id}`} kind="Class" title={kapitel.title} meta={`${kapitel.words.filter((w) => isKnown(p, w.id)).length} / ${kapitel.words.length} known`} />}
      </ul>

      <section className={`${panel} p-5 sm:p-6`}>
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-medium">Your card box</h2>
          <p className="text-sm tabular-nums text-muted">{met.length === 0 ? "Fills up as you learn" : `${met.length} ${met.length === 1 ? "card" : "cards"}`}</p>
        </div>
        <Karteikasten words={met} />
      </section>
      <p className="text-sm text-muted">Progress is saved in this browser only. Listening, writing and speaking practice are not ready yet.</p>
      {node}
    </div>
  );
}

function ExamPanel({ days, unseen, answered }: { days: number | null; unseen: number; answered: number }) {
  const exam = useExamDate();
  return (
    <section className={`${panel} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-5xl font-medium leading-none tabular-nums tracking-tight">{days ?? "–"}</p>
          <p className="mt-1.5 text-muted">{days === 1 ? "day" : "days"} left</p>
        </div>
        <label className="text-right text-sm text-muted">
          <span className="sr-only">Exam date</span>
          <input type="date" value={exam} onChange={(e) => e.target.value && setExamDate(e.target.value)} className="h-9 rounded-lg border border-line bg-paper px-2 text-ink" />
        </label>
      </div>
      {days !== null && days > 0 && unseen > 0 && (
        <p className="mt-4 text-[15px] leading-relaxed">To meet every word in time, learn about <span className="font-medium tabular-nums">{Math.ceil(unseen / days)}</span> new ones a day</p>
      )}
      <div className="mt-auto pt-4">
        <p className="flex justify-between text-sm"><span className="text-muted">Answers today</span><span className="tabular-nums">{answered} / {DAILY_GOAL}</span></p>
        <Bar value={Math.min(answered, DAILY_GOAL)} total={DAILY_GOAL} className="mt-2" />
      </div>
    </section>
  );
}

function Row({ href, kind, title, meta }: { href: string; kind: string; title: string; meta: string }) {
  return (
    <li>
      <Link href={href} className="flex min-h-14 items-center gap-3 px-5 py-2.5 transition-colors hover:bg-tint">
        <span className="w-12 shrink-0 text-sm sm:w-20 text-muted">{kind}</span>
        <span className="min-w-0 flex-1 font-medium leading-snug">{title}</span>
        <span className="shrink-0 text-sm tabular-nums text-muted">{meta}</span>
        <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
      </Link>
    </li>
  );
}
