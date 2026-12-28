"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";
import { getLevel, type LevelId } from "@/data/levels";
import { safeNext, useQuery } from "@/lib/client";
import { setExamDate, setPace, useDaysLeft, useExamDate, useExamOver } from "@/lib/examDate";
import { setLevel, useChosen, useLevel } from "@/lib/level";
import { useMe } from "@/lib/me";
import { DAY_NAMES, GOALS, MINUTES, answersFor, forecast, goal, learnDays, minutes, paceFor, useToday, type Goal } from "@/lib/plan";
import { usePath } from "@/lib/path";
import { useProgress } from "@/lib/vocabProgress";
import Scene from "./Scene";
import { btn } from "./ui";

// Five short questions after joining, one on each screen. Every answer is saved at once,
// so leaving in the middle or skipping loses nothing. ?q= is the question, so the phone's back button works.
const LAST = 6;
const HOW_LONG: Record<number, string> = { 5: "A few words between other things", 10: "One lesson, or your reviews", 20: "A lesson and your reviews" };

export default function Welcome() {
  const q = Math.min(LAST, Math.max(1, Number(useQuery("q")) || 1)), next = safeNext(useQuery("next"));
  const router = useRouter(), me = useMe();
  const to = (n: number) => `/welcome?q=${n}&next=${encodeURIComponent(next)}`;
  const go = () => { router.push(to(q + 1)); window.scrollTo(0, 0); };
  const screens: Record<number, ReactNode> = { 1: <Why go={go} />, 2: <Know go={go} check={`/try/level?next=${encodeURIComponent(to(3))}`} />, 3: <Exam go={go} />, 4: <Long go={go} />, 5: <Days go={go} />, 6: <Plan next={next} /> };
  return (
    <div className="bare -mb-12 min-h-[85dvh]">
      <header className="bg-[var(--scene-sky)]">
        <div className="mx-auto flex h-16 max-w-2xl items-center gap-3 px-4">
          {q > 1 ? <Link href={to(q - 1)} aria-label="Back" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface/50"><ChevronLeft size={24} strokeWidth={2} aria-hidden /></Link> : <span className="font-sign text-lg font-bold">{me ? `Hallo ${me.name}!` : "Your plan"}</span>}
          <span className="ml-auto font-medium tabular-nums">{q < LAST ? `Question ${q} of ${LAST - 1}` : "Your plan"}</span>
        </div>
      </header>
      <div key={q} className="rise mx-auto max-w-2xl px-4 pb-10 pt-8 sm:pt-14">
        {screens[q]}
        {q < LAST && <div className="mt-8 flex items-center justify-between"><Link href={next} className="flex h-11 items-center text-muted underline underline-offset-4">Skip the questions</Link>{q !== 5 && <button onClick={go} className="h-11 font-medium underline underline-offset-4">Next</button>}</div>}
      </div>
    </div>
  );
}

const Title = ({ children, note }: { children: ReactNode; note?: string }) => <div className="mb-7"><h1 className="text-4xl font-extrabold leading-none text-balance sm:text-5xl">{children}</h1>{note && <p className="mt-3 text-lg leading-snug text-muted">{note}</p>}</div>;
function Choice({ on, onClick, title, text }: { on: boolean; onClick: () => void; title: string; text?: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={`flex min-h-16 w-full items-center gap-4 rounded-xl border-2 px-5 py-3 text-left transition-colors ${on ? "border-ink bg-mark-soft" : "border-line bg-surface hover:bg-tint"}`}>
      <span className="flex-1"><span className="block font-sign text-xl font-bold leading-snug">{title}</span>{text && <span className="block text-muted">{text}</span>}</span>
      {on && <Check size={24} strokeWidth={2.5} aria-hidden />}
    </button>
  );
}

function Why({ go }: { go: () => void }) {
  const v = goal.use();
  return <><Title>Why do you learn German?</Title><div className="space-y-2.5">{(Object.keys(GOALS) as Goal[]).map((g) => <Choice key={g} on={v === g} onClick={() => { goal.set(g); go(); }} title={GOALS[g]} />)}</div></>;
}

function Know({ go, check }: { go: () => void; check: string }) {
  const router = useRouter(), level = useLevel(), chosen = useChosen();
  const pick = (l: LevelId) => { setLevel(l); go(); };
  return (
    <>
      <Title note="You can change the level at any time">How much German do you know?</Title>
      <div className="space-y-2.5">
        <Choice on={!!chosen && level === "a1"} onClick={() => pick("a1")} title="Nothing, or a few words" text="You start with A1" />
        <Choice on={!!chosen && level === "a2"} onClick={() => pick("a2")} title="I finished A1" text="You start with A2" />
        <Choice on={false} onClick={() => router.push(check)} title="I'm not sure" text="10 short questions tell you" />
      </div>
    </>
  );
}

function Exam({ go }: { go: () => void }) {
  const date = useExamDate(), over = useExamOver(), level = getLevel(useLevel());
  return (
    <>
      <Title note={`For ${level.name} the exam is called ${level.exam}`}>Do you have an exam date?</Title>
      <label className="block rounded-xl border-2 border-line bg-surface p-5"><span className="font-sign text-xl font-bold">Yes, on this day</span>
        <input type="date" aria-label="Exam date" value={over ? "" : date} onChange={(e) => e.target.value && setExamDate(e.target.value)} className="mt-3 h-14 w-full rounded-lg border-2 border-line bg-paper px-4 text-lg" />
      </label>
      {!over && <button onClick={go} className={`${btn.go} mt-3 w-full`}>Continue</button>}
      <div className="mt-2.5"><Choice on={false} onClick={() => { if (date) setExamDate(""); go(); }} title="Not yet" text="You can add it later on Today" /></div>
    </>
  );
}

function Long({ go }: { go: () => void }) {
  const v = minutes.use();
  return (
    <>
      <Title note="Small and often works better than long and rare">How long can you learn on a normal day?</Title>
      <div className="space-y-2.5">{MINUTES.map((m) => <Choice key={m} on={v === String(m)} onClick={() => { minutes.set(String(m)); setPace(paceFor(m)); go(); }} title={`${m} minutes`} text={HOW_LONG[m]} />)}</div>
    </>
  );
}

function Days({ go }: { go: () => void }) {
  const v = learnDays.use() || "123456"; // Saturday is the free day in Nepal, but many learn then: only a suggestion
  const flip = (d: string) => { const n = v.includes(d) ? v.replace(d, "") : [...v, d].sort().join(""); if (n) learnDays.set(n); };
  return (
    <>
      <Title note="On the other days nothing is expected. Extra days are welcome">On which days?</Title>
      <div className="space-y-2">
        {DAY_NAMES.map((name, i) => { const d = String(i + 1), on = v.includes(d); return (
          <button key={name} onClick={() => flip(d)} aria-pressed={on} className={`flex min-h-13 w-full items-center justify-between rounded-xl border-2 px-5 font-sign text-lg font-bold transition-colors ${on ? "border-ink bg-mark-soft" : "border-line bg-surface text-muted hover:bg-tint"}`}>{name}{on && <Check size={22} strokeWidth={2.5} aria-hidden />}</button>
        ); })}
      </div>
      <button onClick={() => { learnDays.set(v); go(); }} className={`${btn.go} mt-6 w-full`}>See my plan</button>
    </>
  );
}

function Plan({ next }: { next: string }) {
  const id = useLevel(), level = getLevel(id), p = useProgress(), path = usePath(), left = useDaysLeft(), over = useExamOver(), today = useToday();
  const m = Number(minutes.use() || 10), days = learnDays.use() || "1234567", why = goal.use();
  const f = forecast(id, p, paceFor(m), days.length, over ? 0 : left ?? 0);
  const end = today === null ? "" : new Date((today + f.weeks * 7) * 86_400_000).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const rows: [string, string][] = [
    ["You start with", `${level.name}, stage ${path.current - level.base}: ${level.stages[path.current - level.base - 1].title}`],
    ["On a learning day", `About ${m} minutes: first your reviews, then something new. That is about ${answersFor(m)} answers`],
    ["Your days", days.length === 7 ? "Every day" : [...days].map((d) => DAY_NAMES[Number(d) - 1]).join(", ")],
    ["The words of the course", f.left ? `${f.left} new words, in about ${f.weeks} ${f.weeks === 1 ? "week" : "weeks"} (${end})` : "You have met all of them"],
    ...(!over && left !== null ? [["Your exam", `In ${left} days. ${f.inTime ? "That fits your plan" : m < 20 ? "That is not enough time for all words. More minutes or days help, and the most useful words come first" : "That is not enough time for all words, so the most useful ones come first"}`] as [string, string]] : []),
  ];
  return (
    <>
      <Title note={why ? `Your goal: ${GOALS[why].toLowerCase().replace("germany", "Germany").replace("ausbildung", "Ausbildung")}` : undefined}>This is your plan</Title>
      <Scene at={0.08} from="Hallo" to={level.name} className="aspect-[16/6] rounded-xl" />
      <dl className="mt-6 divide-y divide-line border-y border-line">{rows.map(([k, v]) => <div key={k} className="grid gap-x-6 py-4 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{k}</dt><dd className="text-lg font-medium leading-snug">{v}</dd></div>)}</dl>
      <Link href={next} className={`${btn.go} mt-7 w-full`}>Start learning</Link>
      <p className="mt-3 text-center text-sm text-muted">You can change it in your profile</p>
    </>
  );
}
