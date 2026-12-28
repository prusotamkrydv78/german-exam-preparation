"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { ALL_WORDS } from "@/data/allWords";
import { LESSONS } from "@/data/lessons";
import { getLevel, inLevel } from "@/data/levels";
import { useDays } from "@/lib/activity";
import { useApi } from "@/lib/client";
import { useLevel } from "@/lib/level";
import { useMe } from "@/lib/me";
import { useDone, usePath, useTrip } from "@/lib/path";
import { GOALS, goal, learnDays, minutes, monday, useToday } from "@/lib/plan";
import { readiness } from "@/lib/ready";
import { useAllBest } from "@/lib/scores";
import { isKnown, isStarted, useProgress } from "@/lib/vocabProgress";
import Scene from "./Scene";
import { Two } from "./session/lesson";
import { SaveNudge } from "./Guest";
import { btn } from "./ui";

const WEEKS = 18;
const TEXT = { new: "Not started", practise: "Keep practising", good: "Good level" } as const;
const date = (d: number, o: Intl.DateTimeFormatOptions) => new Date(d * 86_400_000).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });

export default function Profile() {
  const me = useMe(), id = useLevel(), level = getLevel(id), p = useProgress(), best = useAllBest(), done = useDone(), trip = useTrip(), path = usePath();
  const m = minutes.use(), why = goal.use(), plan = learnDays.use();
  const known = ALL_WORDS.filter((w) => isKnown(p, w.id)).length, met = ALL_WORDS.filter((w) => isStarted(p, w.id)).length;
  const lessons = Object.keys(LESSONS).flatMap((n) => LESSONS[Number(n)].flatMap((l, i) => (done[`${n}-l${i + 1}`] ? [l] : [])));
  const stages = level.stages.flatMap((s, i) => { const st = path.state(level.base + i + 1); return st.count === st.total ? [s] : []; });
  return (
    <>
      <section className="relative overflow-hidden bg-[var(--scene-sky)]">
        <div className="absolute inset-x-0 bottom-0"><Scene at={trip} from="Hallo" to={level.name} label={`${Math.round(trip * 100)} percent of ${level.name} done`} className="h-40 sm:aspect-[16/4.6] sm:h-auto" /></div>
        <div className="relative z-10 mx-auto max-w-5xl px-4 pb-48 pt-7 sm:px-8 sm:pb-[max(12rem,20vw)] sm:pt-10">
          <h1 className="text-5xl font-extrabold leading-none sm:text-6xl">{me ? me.name : "Your profile"}</h1>
          <p className="mt-3 text-lg leading-snug">{level.name}, stage {inLevel(path.current)}{why && `. ${GOALS[why]}`}</p>
          <p className="text-lg leading-snug">{m ? `${m} minutes a day, ${plan.length || 7} days a week` : "No plan yet"}</p>
          {me && <Link href="/welcome?next=/profile" className={`${btn.secondary} mt-5`}>{m ? "Change your plan" : "Make your plan"}</Link>}
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-8">
        <SaveNudge next="/profile" text="Keep your progress and get your own plan" />
        <dl className="grid grid-cols-3 gap-4">
          {[[known, known === 1 ? "word known" : "words known"], [met, "words met"], [lessons.length + stages.length, "lessons and stages done"]].map(([n, t]) => <div key={t} className="flex flex-col-reverse justify-end"><dt className="leading-snug text-muted">{t}</dt><dd className="font-sign text-5xl font-extrabold leading-none tabular-nums sm:text-7xl">{n}</dd></div>)}
        </dl>
        <History signedIn={!!me} />
        <div className="mt-12 grid gap-x-14 gap-y-12 lg:grid-cols-2">
          <section>
            <h2 className="text-3xl font-bold">What you can do now</h2>
            {lessons.length + stages.length === 0 ? <p className="mt-3 text-lg text-muted">After your first lesson you see it here</p> : (
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {stages.map((s) => <li key={s.title} className="flex gap-3 py-3 text-lg"><Tick />{s.can}</li>)}
                {lessons.flatMap((l) => l.can).map((c) => <li key={c[0]} className="flex gap-3 py-3"><Tick /><Two t={c} className="text-lg" /></li>)}
              </ul>
            )}
          </section>
          <section>
            <h2 className="text-3xl font-bold">The four parts of the exam</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {readiness(best, done, id).map((r) => <li key={r.name}><Link href={r.next} className="group flex min-h-16 items-center justify-between gap-4 py-3"><span><span lang="de" className="block font-serif text-2xl font-medium underline-offset-4 group-hover:underline">{r.name}</span><span className="block text-muted">{r.text}</span></span><span className={r.level === "good" ? "font-medium text-good" : r.level === "new" ? "text-muted" : "font-medium"}>{TEXT[r.level]}</span></Link></li>)}
            </ul>
          </section>
        </div>
        <p className="mt-12 flex flex-wrap gap-x-6 border-t border-line pt-3"><Link href="/account" className="flex h-11 items-center underline underline-offset-4">Account and password</Link><Link href="/settings" className="flex h-11 items-center underline underline-offset-4">Settings</Link></p>
      </div>
    </>
  );
}
const Tick = () => <Check size={22} strokeWidth={2.5} className="mt-0.5 shrink-0 text-good" aria-hidden />;

/** Every day of the last months. The account has all devices; this device has the newest answers. */
function History({ signedIn }: { signedIn: boolean }) {
  const today = useToday(), here = useDays(), { data } = useApi<{ days: { d: number; n: number }[] }>(signedIn ? "me/days" : null);
  const all: Record<number, number> = { ...here };
  for (const x of data?.days ?? []) all[x.d] = Math.max(all[x.d] ?? 0, x.n);
  if (today === null) return <div className="mt-12 h-72" />;
  const now = monday(today), first = now - (WEEKS - 1) * 7;
  const sum = (from: number) => Array.from({ length: 7 }, (_, i) => all[from + i] ?? 0);
  const week = sum(now), before = sum(now - 7), days = (w: number[]) => w.filter(Boolean).length, answers = (w: number[]) => w.reduce((a, b) => a + b, 0);
  const total = Array.from({ length: WEEKS * 7 }, (_, i) => all[first + i] ?? 0).filter(Boolean).length;
  const tone = (n: number) => (!n ? "bg-tint" : n < 20 ? "bg-good/35" : n < 60 ? "bg-good/65" : "bg-good");
  return (
    <section className="mt-12">
      <h2 className="text-3xl font-bold">Your learning days</h2>
      <p className="mt-1.5 text-lg">{days(week)} {days(week) === 1 ? "day" : "days"} and {answers(week)} answers this week. Last week: {days(before)} {days(before) === 1 ? "day" : "days"}, {answers(before)} answers</p>
      <div role="img" aria-label={`Practised on ${total} days in the last ${WEEKS} weeks`} className="mt-5 grid max-w-2xl auto-cols-[minmax(0,1fr)] grid-flow-col grid-rows-[repeat(7,minmax(0,1fr))_1.5rem] gap-1 sm:gap-1.5">
        {Array.from({ length: WEEKS }, (_, w) => first + w * 7).flatMap((mon, w) => [
          ...Array.from({ length: 7 }, (_, i) => mon + i).map((d) => <span key={d} title={d > today ? undefined : `${date(d, { day: "numeric", month: "short" })}: ${all[d] ?? 0} answers`} className={`aspect-square rounded-[4px] ${d > today ? "" : tone(all[d] ?? 0)} ${d === today ? "outline-2 outline-offset-1 outline-ink" : ""}`} />),
          <span key={`m${mon}`} className="overflow-visible whitespace-nowrap text-xs text-muted">{w < WEEKS - 1 && (w === 0 ? date(mon, { month: "short" }) === date(mon + 14, { month: "short" }) : date(mon, { month: "short" }) !== date(mon - 7, { month: "short" })) ? date(mon, { month: "short" }) : ""}</span>,
        ])}
      </div>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted">No answers{[0, 1, 30, 90].map((n) => <span key={n} aria-hidden className={`h-3.5 w-3.5 rounded-[4px] ${tone(n)}`} />)}60 or more a day</p>
    </section>
  );
}
