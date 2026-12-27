"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpenText, Check, ChevronRight, Languages, MessageCircle, PenLine, Shapes } from "lucide-react";
import type { Stage } from "@/data/course";
import { grammarNe } from "@/data/grammar.ne";
import { getLevel, getStage, inLevel, levelOf } from "@/data/levels";
import { levelWords, stageWords, topicOf } from "@/data/path";
import { setLevel, useLevel } from "@/lib/level";
import { api } from "@/lib/api";
import { countActivity } from "@/lib/activity";
import { DRAFT_MAX, setDraft, useDrafts } from "@/lib/drafts";
import { useMe } from "@/lib/me";
import { lang } from "@/lib/settings";
import { finish, usePath } from "@/lib/path";
import { countWords, lengthOf } from "@/lib/writing";
import { isStarted, useProgress } from "@/lib/vocabProgress";
import { useRouter } from "next/navigation";
import { LESSONS } from "@/data/lessons";
import { useSession } from "./session/Session";
import { lessonConfig } from "./session/lesson";
import { Area, Form } from "./social";
import Recorder from "./Recorder";
import Sample from "./Sample";
import WritingCheck from "./WritingCheck";
import { Bar, btn, panel } from "./ui";

const Dot = ({ done, n }: { done: boolean; n?: ReactNode }) => (
  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-medium tabular-nums ${done ? "bg-good-soft text-good" : "bg-tint text-muted"}`}>{done ? <Check size={18} strokeWidth={2} aria-label="Done" /> : n}</span>
);

export function StageList() {
  const { current, state } = usePath();
  const { base, stages } = getLevel(useLevel());
  return (
    <ol className={`${panel} grid divide-y divide-line overflow-hidden`}>
      {stages.map((s, i) => {
        const n = base + i + 1, st = state(n), here = current === n;
        return (
          <li key={s.title} className={here ? "bg-mark-soft" : ""}>
            <Link href={`/learn/${n}`} className={`flex min-h-16 items-center gap-4 px-4 py-2.5 transition-colors sm:px-5 ${here ? "" : "hover:bg-tint"}`}>
              <Dot done={st.count === st.total} n={i + 1} />
              <span className="min-w-0 flex-1"><span className="block font-medium leading-snug">{s.title}</span><span className={`block text-sm ${here ? "" : "text-muted"}`}>{s.can}</span></span>
              <span className={`shrink-0 text-sm tabular-nums ${here ? "font-medium" : "text-muted"}`}>{here && st.count === 0 ? "Start here" : st.count ? `${st.count} / ${st.total}` : ""}</span>
              <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function StageSteps({ n }: { n: number }) {
  const s = getStage(n)!, lessons = stageWords(n), level = levelOf(n);
  const st = usePath().state(n);
  const p = useProgress();
  const { open, node } = useSession();
  const rows: { Icon: typeof Check; title: string; meta: string; done: boolean; href?: string; run?: () => void }[] = [
    ...(LESSONS[n] ?? []).map((l, i) => ({ Icon: BookOpenText, title: `Lesson ${i + 1}: ${l.title}`, meta: `${l.rule.title}, ${lessons[i].length} words, about 10 minutes`, done: st.words[i], run: () => open(lessonConfig(n, i)) })),
    ...(LESSONS[n] ? [] : lessons).map((words, i) => ({
      Icon: Languages, title: `Words ${i + 1}`, meta: [...new Set(words.map(topicOf))].slice(0, 2).join(", ") + (words.some((w) => isStarted(p, w.id)) && !st.words[i] ? `, ${words.filter((w) => isStarted(p, w.id)).length} of ${words.length} met` : ` and more, ${words.length} words`), done: st.words[i],
      run: () => open({ title: `Stage ${inLevel(n)}, words ${i + 1}`, mode: st.words[i] ? "cards" : "learn", words, pool: levelWords(level.id) }),
    })),
    { Icon: Shapes, title: LESSONS[n] ? "Check yourself" : "Grammar", meta: s.grammar.title, done: st.steps.grammar, href: `/learn/${n}/grammar` },
    ...(s.read ? [{ Icon: BookOpenText, title: "Reading", meta: "Lesen, 5 questions", done: !!st.read, href: `/lesen/${s.read}` }] : []),
    { Icon: PenLine, title: "Writing", meta: `${s.write.kind} to ${s.write.to}`, done: st.steps.write, href: `/learn/${n}/write` },
    { Icon: MessageCircle, title: "Speaking", meta: `Sprechen Teil ${s.speak.teil}, with a partner or alone`, done: st.steps.speak, href: `/learn/${n}/speak` },
  ];
  const next = rows.findIndex((r) => !r.done);
  return (
    <>
      <Bar value={st.count} total={st.total} className="mb-5" />
      <ol className={`${panel} divide-y divide-line overflow-hidden`}>
        {rows.map((r, i) => {
          const cls = `flex min-h-16 w-full items-center gap-4 px-4 py-2.5 text-left transition-colors sm:px-5 ${i === next ? "bg-mark-soft" : "hover:bg-tint"}`;
          const inside = <>
            <Dot done={r.done} n={<r.Icon size={18} strokeWidth={1.5} aria-hidden />} />
            <span className="min-w-0 flex-1"><span className="block font-medium leading-snug">{r.title}</span><span className={`block text-sm ${i === next ? "" : "text-muted"}`}>{r.meta}</span></span>
            {i === next && <span className="text-sm font-medium">Next</span>}
            <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
          </>;
          return <li key={r.title}>{r.href ? <Link href={r.href} className={cls}>{inside}</Link> : <button onClick={r.run} className={cls}>{inside}</button>}</li>;
        })}
      </ol>
      {next < 0 && inLevel(n) < level.stages.length && <Link href={`/learn/${n + 1}`} className={`${btn.primary} mt-5`}>Go to stage {inLevel(n + 1)}: {getStage(n + 1)!.title}</Link>}
      {next < 0 && level.id === "a1" && inLevel(n) === level.stages.length && <Link href="/learn" onClick={() => setLevel("a2")} className={`${btn.primary} mt-5`}>Go on with A2</Link>}
      {node}
    </>
  );
}

const Back = ({ n }: { n: number }) => <Link href={`/learn/${n}`} className={`${btn.primary} w-full sm:w-auto sm:px-8`}>Back to stage {inLevel(n)}</Link>;

export function Grammar({ n }: { n: number }) {
  const g = getStage(n)!.grammar;
  const l = lang.use();
  const [picks, setPicks] = useState<Record<number, string>>({});
  const all = g.q.every((_, i) => picks[i]);
  const right = g.q.filter((q, i) => picks[i] === q.o[0]).length;
  const pick = (i: number, o: string) => {
    if (picks[i]) return;
    const next = { ...picks, [i]: o };
    setPicks(next);
    countActivity();
    if (g.q.every((_, k) => next[k])) finish(n, "grammar");
  };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className={`${panel} p-5 sm:p-6`}>
        {l !== "ne" && <p className="text-[17px] leading-relaxed">{g.text}</p>}
        {l !== "en" && <p lang="ne" className={`text-[17px] leading-relaxed ${l === "both" ? "mt-4 border-t border-line pt-4" : ""}`}>{grammarNe(n)}</p>}
        <ul className="mt-5 divide-y divide-line border-t border-line">
          {g.ex.map(([de, en]) => <li key={de} className="py-3"><p lang="de" className="font-serif text-xl font-medium leading-snug">{de}</p><p className="mt-0.5 text-[15px] text-muted">{en}</p></li>)}
        </ul>
      </section>
      <section className={`${panel} p-5 sm:p-6`}>
        <h2 className="text-lg font-medium">Try it</h2>
        <ol className="mt-3 space-y-5">
          {g.q.map((q, i) => (
            <li key={q.s}>
              <p lang="de" className="font-serif text-lg leading-snug">{q.s.split("___")[0]}{picks[i] ? <span className="rounded bg-mark-soft px-1 font-medium">{q.o[0]}</span> : <span aria-label="gap" className="inline-block w-14 border-b-2 border-ink" />}{q.s.split("___")[1]}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[...q.o].sort((a, b) => a.localeCompare(b, "de")).map((o) => {
                  const good = !!picks[i] && o === q.o[0], bad = picks[i] === o && !good;
                  return <button key={o} lang="de" disabled={!!picks[i]} onClick={() => pick(i, o)} className={`min-h-11 rounded-lg border px-4 transition-colors ${good ? "border-good bg-good-soft text-good" : bad ? "border-bad bg-bad-soft text-bad" : "border-line hover:bg-tint disabled:opacity-50"}`}>{o}{good && <span className="sr-only"> (right)</span>}{bad && <span className="sr-only"> (wrong)</span>}</button>;
                })}
              </div>
            </li>
          ))}
        </ol>
        {all && <div role="status" className="mt-6 border-t border-line pt-5"><p className="mb-4 text-lg">{right} of {g.q.length} right</p><div className="flex flex-wrap gap-3"><Back n={n} />{right < g.q.length && <button onClick={() => setPicks({})} className={btn.secondary}>Try again</button>}</div></div>}
      </section>
      <NotChecked />
    </div>
  );
}
const NotChecked = () => <p className="text-sm text-muted lg:col-span-2">Not checked by a teacher yet</p>;
export function Write({ n }: { n: number }) {
  const w: Stage["write"] = getStage(n)!.write;
  const text = useDrafts()[n]?.x ?? "";
  const me = useMe();
  const router = useRouter();
  const [sample, setSample] = useState(false);
  const words = countWords(text);
  const [from, to] = lengthOf(w);
  const [ticked, setTicked] = useState<string[]>([]);
  const set = (t: string) => setDraft(n, t);
  const done = () => { finish(n, "write"); countActivity(5); };
  const post = async () => {
    const r = await api<{ id: string }>("posts", { kind: "writing", stage: n, level: levelOf(n).id, title: `${w.kind} to ${w.to}`, body: text });
    done();
    router.push(`/community/post?id=${r.id}`);
  };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <section className={`${panel} p-5`}>
        <p className="text-sm text-muted">Write an {w.kind} to {w.to}</p>
        <p className="mt-2 text-[17px] leading-relaxed">{w.task}</p>
        <fieldset className="mt-4"><legend className="text-sm text-muted">Tick each point when it is in your text</legend>
          {w.points.map((x) => <label key={x} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={ticked.includes(x)} onChange={() => setTicked((t) => (t.includes(x) ? t.filter((y) => y !== x) : [...t, x]))} className="h-5 w-5 shrink-0 accent-[var(--color-good)]" />{x}</label>)}
        </fieldset>
        <p className="mt-4 text-sm text-muted">{from} to {to} words, all three points. {w.kind === "SMS" ? "Friends say du." : "Start with a greeting and end with a goodbye."}</p>
      </section>
      <section className={`${panel} p-5`}>
        <Area label="Your text" lang="de" rows={7} maxLength={DRAFT_MAX} value={text} spellCheck={false} onChange={(e) => set(e.target.value)} />
        <div className="mt-2 flex items-center gap-1.5">
          {["ä", "ö", "ü", "ß"].map((c) => <button key={c} type="button" onClick={() => set(text + c)} aria-label={`Add ${c}`} className="h-10 w-10 rounded-lg border border-line font-serif text-lg transition-colors hover:bg-tint">{c}</button>)}
          <span className={`ml-auto text-sm tabular-nums ${words >= from ? "text-good" : "text-muted"}`}>{words} words</span>
        </div>
        {words > 0 && (
          <div className="mt-5 border-t border-line pt-5" role="group" aria-label="Checklist">
            <h2 className="mb-2 font-medium">Before you send it</h2>
            <WritingCheck text={text} task={w} />
            {ticked.length < 3 && <p className="mt-1.5 text-[15px] text-muted">{3 - ticked.length} of 3 points not ticked yet</p>}
            <p className="mt-2 text-sm text-muted">This list can&apos;t see grammar mistakes or missing points. A person has to read the text for that.</p>
          </div>
        )}
        <div className="mt-5 border-t border-line pt-5">
          {words < Math.min(15, from) ? <p className="text-muted">Write at least {Math.min(15, from)} words. Then you can compare it with a sample and ask others to correct it.</p> : (
            <Form onSend={me ? post : async () => router.push(`/join?next=/learn/${n}/write`)} button={me ? "Ask others to correct it" : "Create an account to get it corrected"}>
              <button type="button" onClick={() => { setSample(!sample); done(); }} className={btn.secondary}>{sample ? "Hide the sample" : "Compare with a sample"}</button>
            </Form>
          )}
          {sample && <div className="rise mt-5 rounded-xl bg-tint p-4"><p className="text-sm text-muted">One possible answer, not checked by a teacher yet</p><p lang="de" className="mt-1.5 whitespace-pre-line font-serif text-lg leading-relaxed">{w.sample}</p></div>}
        </div>
      </section>
    </div>
  );
}

export function Speak({ n }: { n: number }) {
  const s = getStage(n)!.speak;
  const [i, setI] = useState(0);
  const end = i >= s.cards.length;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className={`${panel} p-5 sm:p-6`}>
        <p className="text-[17px] leading-relaxed">{s.task}</p>
        <div className="my-6 flex min-h-44 items-center justify-center rounded-2xl bg-mark-soft p-6 text-center">
          {end ? <p className="text-xl font-medium">All cards done. Now try again without the phrases</p> : <p key={i} lang="de" className="rise font-serif text-3xl font-medium">{s.cards[i]}</p>}
        </div>
        <div className="flex items-center gap-3">
          {end ? <><Back n={n} /><button onClick={() => setI(0)} className={btn.secondary}>Again</button></> : <><button onClick={() => { if (i === s.cards.length - 1) { finish(n, "speak"); countActivity(5); } setI(i + 1); }} className={`${btn.primary} flex-1 sm:flex-none sm:px-8`}>I said it</button><span className="text-sm tabular-nums text-muted">Card {i + 1} of {s.cards.length}</span></>}
        </div>
        <div className="mt-6 space-y-5 border-t border-line pt-5"><Recorder /><Sample n={n} />
          {s.teil === 3 && levelOf(n).id === "a2" && <p className="text-[15px]">Practise with a partner who answers: <Link href="/sprechen/teil-3" className="underline underline-offset-4">Find a time together</Link></p>}
        </div>
      </section>
      <aside className={`${panel} p-5`}>
        <h2 className="text-lg font-medium">Phrases that help</h2>
        <ul className="mt-2 divide-y divide-line">{s.say.map((x) => <li key={x} lang="de" className="py-2.5 font-serif text-lg leading-snug">{x}</li>)}</ul>
        <p className="mt-4 border-t border-line pt-4 text-[15px] leading-relaxed text-muted">Speak out loud. It works best with someone from your <Link href="/groups" className="underline underline-offset-4 hover:text-ink">study group</Link>, in one room or on a call.</p>
      </aside>
      <NotChecked />
    </div>
  );
}
