"use client";

// Pages for visitors: real parts of the course, without an account.
import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { A1_STAGES } from "@/data/a1";
import { LESSONS } from "@/data/lessons";
import { getLevel, type LevelId } from "@/data/levels";
import { levelWords } from "@/data/path";
import { label, type Word } from "@/data/vocab";
import { countActivity } from "@/lib/activity";
import { sayWord } from "@/lib/audio";
import { safeNext, useQuery } from "@/lib/client";
import { setLevel } from "@/lib/level";
import { useDone } from "@/lib/path";
import { useMe } from "@/lib/me";
import { SITE } from "@/lib/site";
import { shuffle } from "@/lib/speak";
import { createStore } from "@/lib/store";
import { SaveNudge } from "./Guest";
import { genderText } from "./IndexCard";
import { useMeaning } from "./Meaning";
import { Meeting } from "./People";
import Quiz from "./Quiz";
import { Two, lessonConfig } from "./session/lesson";
import { useSession } from "./session/Session";
import { btn } from "./ui";

function Shell({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const me = useMe();
  return (
    <div className="bare">
      <header className="bg-[var(--scene-sky)]">
        <div className="mx-auto max-w-3xl px-4 pb-8 sm:pb-10">
          <div className="flex h-16 items-center justify-between"><Link href="/" className="font-sign text-lg font-bold">{SITE}</Link>{!me && <Link href="/login" className="flex h-11 items-center font-medium underline-offset-4 hover:underline">Log in</Link>}</div>
          <h1 className="mt-4 text-5xl font-extrabold leading-none text-balance sm:text-6xl">{title}</h1>
          {note && <p className="mt-3 max-w-[42ch] text-xl leading-snug">{note}</p>}
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 pt-7">{children}</div>
    </div>
  );
}

/* ---------- The first lesson ---------- */
export function TryLesson() {
  const { open, node } = useSession();
  const l = LESSONS[101][0], done = !!useDone()["101-l1"];
  return (
    <Shell title={done ? "You said it in German" : "Your first German lesson"} note={done ? "Lesson 1 is finished. In the next one, Anil and Maya tell where they come from" : "Anil and Maya meet at a German course. In about 10 minutes you can introduce yourself"}>
      <Meeting place={l.at} left="Anil" right="Maya" now={null} />
      <ul className="mt-5 divide-y divide-line border-y border-line">{l.can.map((c) => <li key={c[0]} className="py-3"><Two t={c} className="text-lg" /></li>)}</ul>
      {done && <SaveNudge next="/learn/101" text="Go on with lesson 2" />}
      <button onClick={() => { setLevel("a1"); open(lessonConfig(101, 0)); }} className={`${done ? `${btn.secondary} h-14` : btn.go} mt-6 w-full`}>{done ? "Do lesson 1 again" : "Start lesson 1"}</button>
      <p className="mt-3 text-center text-muted">{done ? <Link href="/" className="underline underline-offset-4">Go to Today</Link> : "Turn the sound on"}</p>
      {node}
    </Shell>
  );
}

/* ---------- A1 or A2? One question from ten stages of A1 ---------- */
const CHECK = [0, 1, 2, 3, 4, 5, 7, 9, 10, 11].map((s) => A1_STAGES[s].grammar.q[s % 3]);
const PASS = 8;
export const TryLevel = () => <Suspense><LevelCheck /></Suspense>;
function LevelCheck() {
  const router = useRouter(), after = useQuery("next");
  const take = (l: LevelId) => { setLevel(l); router.push(after ? safeNext(after) : l === "a1" ? "/try/lesson" : "/"); };
  return (
    <Shell title="A1 or A2?" note="10 questions, from very easy to the end of A1. Guess if you don't know">
      <Quiz q={CHECK} onAll={() => {}} end={(right, again) => {
        const l: LevelId = right >= PASS ? "a2" : "a1", other = l === "a1" ? "a2" : "a1";
        return (
          <>
            <h2 className="mt-3 text-3xl font-bold">Start with {getLevel(l).name}</h2>
            <p className="mt-2 text-lg leading-snug">{l === "a2" ? "You know the basic grammar of A1. The course goes on from there." : right > 4 ? "You know something already, so the first stages will be quick." : "The course begins with Hallo, so nothing is missing."}</p>
            <button onClick={() => take(l)} className={`${btn.go} mt-6 w-full sm:w-auto`}>{after ? `Take ${getLevel(l).name}` : `Start ${getLevel(l).name}`}</button>
            <div className="mt-4 flex flex-wrap gap-x-6"><button onClick={() => take(other)} className="h-11 underline underline-offset-4">Take {getLevel(other).name} instead</button><button onClick={again} className="h-11 underline underline-offset-4">Answer again</button></div>
            <p className="mt-3 text-sm text-muted">This checks only grammar, not listening or speaking. It is not an official test.</p>
          </>
        );
      }} />
    </Shell>
  );
}

/* ---------- der, die or das: one minute ---------- */
const ART = [["der", "bg-der"], ["die", "bg-die"], ["das", "bg-das"]] as const;
const SECONDS = 60;
const best = createStore<number>("a2prep:artikel", 0, (raw) => Number(raw) || 0);
const nouns = () => shuffle(levelWords("a1").filter((w) => ["der", "die", "das"].includes(w.art)));

/** One noun and three buttons in the colours of the course. The answer turns the card into the right colour. */
export function ArticleCard({ w, picked, onPick }: { w: Word; picked: string | null; onPick: (a: string) => void }) {
  const meaning = useMeaning(), fill = ART.find(([a]) => a === w.art)![1];
  return (
    <div>
      <div className={`flex min-h-48 flex-col justify-end rounded-xl p-6 transition-colors ${picked ? `${fill} text-surface` : "bg-ink text-paper dark:bg-surface dark:text-ink"}`} aria-live="polite">
        <p lang="de" className="font-serif text-2xl font-medium">{picked ? w.art : "?"}</p>
        <p lang="de" className={`break-words font-serif font-medium leading-none ${w.word.length > 11 ? "text-3xl sm:text-5xl" : w.word.length > 7 ? "text-5xl sm:text-6xl" : "text-6xl"}`}>{w.word}</p>
        <p className="mt-2 text-lg">{meaning(w).main}{picked && <span className="font-semibold">{picked === w.art ? ". Richtig" : `. Not ${picked}`}</span>}</p>
      </div>
      <div role="group" aria-label="Article" className="mt-3 grid grid-cols-3 gap-2.5">{ART.map(([a, c]) => <button key={a} lang="de" disabled={!!picked} onClick={() => onPick(a)} className={`h-16 rounded-lg font-serif text-2xl font-medium text-surface transition-[opacity,transform] active:scale-[0.97] ${c} ${picked && a !== w.art ? "opacity-30" : ""}`}>{a}</button>)}</div>
    </div>
  );
}

export function TryArtikel() {
  const [cards, setCards] = useState<Word[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<Word[]>([]);
  const [left, setLeft] = useState(0);
  const [phase, setPhase] = useState<"start" | "play" | "end">("start");
  const [copied, setCopied] = useState(false);
  const top = best.use(), asked = right + missed.length;

  useEffect(() => {
    if (phase !== "play") return;
    const until = Date.now() + SECONDS * 1000;
    const t = setInterval(() => { const s = Math.ceil((until - Date.now()) / 1000); setLeft(Math.max(0, s)); if (s <= 0) setPhase("end"); }, 250);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (!picked || phase !== "play") return;
    const t = setTimeout(() => { setPicked(null); setI((n) => n + 1); }, picked === cards[i].art ? 450 : 1300); // longer to look at a mistake
    return () => clearTimeout(t);
  }, [picked, phase, cards, i]);

  const start = () => { setCards(nouns()); setI(0); setPicked(null); setRight(0); setMissed([]); setLeft(SECONDS); setCopied(false); setPhase("play"); };
  const pick = (a: string) => {
    const w = cards[i];
    setPicked(a);
    countActivity();
    if (a === w.art) { setRight(right + 1); if (right + 1 > top) best.set(right + 1); } else setMissed([...missed, w]);
  };
  const share = async () => {
    const text = `der, die or das? I got ${right} right in one minute. And you?`, url = `${location.origin}/try/artikel`;
    try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); } } catch { /* closed without sharing */ }
  };
  return (
    <Shell title="der, die or das?" note={phase === "start" ? "How many German nouns can you get right in one minute?" : undefined}>
      {phase === "start" && <><button onClick={start} className={`${btn.go} w-full`}>Start the minute</button><p className="mt-4 text-center text-muted">{top > 0 ? `Your best: ${top}` : "Every noun is from the A1 course"}</p></>}
      {phase === "play" && cards[i] && (
        <>
          <div className="mb-3 flex items-baseline justify-between text-lg font-semibold tabular-nums"><span>{right} right</span><span role="timer">{left} s</span></div>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-tint" aria-hidden><div className="h-full origin-left bg-ink" style={{ transform: `scaleX(${left / SECONDS})` }} /></div>
          <ArticleCard w={cards[i]} picked={picked} onPick={pick} />
        </>
      )}
      {phase === "end" && (
        <div role="status">
          <p className="font-sign text-8xl font-extrabold leading-none tabular-nums">{right}</p>
          <p className="mt-2 text-xl">right in one minute{asked > right && `, ${missed.length} missed`}{right > 0 && right >= top && ". Your best so far"}</p>
          <div className="mt-6 flex flex-wrap gap-3"><button onClick={start} className={btn.go}>Play again</button><button onClick={() => void share()} className={`${btn.secondary} h-14`}>{copied ? "Copied" : "Ask a friend"}</button></div>
          {missed.length > 0 && <><h2 className="mt-8 text-2xl font-bold">Look at these again</h2><ul className="mt-2 divide-y divide-line">{missed.map((w) => <li key={w.id}><button onClick={() => void sayWord(w)} className={`min-h-12 w-full text-left font-serif text-xl font-medium ${genderText(w)}`} lang="de">{label(w)}</button></li>)}</ul></>}
          <SaveNudge next="/" text="Learn the article with every word, step by step" />
        </div>
      )}
    </Shell>
  );
}
