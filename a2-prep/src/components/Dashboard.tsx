"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { GROUPS, TOPICS } from "@/data/vocab";
import { CLASS_TOPICS } from "@/data/classWords";
import { ALL_WORDS, TOPIC_WORDS } from "@/data/allWords";
import { hoerenId } from "@/data/hoeren";
import { getLevel, getStage, inLevel } from "@/data/levels";
import { A1_ONLY } from "@/data/core.generated";
import { countNewToday, countReviewedToday, isDue, isKnown, isStarted, pickWeakest, useProgress } from "@/lib/vocabProgress";
import { levelWords, topicOf } from "@/data/path";
import { useLevel } from "@/lib/level";
import { useMe } from "@/lib/me";
import { usePath, useTrip } from "@/lib/path";
import { isCore } from "@/data/core";
import { isStubborn, useMarks } from "@/lib/marks";
import { FINAL_WEEK, PACES, newLeftToday, reachable, reviewPlan } from "@/lib/schedule";
import { useAllBest } from "@/lib/scores";
import { setExamDate, setPace, useDaysLeft, useExamDate, useExamOver, usePace } from "@/lib/examDate";
import { LESSONS } from "@/data/lessons";
import { useSession } from "./session/Session";
import { lessonConfig } from "./session/lesson";
import { LEARN_SIZE, lessonSize, mixedBatch } from "./session/build";
import { ArticleTab } from "./IndexCard";
import Karteikasten from "./Karteikasten";
import { Meaning } from "./Meaning";
import Scene from "./Scene";
import { Bar, btn, panel } from "./ui";

// In A2 the other words of the list follow after the course. The words of A1 count as known there.
const A2_WORDS = TOPIC_WORDS.filter((w) => !A1_ONLY.has(w.id));

export default function Dashboard() {
  const level = getLevel(useLevel()), a1 = level.id === "a1", course = levelWords(level.id);
  const p = useProgress();
  const best = useAllBest();
  const pace = usePace();
  const days = useDaysLeft();
  const marks = useMarks();
  const me = useMe();
  const { open, node } = useSession();

  const met = ALL_WORDS.filter((w) => isStarted(p, w.id));
  const due = met.filter((w) => isDue(p, w.id));
  const unseen = (a1 ? course : A2_WORDS).filter((w) => !isStarted(p, w.id)).length;

  // Today's new words: the next ones from one topic in each part of the word list.
  const newToday = countNewToday(p);
  // After a break the reviews come back in daily portions, and new words wait until the pile is small.
  const plan = reviewPlan(due.length, countReviewedToday(p), days ?? 0);
  const left = plan.behind ? 0 : newLeftToday(pace, days ?? 0, newToday);
  const finalWeek = days !== null && days > 0 && days <= FINAL_WEEK;
  // Core words of all topics first, then the rest.
  const nextTopic = (g: string, useful: boolean) => TOPICS.find((t) => t.group === g && t.words.some((w) => !isStarted(p, w.id) && !A1_ONLY.has(w.id) && (!useful || isCore(w.id))));
  const useful = course.some((w) => !isStarted(p, w.id));
  const topics = a1 ? [] : GROUPS.flatMap((g) => nextTopic(g.id, useful) ?? []);
  const unsure = mixedBatch(a1 ? [course] : TOPICS.map((t) => t.words.filter((w) => isCore(w.id) && !A1_ONLY.has(w.id))), p, 20);
  const stubborn = met.filter((w) => isStubborn(marks, w.id));
  // The course decides the order of the core words. Without any left, a mix of the other words follows.
  const lessonOf = (n: number) => (useful ? course.filter((w) => !isStarted(p, w.id)).slice(0, n) : mixedBatch(topics.map((t) => t.words.filter((w) => !A1_ONLY.has(w.id))), p, n));
  const fresh = lessonOf(lessonSize(left));
  const from = [...new Set(fresh.map(topicOf))].slice(0, 3);
  const path = usePath(), trip = useTrip();
  const here = path.state(path.current);
  // Where the course has real lessons, the next one comes instead of a list of new words.
  const real = LESSONS[path.current], at = real ? here.words.indexOf(false) : -1, lesson = at < 0 ? null : real[at];

  const sets = level.lesen.flatMap((t) => t.sets.map((s) => ({ t, s, id: `${t.slug}/${s.slug}` })));
  const set = sets.find((x) => best[x.id] === undefined) ?? sets.find((x) => best[x.id] < x.s.questions.length);
  const audios = level.hoeren.flatMap((t) => t.sets.map((s) => ({ t, s, id: hoerenId(t.slug, s.slug) })));
  const audio = audios.find((x) => best[x.id] === undefined) ?? audios.find((x) => best[x.id] < x.s.questions.length);
  const kapitel = CLASS_TOPICS.find((t) => t.words.some((w) => !isKnown(p, w.id)));

  // One next step: review first, then today's new words, then you are done.
  const step = plan.left > 0 ? "review" : fresh.length > 0 || (lesson && left > 0) ? "learn" : "done";
  const batch = step === "review" ? pickWeakest(due, p, Math.min(20, plan.left)) : step === "learn" ? fresh : pickWeakest(met, p, 20);
  const n = `${batch.length} ${batch.length === 1 ? "word" : "words"}`;
  const learn = (words: typeof fresh) => open({ title: "New words", mode: "learn", words, pool: a1 ? course : TOPIC_WORDS });
  const view = {
    review: { kicker: plan.behind ? "Welcome back" : "First, before they fade", title: `Review ${n}`, note: plan.behind ? `Only ${plan.left} today, the weakest first. The rest is spread over the next days, and new words wait` : `${due.length} due today, the weakest first`, button: "Start review", run: () => open({ title: "Review", mode: "review", words: batch, pool: ALL_WORDS }) },
    learn: lesson ? { kicker: `Stage ${inLevel(path.current)}, lesson ${at + 1}`, title: lesson.title, note: `${lesson.rule.title}. ${path.state(path.current).words.length - at} lessons left in this stage, about 10 minutes each`, button: "Start lesson", run: () => open(lessonConfig(path.current, at)) } : { kicker: "New words", title: `Learn ${n}`, note: useful ? `The next words of your course: ${from.join(", ")}` : `A mix from ${from.join(", ")}`, button: "Start lesson", run: () => learn(fresh) },
    done: {
      kicker: finalWeek ? "Last week before the exam" : "Today",
      title: finalWeek ? "No new words now" : "Done for today",
      note: plan.behind ? "Enough reviews for one day. The next portion comes tomorrow" : finalWeek ? "Every word you learned comes back once more this week" : unseen === 0 ? (a1 ? "You have met every A1 word. Finish your stages, then go on with A2" : "You have met every word. Reviews keep them fresh") : `${newToday} new words learned. They come back tomorrow`,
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
      <Scene at={trip} from="Hallo" to={level.name} label={`${Math.round(trip * 100)} percent of ${level.name} done`} className="h-36 rounded-xl sm:aspect-[16/4.7] sm:h-auto" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        {/* Next step */}
        <section className={step === "done" ? `${panel} flex` : "rounded-xl bg-mark p-1.5 text-on-mark"}>
          <div className={`flex h-full flex-1 flex-col overflow-hidden sm:flex-row ${step === "done" ? "" : "rounded-md border-[3px] border-on-mark"}`}>
          <div className="flex flex-1 flex-col justify-center p-5 sm:p-7">
            <p className={step === "done" ? "text-muted" : "font-medium"}>{view.kicker}</p>
            <h2 className="mt-1 text-4xl font-bold leading-[1.1] sm:text-5xl">{view.title}</h2>
            <p className={`mt-2 max-w-[52ch] text-lg leading-snug ${step === "done" ? "text-muted" : ""}`}>{view.note}</p>
            {(batch.length > 0 || (step === "learn" && lesson)) && <button onClick={view.run} className={`${step === "done" ? btn.secondary : btn.sign} mt-5 w-full sm:w-fit sm:px-8`}>{view.button}</button>}
            {step === "done" && !finalWeek && !plan.behind && unseen > 0 && (
              <button onClick={() => (lesson ? open(lessonConfig(path.current, at)) : learn(lessonOf(LEARN_SIZE)))} className="mt-3 h-9 text-left text-sm text-muted underline underline-offset-4 hover:text-ink sm:w-fit">{lesson ? "Do the next lesson anyway" : "Learn 12 more anyway"}</button>
            )}
          </div>
          {sample.length === 3 && (
            <div aria-hidden className="relative order-first h-40 shrink-0 overflow-hidden text-ink sm:order-none sm:h-auto sm:min-h-64 sm:w-72">
              {sample.map((w, i) => (
                <div key={w.id} className="absolute left-1/2 w-52" style={{ top: 14 + i * 46, transform: `translateX(-50%) rotate(${[-3, 2, -1][i]}deg)` }}>
                  <div className="flex justify-end pr-3"><ArticleTab word={w} small /></div>
                  <div className="h-36 rounded-xl border border-line bg-surface px-4 py-2 shadow-[0_2px_8px_rgba(0,0,0,0.10)]">
                    <p className="font-serif text-xl font-medium leading-tight">{w.word}</p>
                    {i === 2 && <div className="mt-1.5 border-t border-line pt-1.5"><Meaning w={w} className="text-ui" /></div>}
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </section>

        {/* Exam */}
        <ExamPanel days={days} unseen={unseen} newToday={newToday} pace={pace} />
      </div>

      <ul className={`${panel} divide-y divide-line overflow-hidden`}>
        <Row href={`/learn/${path.current}`} kind="Course" title={`Stage ${inLevel(path.current)}: ${getStage(path.current)!.title}`} meta={`${here.count} / ${here.total}`} />
        {stubborn.length > 0 && <Row onClick={() => open({ title: "Stubborn words", mode: "stubborn", words: stubborn.slice(0, 6), pool: ALL_WORDS })} kind="Help" title="Words you keep forgetting" meta={String(stubborn.length)} />}
        {unsure.length > 0 && !finalWeek && <Row onClick={() => open({ title: "Quick check", mode: "check", words: unsure, pool: a1 ? course : TOPIC_WORDS })} kind="Check" title="Skip words you already know" meta={`${unsure.length} cards`} />}
        {topics.length > 0 && <Row href={`/vocab/${topics[0].id}`} kind="Topic" title={topics[0].title} meta={`${topics[0].words.filter((w) => isKnown(p, w.id)).length} / ${topics[0].words.length} known`} />}
        {set && <Row href={`/lesen/${set.t.slug}/${set.s.slug}`} kind="Lesen" title={set.s.title} meta={best[set.id] === undefined ? `Teil ${set.t.number}` : `Best ${best[set.id]} / ${set.s.questions.length}`} />}
        <Row href="/exam" kind="Exam" title={a1 ? "The four parts of the exam" : "Practice exam and the four parts"} meta="" />
        {audio && <Row href={`/${audio.id}`} kind="Hören" title={audio.s.title} meta={best[audio.id] === undefined ? `Teil ${audio.t.number}` : `Best ${best[audio.id]} / ${audio.s.questions.length}`} />}
        {kapitel && <Row href={`/class/${kapitel.id}`} kind="Class" title={kapitel.title} meta={`${kapitel.words.filter((w) => isKnown(p, w.id)).length} / ${kapitel.words.length} known`} />}
      </ul>

      <section className={`${panel} p-5 sm:p-6`}>
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold">Your card box</h2>
          <p className="text-sm tabular-nums text-muted">{met.length === 0 ? "Fills up as you learn" : `${met.length} ${met.length === 1 ? "card" : "cards"}`}</p>
        </div>
        <Karteikasten words={met} />
      </section>
      <p className="text-sm text-muted">{me ? "Your progress is saved in your account" : <>Your progress is only on this device. <Link href="/join" className="underline underline-offset-4 hover:text-ink">Create a free account</Link> to keep it safe and learn with others.</>}</p>
      {node}
    </div>
  );
}

function ExamPanel({ days, unseen, newToday, pace }: { days: number | null; unseen: number; newToday: number; pace: number }) {
  const exam = useExamDate(), over = useExamOver();
  const more = days === null ? 0 : reachable(pace, days, newToday, unseen);
  const about = more > 50 ? Math.round(more / 10) * 10 : more;
  const finalWeek = days !== null && days > 0 && days <= FINAL_WEEK;
  return (
    <section className={`${panel} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          {over ? <p className="font-sign text-xl font-bold">No exam date</p> : <><p className="font-sign text-5xl font-semibold leading-none tabular-nums">{days ?? " "}</p><p className="mt-1.5 text-muted">{days === 1 ? "day" : "days"} left</p></>}
        </div>
        <label className="text-right text-sm text-muted">
          <span className="sr-only">Exam date</span>
          <input type="date" value={over ? "" : exam} onChange={(e) => e.target.value && setExamDate(e.target.value)} className="h-9 rounded-lg border border-line bg-paper px-2 text-ink" />
        </label>
      </div>
      {over && <p className="mt-4 text-ui leading-relaxed">Do you have an exam? Set its date to get a plan</p>}
      {days === 0 && !over ? (
        <p className="mt-4 text-ui leading-relaxed">Your exam is today. Good luck!</p>
      ) : finalWeek ? (
        <p className="mt-4 text-ui leading-relaxed">The last {FINAL_WEEK} days are only for reviews, so nothing new pushes out what you know</p>
      ) : days !== null && unseen > 0 ? (
        <>
          <label className="mt-4 flex items-center justify-between gap-3 text-ui">
            New words a day
            <select value={pace} onChange={(e) => setPace(Number(e.target.value))} className="h-9 rounded-lg border border-line bg-paper px-2 tabular-nums">
              {PACES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          {over ? pace >= 25 && <p className="mt-2 text-sm leading-relaxed text-muted">Reviews add up, so choose less if you fall behind</p> : <p className="mt-2 text-sm leading-relaxed text-muted">
            At this pace you meet about <span className="font-medium tabular-nums text-ink">{about}</span> more words before the exam, the most useful first{pace >= 25 ? ". Reviews add up, so choose less if you fall behind" : ""}
          </p>}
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

function Row({ href, onClick, kind, title, meta }: { href?: string; onClick?: () => void; kind: string; title: string; meta: string }) {
  const cls = "flex min-h-14 w-full items-center gap-3 px-5 py-2.5 text-left transition-colors hover:bg-tint";
  const inside = (
    <>
      <span className="w-12 shrink-0 text-sm sm:w-20 text-muted">{kind}</span>
      <span className="min-w-0 flex-1 font-medium leading-snug">{title}</span>
      <span className="shrink-0 text-sm tabular-nums text-muted">{meta}</span>
      <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
    </>
  );
  return <li>{href ? <Link href={href} className={cls}>{inside}</Link> : <button onClick={onClick} className={cls}>{inside}</button>}</li>;
}
