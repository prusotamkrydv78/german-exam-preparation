"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { GROUPS, TOPICS, short } from "@/data/vocab";
import { CLASS_TOPICS } from "@/data/classWords";
import { ALL_WORDS, TOPIC_WORDS } from "@/data/allWords";
import { TEILE } from "@/data/lesen";
import { countNewToday, isDue, isKnown, isStarted, pickWeakest, useProgress } from "@/lib/vocabProgress";
import { FINAL_WEEK, PACES, newLeftToday, reachable } from "@/lib/schedule";
import { useAllBest } from "@/lib/scores";
import { setExamDate, setPace, useDaysLeft, useExamDate, usePace } from "@/lib/examDate";
import { useSession } from "./session/Session";
import { LEARN_SIZE, lessonSize, mixedBatch } from "./session/build";
import VoiceNote from "./VoiceNote";
import { ArticleTab } from "./IndexCard";
import Karteikasten from "./Karteikasten";
import { Bar, btn, panel } from "./ui";

export default function Dashboard() {
  const p = useProgress();
  const best = useAllBest();
  const pace = usePace();
  const days = useDaysLeft();
  const { open, node } = useSession();

  const met = ALL_WORDS.filter((w) => isStarted(p, w.id));
  const due = met.filter((w) => isDue(p, w.id));
  const unseen = TOPIC_WORDS.filter((w) => !isStarted(p, w.id)).length;

  // Today's new words: the next ones from one topic in each part of the word list.
  const newToday = countNewToday(p);
  const left = newLeftToday(pace, days ?? 0, newToday);
  const finalWeek = days !== null && days > 0 && days <= FINAL_WEEK;
  const topics = GROUPS.flatMap((g) => TOPICS.find((t) => t.group === g.id && t.words.some((w) => !isStarted(p, w.id))) ?? []);
  const lessonOf = (n: number) => mixedBatch(topics.map((t) => t.words), p, n);
  const fresh = lessonOf(lessonSize(left));
  const from = topics.filter((t) => fresh.some((w) => t.words.includes(w))).map((t) => t.title);

  const sets = TEILE.flatMap((t) => t.sets.map((s) => ({ t, s, id: `${t.slug}/${s.slug}` })));
  const set = sets.find((x) => best[x.id] === undefined) ?? sets.find((x) => best[x.id] < x.s.questions.length);
  const kapitel = CLASS_TOPICS.find((t) => t.words.some((w) => !isKnown(p, w.id)));

  // One next step: review first, then today's new words, then you are done.
  const step = due.length > 0 ? "review" : fresh.length > 0 ? "learn" : "done";
  const batch = step === "review" ? pickWeakest(due, p, 20) : step === "learn" ? fresh : pickWeakest(met, p, 20);
  const n = `${batch.length} ${batch.length === 1 ? "word" : "words"}`;
  const learn = (words: typeof fresh) => open({ title: "New words", mode: "learn", words, pool: TOPIC_WORDS });
  const view = {
    review: { kicker: "First, before they fade", title: `Review ${n}`, note: `${due.length} due today, the weakest first`, button: "Start review", run: () => open({ title: "Review", mode: "review", words: batch, pool: ALL_WORDS }) },
    learn: { kicker: "New words", title: `Learn ${n}`, note: `A mix from ${from.join(", ")}`, button: "Start lesson", run: () => learn(fresh) },
    done: {
      kicker: finalWeek ? "Last week before the exam" : "Today",
      title: finalWeek ? "No new words now" : "Done for today",
      note: finalWeek ? "Every word you learned comes back once more this week" : unseen === 0 ? "You have met every word. Reviews keep them fresh" : `${newToday} new words learned. They come back tomorrow`,
      button: "Practise weakest words",
      run: () => open({ title: "Weakest words", mode: "cards", words: met, pool: ALL_WORDS }),
    },
  }[step];

  const nouns = batch.filter((w) => ["der", "die", "das"].includes(w.art) && w.word.length < 13);
  // one card per article when the lesson has them
  const firsts = ["der", "die", "das"].flatMap((a) => nouns.find((w) => w.art === a) ?? []);
  const sample = [...firsts, ...nouns.filter((w) => !firsts.includes(w))].slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        {/* Next step */}
        <section className={`${panel} flex flex-col overflow-hidden sm:flex-row`}>
          <div className="flex flex-1 flex-col justify-center p-5 sm:p-7">
            <p className="text-sm text-muted">{view.kicker}</p>
            <h2 className="mt-1 text-2xl font-medium leading-tight">{view.title}</h2>
            <p className="mt-1.5 text-muted">{view.note}</p>
            {batch.length > 0 && <button onClick={view.run} className={`${step === "done" ? btn.secondary : btn.primary} mt-5 w-full sm:w-fit sm:px-8`}>{view.button}</button>}
            {step === "done" && !finalWeek && unseen > 0 && (
              <button onClick={() => learn(lessonOf(LEARN_SIZE))} className="mt-3 h-9 text-left text-sm text-muted underline underline-offset-4 hover:text-ink sm:w-fit">Learn 12 more anyway</button>
            )}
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
        <ExamPanel days={days} unseen={unseen} newToday={newToday} pace={pace} />
      </div>

      <VoiceNote />

      <ul className={`${panel} divide-y divide-line overflow-hidden`}>
        {topics.length > 0 && <Row href={`/vocab/${topics[0].id}`} kind="Topic" title={topics[0].title} meta={`${topics[0].words.filter((w) => isKnown(p, w.id)).length} / ${topics[0].words.length} known`} />}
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

function ExamPanel({ days, unseen, newToday, pace }: { days: number | null; unseen: number; newToday: number; pace: number }) {
  const exam = useExamDate();
  const more = days === null ? 0 : reachable(pace, days, newToday, unseen);
  const about = more > 50 ? Math.round(more / 10) * 10 : more;
  const finalWeek = days !== null && days > 0 && days <= FINAL_WEEK;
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
      {days === 0 ? (
        <p className="mt-4 text-[15px] leading-relaxed">Set the date of your next exam to get a plan</p>
      ) : finalWeek ? (
        <p className="mt-4 text-[15px] leading-relaxed">The last {FINAL_WEEK} days are only for reviews, so nothing new pushes out what you know</p>
      ) : days !== null && unseen > 0 ? (
        <>
          <label className="mt-4 flex items-center justify-between gap-3 text-[15px]">
            New words a day
            <select value={pace} onChange={(e) => setPace(Number(e.target.value))} className="h-9 rounded-lg border border-line bg-paper px-2 tabular-nums">
              {PACES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            At this pace you meet about <span className="font-medium tabular-nums text-ink">{about}</span> more words before the exam{pace >= 25 ? ". Reviews add up, so choose less if you fall behind" : ""}
          </p>
        </>
      ) : null}
      {!finalWeek && (
        <div className="mt-auto pt-4">
          <p className="flex justify-between text-sm"><span className="text-muted">New words today</span><span className="tabular-nums">{newToday} / {pace}</span></p>
          <Bar value={Math.min(newToday, pace)} total={pace} className="mt-2" />
        </div>
      )}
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
