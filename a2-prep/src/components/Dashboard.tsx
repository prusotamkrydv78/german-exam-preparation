"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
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
import { useDone, usePath, useTrip } from "@/lib/path";
import { isCore } from "@/data/core";
import { isStubborn, useMarks } from "@/lib/marks";
import { FINAL_WEEK, PACES, newLeftToday, reachable, reviewPlan } from "@/lib/schedule";
import { useAllBest } from "@/lib/scores";
import { setExamDate, setPace, useDaysLeft, useExamDate, useExamOver, usePace } from "@/lib/examDate";
import { LESSONS, pair } from "@/data/lessons";
import { answersFor, learnDays, minutes, useGuest, useToday, useWeek } from "@/lib/plan";
import { useRouter } from "next/navigation";
import { useSession } from "./session/Session";
import { lessonConfig } from "./session/lesson";
import { LEARN_SIZE, lessonSize, mixedBatch } from "./session/build";
import Karteikasten from "./Karteikasten";
import { Meaning } from "./Meaning";
import { Meeting } from "./People";
import Scene from "./Scene";
import { Bar, btn, panel } from "./ui";

// In A2 the other words of the list follow after the course. The words of A1 count as known there.
const A2_WORDS = TOPIC_WORDS.filter((w) => !A1_ONLY.has(w.id));

const FILL: Record<string, string> = { der: "bg-der", die: "bg-die", das: "bg-das" };

export default function Dashboard() {
  const level = getLevel(useLevel()), a1 = level.id === "a1", course = levelWords(level.id);
  const p = useProgress();
  const best = useAllBest();
  const pace = usePace();
  const days = useDaysLeft();
  const marks = useMarks();
  const me = useMe();
  const { open, node } = useSession();
  const router = useRouter(), done = useDone(), guest = useGuest(), today = useToday(), week = useWeek();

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
  // A visitor has one lesson for free. Reviews of what they learned always stay open.
  const locked = guest && (met.length > 0 || Object.keys(done).length > 0), join = () => router.push("/join?next=/");
  const didLesson = Object.entries(done).some(([k, t]) => /-l\d+$/.test(k) && Math.floor((t - new Date(t).getTimezoneOffset() * 60_000) / 86_400_000) === today);
  const free = learnDays.use() !== "" && !week.list.some((d) => d.today && d.planned) && week.today === 0;
  const view = {
    review: { kicker: plan.behind ? "Welcome back" : "First, before they fade", title: `Review ${n}`, note: plan.behind ? `Only ${plan.left} today, the weakest first. The rest is spread over the next days, and new words wait` : `${due.length} due today, the weakest first`, button: "Start review", run: () => open({ title: "Review", mode: "review", words: batch, pool: ALL_WORDS }) },
    learn: lesson ? { kicker: `Stage ${inLevel(path.current)}, lesson ${at + 1}`, title: lesson.title, note: `${lesson.rule.title}. ${here.words.length - at === 1 ? "The last lesson in this stage, about 10 minutes" : `${here.words.length - at} lessons left in this stage, about 10 minutes each`}`, button: "Start lesson", run: () => open(lessonConfig(path.current, at)) } : { kicker: "New words", title: `Learn ${n}`, note: useful ? `The next words of your course: ${from.join(", ")}` : `A mix from ${from.join(", ")}`, button: "Start lesson", run: () => learn(fresh) },
    done: {
      kicker: finalWeek ? "Last week before the exam" : "Today",
      title: finalWeek ? "No new words now" : "Done for today",
      note: plan.behind ? "Enough reviews for one day. The next portion comes tomorrow" : finalWeek ? "Every word you learned comes back once more this week" : unseen === 0 ? (a1 ? "You have met every A1 word. Finish your stages, then go on with A2" : "You have met every word. Reviews keep them fresh") : `${newToday} new words learned. They come back tomorrow`,
      button: "Practise weakest words",
      run: () => open({ title: "Weakest words", mode: "cards", words: met, pool: ALL_WORDS }),
    },
  }[step];
  if (step === "learn" && locked) Object.assign(view, { button: "Go on with a free account", run: join });
  if (step === "learn" && free) Object.assign(view, { kicker: "A free day in your plan. If you like:" });

  const nouns = batch.filter((w) => ["der", "die", "das"].includes(w.art) && w.word.length < 11);
  // one card per article when the lesson has them
  const firsts = ["der", "die", "das"].flatMap((a) => nouns.find((w) => w.art === a) ?? []);
  const sample = [...firsts, ...nouns.filter((w) => !firsts.includes(w))].slice(0, 3);
  const story = step === "learn" && lesson, two = story ? pair(story) : ["", ""];

  return (
    <>
      {/* The next step, in the landscape of the trip. The train stands where the student is. */}
      <section className="relative overflow-hidden bg-[var(--scene-sky)]">
        <div className="absolute inset-x-0 bottom-0"><Scene at={trip} from="Hallo" to={level.name} label={`${Math.round(trip * 100)} percent of ${level.name} done`} className="h-44 sm:aspect-[16/4.6] sm:h-auto" /></div>
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 pb-48 pt-7 sm:px-8 sm:pb-[max(10rem,17.5vw)] sm:pt-10 lg:grid-cols-[minmax(0,1fr)_25rem]">
          <div>
            <h1 className="sr-only">Today</h1>
            <p className="text-lg font-semibold">{view.kicker}</p>
            <h2 className="mt-1 max-w-[14ch] text-5xl font-extrabold leading-none text-balance sm:text-6xl">{view.title}</h2>
            <p className="mt-4 max-w-[34ch] text-lg leading-snug">{view.note}</p>
            {(batch.length > 0 || story) && <button onClick={view.run} className={`${step === "done" ? `${btn.secondary} h-14` : "inline-flex h-14 items-center justify-center rounded-lg bg-mark font-semibold text-on-mark transition-transform active:scale-[0.98]"} mt-6 w-full px-9 text-lg sm:w-auto`}>{view.button}</button>}
            {step === "done" && !finalWeek && !plan.behind && unseen > 0 && (
              <button onClick={() => (locked ? join() : lesson ? open(lessonConfig(path.current, at)) : learn(lessonOf(LEARN_SIZE)))} className="mt-3 block h-9 text-left underline underline-offset-4">{lesson ? "Do the next lesson anyway" : "Learn 12 more anyway"}</button>
            )}
          </div>
          {story ? <Meeting place={story.at} left={two[0]} right={two[1]} now={null} className="hidden border-[6px] border-white lg:block" /> : sample.length === 3 && (
            <div aria-hidden className="hidden justify-center lg:flex">
              {sample.map((w, i) => (
                <div key={w.id} className={`flex h-56 w-36 shrink-0 flex-col rounded-xl p-4 text-surface shadow-[0_6px_18px_rgba(0,0,0,0.22)] ${FILL[w.art]} ${["-rotate-6", "z-10 -mx-2 -translate-y-3", "rotate-6"][i]}`}>
                  <p className="font-serif text-xl">{w.art}</p>
                  <p className={`mt-auto font-serif font-medium leading-tight ${w.word.length > 7 ? "text-xl" : "text-3xl"}`}>{w.word}</p>
                  <div className="mt-2 min-h-14 [&_.text-muted]:text-inherit"><Meaning w={w} className="text-lg" /></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="mt-10 grid items-start gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-10">
          <section aria-label="Today's plan">
            <h2 className="mb-3 text-3xl font-bold">Your plan for today</h2>
            <ol className="grid gap-2.5 sm:grid-cols-3">
              <Part n={1} title="Review" text={due.length ? `${Math.min(due.length, plan.left)} words waiting` : "Nothing is waiting"} done={plan.left === 0} />
              <Part n={2} title={real || lesson ? "Lesson" : "New words"} text={didLesson || (step !== "learn" && left === 0) ? "Done for today" : plan.behind ? "Waits until the reviews are done" : lesson ? lesson.title : `${fresh.length} words`} done={didLesson || (!plan.behind && left === 0 && newToday > 0)} />
              <Part n={3} title="Use it" text={set ? `Read: ${set.s.title}` : audio ? `Listen: ${audio.s.title}` : "Speak or write"} href={set ? `/lesen/${set.t.slug}/${set.s.slug}` : audio ? `/${audio.id}` : "/sprechen"} />
            </ol>
          </section>
          <section>
            <h2 className="mb-2 text-3xl font-bold">More to do</h2>
            <ul className="divide-y divide-line">
              <Row href={`/learn/${path.current}`} kind="Your course" title={`Stage ${inLevel(path.current)}: ${getStage(path.current)!.title}`} meta={`${here.count} / ${here.total}`} />
              {stubborn.length > 0 && <Row onClick={() => open({ title: "Stubborn words", mode: "stubborn", words: stubborn.slice(0, 6), pool: ALL_WORDS })} kind="Extra help" title="Words you keep forgetting" meta={String(stubborn.length)} />}
              {unsure.length > 0 && !finalWeek && <Row onClick={() => open({ title: "Quick check", mode: "check", words: unsure, pool: a1 ? course : TOPIC_WORDS })} kind="Quick check" title="Skip words you already know" meta={`${unsure.length} cards`} />}
              {topics.length > 0 && <Row href={`/vocab/${topics[0].id}`} kind="Word topic" title={topics[0].title} meta={`${topics[0].words.filter((w) => isKnown(p, w.id)).length} / ${topics[0].words.length} known`} />}
              {set && <Row href={`/lesen/${set.t.slug}/${set.s.slug}`} kind="Reading (Lesen)" title={set.s.title} meta={best[set.id] === undefined ? `Teil ${set.t.number}` : `Best ${best[set.id]} / ${set.s.questions.length}`} />}
              {audio && <Row href={`/${audio.id}`} kind="Listening (Hören)" title={audio.s.title} meta={best[audio.id] === undefined ? `Teil ${audio.t.number}` : `Best ${best[audio.id]} / ${audio.s.questions.length}`} />}
              <Row href="/exam" kind={level.exam} title={a1 ? "The four parts of the exam" : "Practice exam and the four parts"} meta="" />
              {kapitel && <Row href={`/class/${kapitel.id}`} kind="Class" title={kapitel.title} meta={`${kapitel.words.filter((w) => isKnown(p, w.id)).length} / ${kapitel.words.length} known`} />}
            </ul>
          </section>
          </div>
          <div className="space-y-5"><WeekPanel /><ExamPanel days={days} unseen={unseen} newToday={newToday} pace={pace} /></div>
        </div>

        <section className="mt-12">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="text-3xl font-bold">Your card box</h2>
            <p className="tabular-nums text-muted">{met.length === 0 ? "Fills up as you learn" : `${met.length} ${met.length === 1 ? "card" : "cards"}`}</p>
          </div>
          <Karteikasten words={met} />
        </section>
        <p className="mt-8 text-sm text-muted">{me ? "Your progress is saved in your account" : <>Your progress is only on this device. <Link href="/join" className="underline underline-offset-4 hover:text-ink">Create a free account</Link> to keep it safe and learn with others.</>}</p>
      </div>
      {node}
    </>
  );
}

function Part({ n, title, text, done = false, href }: { n: number; title: string; text: string; done?: boolean; href?: string }) {
  const inside = <><span aria-hidden className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-sign text-lg font-bold ${done ? "bg-good text-surface" : "bg-tint"}`}>{done ? <Check size={20} strokeWidth={3} /> : n}</span><span className="min-w-0"><span className="block font-sign text-xl font-bold leading-snug">{title}{done && <span className="sr-only"> (done)</span>}</span><span className="block leading-snug text-muted">{text}</span></span></>;
  const cls = `${panel} flex h-full items-start gap-3 p-4`;
  return <li>{href ? <Link href={href} className={`${cls} transition-colors hover:bg-tint`}>{inside}</Link> : <div className={cls}>{inside}</div>}</li>;
}

/** The habit: days this week. A missed day takes nothing away. */
function WeekPanel() {
  const w = useWeek(), m = minutes.use(), me = useMe(), aim = answersFor(Number(m || 10));
  return (
    <section aria-label="This week" className={`${panel} p-6`}>
      <p className="font-sign text-3xl font-bold leading-tight"><span className="text-7xl font-extrabold leading-none tabular-nums">{w.days}</span> {w.days === 1 ? "day" : "days"} this week</p>
      <ol className="mt-4 grid grid-cols-7 gap-1.5">
        {w.list.map((d) => <li key={d.name} className="text-center text-sm"><span aria-hidden className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full border-2 ${d.n > 0 ? "border-ink bg-ink text-paper" : d.planned ? "border-ink/50" : "border-line"}`}>{d.n > 0 && <Check size={16} strokeWidth={3} />}</span><span aria-hidden className={d.today ? "font-bold" : "text-muted"}>{d.name.slice(0, 2)}</span><span className="sr-only">{d.name}: {d.n > 0 ? "practised" : d.planned ? "planned" : "free"}</span></li>)}
      </ol>
      <p className="mt-4 flex justify-between text-sm"><span className="text-muted">Answers today</span><span className="tabular-nums">{w.today} / {aim}</span></p>
      <Bar value={Math.min(w.today, aim)} total={aim} className="mt-2 h-2.5!" />
      <p className="mt-3 text-sm text-muted">{m ? `Your goal: about ${m} minutes${w.planned ? `, ${w.planned} days a week` : ""}. ` : ""}<Link href={me ? (m ? "/profile" : "/welcome") : "/join"} className="underline underline-offset-4 hover:text-ink">{m ? "Your profile" : "Make your own plan"}</Link></p>
    </section>
  );
}

function ExamPanel({ days, unseen, newToday, pace }: { days: number | null; unseen: number; newToday: number; pace: number }) {
  const exam = useExamDate(), over = useExamOver();
  const perWeek = learnDays.use().length || 7;
  const more = days === null ? 0 : Math.round(reachable((pace * perWeek) / 7, days, newToday, unseen));
  const about = more > 50 ? Math.round(more / 10) * 10 : more;
  const finalWeek = days !== null && days > 0 && days <= FINAL_WEEK;
  return (
    <section aria-label="Exam plan" className={`${panel} p-6`}>
      <div>
          {over ? <p className="font-sign text-3xl font-bold leading-tight">No exam date</p> : <p className="font-sign text-3xl font-bold leading-tight"><span className="text-7xl font-extrabold leading-none tabular-nums">{days ?? " "}</span> {days === 1 ? "day" : "days"} left</p>}
        <label className="mt-4 block text-sm text-muted">Exam date
          <input type="date" value={over ? "" : exam} onChange={(e) => e.target.value && setExamDate(e.target.value)} className="mt-1 h-12 w-full rounded-lg border-2 border-line bg-paper px-3 text-base text-ink" />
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
            <select value={pace} onChange={(e) => setPace(Number(e.target.value))} className="h-11 rounded-lg border-2 border-line bg-paper px-2.5 tabular-nums">
              {PACES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          {over ? pace >= 25 && <p className="mt-2 text-sm leading-relaxed text-muted">Reviews add up, so choose less if you fall behind</p> : <p className="mt-2 text-sm leading-relaxed text-muted">
            At this pace you meet about <span className="font-medium tabular-nums text-ink">{about}</span> more words before the exam, the most useful first{pace >= 25 ? ". Reviews add up, so choose less if you fall behind" : ""}
          </p>}
        </>
      ) : null}
      {!finalWeek && (
        <div className="mt-5">
          <p className="flex justify-between text-sm"><span className="text-muted">New words today</span><span className="tabular-nums">{newToday} / {pace}</span></p>
          <Bar value={Math.min(newToday, pace)} total={pace} className="mt-2 h-2.5!" />
        </div>
      )}
    </section>
  );
}

function Row({ href, onClick, kind, title, meta }: { href?: string; onClick?: () => void; kind: string; title: string; meta: string }) {
  const cls = "flex group min-h-19 w-full items-center gap-4 py-3.5 text-left";
  const inside = (
    <>
      <span className="min-w-0 flex-1"><span className="block font-sign text-xl font-bold leading-snug underline-offset-4 group-hover:underline">{title}</span><span className="block text-muted">{kind}</span></span>
      <span className="shrink-0 tabular-nums text-muted">{meta}</span>
      <ChevronRight size={20} strokeWidth={2} className="shrink-0 text-muted" aria-hidden />
    </>
  );
  return <li>{href ? <Link href={href} className={cls}>{inside}</Link> : <button onClick={onClick} className={cls}>{inside}</button>}</li>;
}
