"use client";

// The pages inside a stage after the words: grammar, writing and speaking.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Stage } from "@/data/course";
import { grammarNe } from "@/data/grammar.ne";
import { getStage, inLevel, levelOf } from "@/data/levels";
import { api } from "@/lib/api";
import { countActivity } from "@/lib/activity";
import { DRAFT_MAX, setDraft, useDrafts } from "@/lib/drafts";
import { useMe } from "@/lib/me";
import { finish } from "@/lib/path";
import { lang } from "@/lib/settings";
import { countWords, lengthOf } from "@/lib/writing";
import Quiz from "./Quiz";
import { Form } from "./social";
import { Meeting } from "./People";
import Recorder from "./Recorder";
import Sample from "./Sample";
import WritingCheck from "./WritingCheck";
import { Bar, btn, panel } from "./ui";

const Back = ({ n }: { n: number }) => <Link href={`/learn/${n}`} className={`${btn.go} w-full sm:w-auto`}>Back to stage {inLevel(n)}</Link>;
const NotChecked = () => <p className="mt-6 text-sm text-muted">Not checked by a teacher yet</p>;

/* ---------- Grammar: the rule, the classroom board, then one question at a time ---------- */
export function Grammar({ n }: { n: number }) {
  const g = getStage(n)!.grammar;
  const l = lang.use();
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
        <section aria-label="The rule">
          {l !== "en" && <p lang="ne" className="text-xl leading-relaxed">{grammarNe(n)}</p>}
          {l !== "ne" && <p className={l === "both" ? "mt-4 text-lg leading-relaxed text-muted" : "text-xl leading-relaxed"}>{g.text}</p>}
        </section>
        <ul aria-label="Examples" className="self-start rounded-xl border-[10px] border-[var(--scene-brick)] bg-[var(--scene-pine)] px-5 py-2 text-white sm:px-7">
          {g.ex.map(([de, en]) => <li key={de} className="border-b border-white/20 py-4 last:border-0"><p lang="de" className="font-serif text-2xl font-medium leading-tight sm:text-3xl">{de}</p><p className="mt-1.5 text-white/85">{en}</p></li>)}
        </ul>
      </div>
      <div className="mt-8">
        <Quiz q={g.q} onAll={() => finish(n, "grammar")} end={(right, again) => (
          <>
            <p className="mt-2 text-lg">{right === g.q.length ? "All right. You can use this rule now" : "Read the board once more, then try again"}</p>
            <div className="mt-6 flex flex-wrap gap-3"><Back n={n} />{right < g.q.length && <button onClick={again} className={`${btn.secondary} h-14`}>Try again</button>}</div>
          </>
        )} />
      </div>
      <NotChecked />
    </>
  );
}

/* ---------- Writing: the task on the left, a message to a real person on the right ---------- */
export function Write({ n }: { n: number }) {
  const w: Stage["write"] = getStage(n)!.write;
  const text = useDrafts()[n]?.x ?? "";
  const me = useMe();
  const router = useRouter();
  const [sample, setSample] = useState(false);
  const words = countWords(text);
  const [from, to] = lengthOf(w);
  const [ticked, setTicked] = useState<string[]>([]);
  const set = (t: string) => setDraft(n, t.slice(0, DRAFT_MAX));
  const done = () => { finish(n, "write"); countActivity(5); };
  const post = async () => {
    const r = await api<{ id: string }>("posts", { kind: "writing", stage: n, level: levelOf(n).id, title: `${w.kind} to ${w.to}`, body: text });
    done();
    router.push(`/community/post?id=${r.id}`);
  };
  const enough = words >= Math.min(15, from);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-10">
      <section className="lg:sticky lg:top-6">
        <p className="text-xl font-medium leading-snug">{w.task}</p>
        <fieldset className="mt-5"><legend className="font-semibold">Tick each point when it is in your text</legend>
          <div className="mt-2 divide-y divide-line border-y border-line">
            {w.points.map((x) => <label key={x} className="flex min-h-14 cursor-pointer items-center gap-3 py-2 text-lg leading-snug"><input type="checkbox" checked={ticked.includes(x)} onChange={() => setTicked((t) => (t.includes(x) ? t.filter((y) => y !== x) : [...t, x]))} className="h-6 w-6 shrink-0 accent-[var(--color-good)]" />{x}</label>)}
          </div>
        </fieldset>
        <p className="mt-4 text-muted">{w.kind === "SMS" ? "Friends say du." : "Start with a greeting and end with a goodbye."}</p>
      </section>
      <div className="min-w-0">
        <section className={`${panel} overflow-hidden focus-within:border-ink`}>
          <p className="bg-ink px-5 py-3.5 leading-snug text-paper sm:px-7"><span className="font-semibold">{w.kind} to</span> {w.to}</p>
          <textarea aria-label="Your text" lang="de" rows={w.kind === "SMS" ? 7 : 10} maxLength={DRAFT_MAX} value={text} spellCheck={false} onChange={(e) => set(e.target.value)} placeholder="Schreib hier" className="block w-full resize-y bg-transparent px-5 py-5 font-serif text-xl leading-relaxed outline-none placeholder:text-muted sm:px-7" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line px-5 py-3 sm:px-7">
            <div className="flex gap-1.5">{["ä", "ö", "ü", "ß"].map((c) => <button key={c} type="button" onClick={() => set(text + c)} aria-label={`Add ${c}`} className="h-11 w-11 rounded-lg bg-tint font-serif text-xl transition-colors hover:bg-line">{c}</button>)}</div>
            <div className="ml-auto w-44"><p className={`text-right text-sm font-medium tabular-nums ${words >= from ? "text-good" : ""}`}>{words} of {from} to {to} words</p><Bar value={Math.min(words, from)} total={from} className="mt-1.5" /></div>
          </div>
        </section>
        {words > 0 && (
          <div className="mt-6" role="group" aria-label="Checklist">
            <h2 className="mb-2 text-2xl font-bold">Before you send it</h2>
            <WritingCheck text={text} task={w} />
            {ticked.length < 3 && <p className="mt-1.5 text-ui text-muted">{3 - ticked.length} of 3 points not ticked yet</p>}
            <p className="mt-2 text-sm text-muted">This list can&apos;t see grammar mistakes or missing points. A person has to read the text for that.</p>
          </div>
        )}
        <div className="mt-6">
          {!enough ? <p className="text-muted">Write at least {Math.min(15, from)} words. Then you can compare it with a sample and ask others to correct it.</p> : (
            <Form onSend={me ? post : async () => router.push(`/join?next=/learn/${n}/write`)} button={me ? "Ask others to correct it" : "Create an account to get it corrected"}>
              <button type="button" onClick={() => { setSample(!sample); done(); }} className={`${btn.go} w-full sm:mr-3 sm:w-auto`}>{sample ? "Hide the sample" : "Compare with a sample"}</button>
            </Form>
          )}
          {sample && <div className="rise mt-5 rounded-xl rounded-tl-md bg-tint p-5 sm:p-7"><p className="text-sm text-muted">One possible answer, not checked by a teacher yet</p><p lang="de" className="mt-2 whitespace-pre-line font-serif text-xl leading-relaxed">{w.sample}</p></div>}
        </div>
      </div>
    </div>
  );
}

/* ---------- Speaking: the people, one exam card at a time, and phrases to lean on ---------- */
const PLACE = { 1: "class", 2: "tea", 3: "office" } as const;
export function Speak({ n }: { n: number }) {
  const s = getStage(n)!.speak;
  const [i, setI] = useState(0);
  const end = i >= s.cards.length;
  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10">
        <div className="min-w-0">
          <p className="mb-4 text-xl font-medium leading-snug">{s.task}</p>
          <section className="overflow-hidden rounded-xl border border-line bg-surface" aria-label="Cards">
            <Meeting place={PLACE[s.teil]} left="Anil" right="Maya" now={null} className="rounded-none!" />
            <div className="p-5 sm:p-7">
              {end ? <p className="flex min-h-28 items-center text-2xl font-semibold leading-snug">All cards done. Now try again without the phrases</p> : (
                <div key={i} className="rise min-h-28"><p className="tabular-nums text-muted">Card {i + 1} of {s.cards.length}</p><p lang="de" className="mt-1 font-serif text-4xl font-medium leading-tight sm:text-5xl">{s.cards[i]}</p></div>
              )}
              <div className="mt-5 flex flex-wrap gap-3">
                {end ? <><Back n={n} /><button onClick={() => setI(0)} className={`${btn.secondary} h-14`}>Again</button></> : <button onClick={() => { if (i === s.cards.length - 1) { finish(n, "speak"); countActivity(5); } setI(i + 1); }} className={`${btn.go} w-full`}>I said it</button>}
              </div>
            </div>
          </section>
        </div>
        <aside>
          <h2 className="text-2xl font-bold">Phrases that help</h2>
          <ul className="mt-3 space-y-2">{s.say.map((x) => <li key={x} lang="de" className="w-fit rounded-xl rounded-bl-md bg-tint px-4 py-2.5 font-serif text-xl leading-snug">{x}</li>)}</ul>
          <p className="mt-4 leading-relaxed text-muted">Speak out loud. It works best with someone from your <Link href="/groups" className="underline underline-offset-4 hover:text-ink">study group</Link>, in one room or on a call.</p>
        </aside>
      </div>
      <section className="mt-10 max-w-2xl space-y-5">
        <h2 className="text-2xl font-bold">Hear yourself</h2>
        <Recorder /><Sample n={n} />
        {s.teil === 3 && levelOf(n).id === "a2" && <p>Practise with a partner who answers: <Link href="/sprechen/teil-3" className="underline underline-offset-4">Find a time together</Link></p>}
      </section>
      <NotChecked />
    </>
  );
}
