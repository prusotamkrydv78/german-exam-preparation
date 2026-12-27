"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Volume2, X } from "lucide-react";
import { core, parts } from "@/data/core";
import { kind, label, sameMeaning, short, type Word } from "@/data/vocab";
import { checkForm, checkGap, checkGerman, otherForm } from "@/lib/answer";
import { saySentence, sayWord } from "@/lib/audio";
import { lookAlike } from "@/lib/hints";
import { setMark, useMarks } from "@/lib/marks";
import { shuffle } from "@/lib/speak";
import IndexCard, { genderText } from "../IndexCard";
import { Checked, Meaning, Sentence } from "../Meaning";
import ReportButton from "../ReportButton";
import { btn } from "../ui";
import { FeedbackBar, Foot, Forms, Frame, German, Listen, big, useKeys, type Feedback, type ViewProps } from "./parts";
import type { Step } from "./build";
import { Read, Rule, SayIt, Scene, TaskView } from "./lesson";

const HOW: Partial<Record<Step["k"], string>> = {
  intro: "New word. Say it out loud",
  card: "What does it mean?",
  choice: "Choose the right answer",
  match: "Tap a German word, then its meaning",
  type: "Write it in German",
  article: "der, die or das?",
  gap: "Fill the gap",
  form: "Another form of the word",
  hear: "Listen. What does it mean?",
  help: "A stubborn word",
};

export default function StepView({ step, ...p }: { step: Step } & ViewProps) {
  switch (step.k) {
    case "intro":
      return <Intro w={step.w} onNext={p.onNext} />;
    case "card":
      return <Flip w={step.w} check={step.check} {...p} />;
    case "choice":
      return <Choice step={step} {...p} />;
    case "match":
      return <Match step={step} {...p} />;
    case "type":
      return <Type w={step.w} {...p} />;
    case "article":
      return <Article w={step.w} {...p} />;
    case "gap":
      return <Gap w={step.w} {...p} />;
    case "form":
      return <Form w={step.w} {...p} />;
    case "hear":
      return <Hear w={step.w} {...p} />;
    case "help":
      return <Help w={step.w} {...p} />;
    case "scene":
      return <Scene stage={step.stage} i={step.i} onNext={p.onNext} />;
    case "read":
      return <Read stage={step.stage} i={step.i} onNext={p.onNext} />;
    case "rule":
      return <Rule stage={step.stage} i={step.i} onNext={p.onNext} />;
    case "say":
      return <SayIt stage={step.stage} i={step.i} onNext={p.onNext} />;
    case "task":
      return <TaskView step={step} onResult={p.onResult} onNext={p.onNext} />;
  }
}

/* ---------- Steps ---------- */
function Intro({ w, onNext }: { w: Word; onNext: () => void }) {
  useEffect(() => { void sayWord(w); }, [w]);
  return (
    <Frame how={HOW.intro!} foot={<Foot><button autoFocus onClick={onNext} className={`${btn.primary} flex-1`}>Got it</button></Foot>}>
      <IndexCard word={w}>
        <German w={w} />
        <p className="mt-1.5 min-h-6"><Forms w={w} /></p>
        <div className="mt-4 border-t border-line pt-4"><Meaning w={w} long /></div>
        <Sentence w={w} className="mt-3" />
        <Checked w={w} className="mt-1 justify-center" />
        <Listen w={w} />
        <ReportButton w={w} className="absolute left-1 top-2" />
      </IndexCard>
    </Frame>
  );
}

function Flip({ w, check, onRated }: { w: Word; check?: boolean } & ViewProps) {
  const [open, setOpen] = useState(false);
  const flip = () => { setOpen(true); void sayWord(w); };
  const rate = (ok: boolean) => onRated(w, ok);
  useKeys((e) => {
    if (!open && (e.key === " " || e.key === "Enter")) { e.preventDefault(); flip(); }
    else if (open && (e.key === "1" || e.key === "2")) { e.preventDefault(); rate(e.key === "2"); } // or the digit lands in the next answer box
  });
  return (
    <Frame
      how={check ? "Do you know this word already?" : HOW.card!}
      foot={
        <Foot>
          {open ? (
            <>
              <button onClick={() => rate(false)} className={`${btn.secondary} flex-1`}>{check ? "New to me" : "Not yet"}</button>
              <button onClick={() => rate(true)} className={`${btn.primary} flex-1`}>I knew it</button>
            </>
          ) : (
            <button onClick={flip} className={`${btn.primary} flex-1`}>Show meaning</button>
          )}
        </Foot>
      }
    >
      <IndexCard word={w}>
        <German w={w} />
        <p className="mt-1.5 min-h-6"><Forms w={w} /></p>
        <div aria-live="polite" className="mt-4 min-h-14 border-t border-line pt-4">{open ? <><Meaning w={w} long /><Sentence w={w} className="mt-3" /></> : <span className="text-base text-muted">Think of the meaning first</span>}</div>
        <Listen w={w} />
        {open && <ReportButton w={w} className="absolute left-1 top-2" />}
      </IndexCard>
    </Frame>
  );
}

function optionStyle(picked: string | null, id: string, correct: string) {
  if (!picked) return "border-line bg-surface hover:bg-tint";
  if (id === correct) return "border-good bg-good-soft";
  if (id === picked) return "border-bad bg-bad-soft";
  return "border-line bg-surface opacity-50";
}
function Mark({ picked, id, correct }: { picked: string | null; id: string; correct: string }) {
  if (picked && id === correct) return <Check size={18} strokeWidth={2} className="shrink-0 text-good" aria-label="Correct answer" />;
  if (picked === id) return <X size={18} strokeWidth={2} className="shrink-0 text-bad" aria-label="Your answer" />;
  return null;
}
const Key = ({ n }: { n: number }) => (
  <span aria-hidden className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border border-line text-xs text-muted sm:flex">{n}</span>
);

function Choice({ step, fb, onNext, onAnswer }: { step: Extract<Step, { k: "choice" }> } & ViewProps) {
  const { w, toEn, options } = step;
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (id: string) => {
    if (picked) return;
    setPicked(id);
    const ok = id === w.id;
    onAnswer(w, { state: ok ? "right" : "wrong", counts: ok });
  };
  useKeys((e) => { const o = options[Number(e.key) - 1]; if (o) pick(o.id); });
  return (
    <Frame how={toEn ? "What does it mean?" : "How do you say it in German?"} foot={<FeedbackBar fb={fb} onNext={onNext} />}>
      {toEn ? (
        <IndexCard word={w}><German w={w} /><Listen w={w} /></IndexCard>
      ) : (
        <IndexCard word={w} hideTab><Meaning w={w} long className="text-2xl font-medium" /></IndexCard>
      )}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {options.map((o, n) => (
          <button key={o.id} onClick={() => pick(o.id)} aria-disabled={!!picked} className={`flex min-h-13 items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors ${optionStyle(picked, o.id, w.id)}`}>
            <Key n={n + 1} />
            {toEn ? <span className="flex-1"><Meaning w={o} className="text-base" /></span> : <span lang="de" className="flex-1 font-serif text-lg leading-snug">{label(o)}</span>}
            <Mark picked={picked} id={o.id} correct={w.id} />
          </button>
        ))}
      </div>
    </Frame>
  );
}

function Article({ w, fb, onNext, onAnswer }: { w: Word } & ViewProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (a: string) => {
    if (picked) return;
    setPicked(a);
    onAnswer(w, { state: a === w.art ? "right" : "wrong", counts: a === w.art, art: a === w.art });
  };
  const arts = ["der", "die", "das"];
  useKeys((e) => { const a = arts[Number(e.key) - 1]; if (a) pick(a); });
  return (
    <Frame how={HOW.article!} foot={<FeedbackBar fb={fb} onNext={onNext} />}>
      <IndexCard word={w} hideTab={!picked}>
        <p lang="de" className={`font-serif font-medium leading-tight break-words ${big(w.word)} ${picked ? genderText(w) : ""}`}>{w.word}</p>
        <div className="mt-2 text-muted"><Meaning w={w} className="text-base" /></div>
      </IndexCard>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {arts.map((a) => (
          <button key={a} onClick={() => pick(a)} aria-disabled={!!picked} className={`flex h-14 items-center justify-center gap-2 rounded-xl border font-serif text-xl font-medium transition-colors ${optionStyle(picked, a, w.art)}`}>
            {a}<Mark picked={picked} id={a} correct={w.art} />
          </button>
        ))}
      </div>
    </Frame>
  );
}

function Match({ step, onNext, onMatched }: { step: Extract<Step, { k: "match" }> } & ViewProps) {
  const [right] = useState(() => shuffle(step.words));
  const [de, setDe] = useState<string | null>(null);
  const [en, setEn] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]); // German side
  const [doneEn, setDoneEn] = useState<string[]>([]);
  const [bad, setBad] = useState<[string, string] | null>(null);
  const [slips, setSlips] = useState<string[]>([]);
  const all = done.length === step.words.length;

  const tryPair = (d: string, e: string) => {
    const a = step.words.find((w) => w.id === d)!;
    const b = step.words.find((w) => w.id === e)!;
    if (short(a.en) === short(b.en)) {
      setDone((x) => [...x, d]);
      setDoneEn((x) => [...x, e]);
      onMatched(a, !slips.includes(d));
    } else {
      if (!sameMeaning(a, b)) setSlips((s) => [...s, d]);
      setBad([d, e]);
      setTimeout(() => setBad(null), 500);
    }
    setDe(null);
    setEn(null);
  };
  const tapDe = (w: Word) => {
    if (done.includes(w.id)) return;
    void sayWord(w);
    if (en) tryPair(w.id, en);
    else setDe(w.id);
  };
  const tapEn = (w: Word) => {
    if (doneEn.includes(w.id)) return;
    if (de) tryPair(de, w.id);
    else setEn(w.id);
  };
  const tile = (matched: boolean, on: boolean, wrong: boolean) =>
    `flex min-h-14 w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left leading-snug transition-colors ${
      matched ? "border-line bg-good-soft text-good" : wrong ? "border-bad bg-bad-soft" : on ? "border-ink bg-mark-soft" : "border-line bg-surface hover:bg-tint"
    }`;
  return (
    <Frame how={HOW.match!} foot={<Foot><button disabled={!all} onClick={onNext} className={`${btn.primary} flex-1`}>{all ? "Continue" : `${done.length} of ${step.words.length} pairs`}</button></Foot>}>
      <div className="grid grid-cols-2 gap-x-3">
        <ul className="space-y-2.5">
          {step.words.map((w) => (
            <li key={w.id}>
              <button lang="de" onClick={() => tapDe(w)} aria-pressed={de === w.id} aria-disabled={done.includes(w.id)} className={`${tile(done.includes(w.id), de === w.id, bad?.[0] === w.id)} font-serif text-[17px] break-words hyphens-auto`}>
                <span className="min-w-0">{label(w)}</span>{done.includes(w.id) && <Check size={16} strokeWidth={2} className="shrink-0" aria-label="matched" />}
              </button>
            </li>
          ))}
        </ul>
        <ul className="space-y-2.5">
          {right.map((w) => (
            <li key={w.id}>
              <button onClick={() => tapEn(w)} aria-pressed={en === w.id} aria-disabled={doneEn.includes(w.id)} className={`${tile(doneEn.includes(w.id), en === w.id, bad?.[1] === w.id)} text-[15px]`}>
                <Meaning w={w} className="text-[15px]" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

function Type({ w, test, pool, fb, onNext, onAnswer }: { w: Word } & ViewProps) {
  const [value, setValue] = useState("");
  const submit = (text: string) => { if (!fb) onAnswer(w, checkGerman(text, w, pool), text); };
  return (
    <Frame
      how={HOW.type!}
      foot={<TypeFoot fb={fb} empty={!value.trim()} test={test} onSkip={() => submit("")} onNext={onNext} />}
    >
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="text-center"><Meaning w={w} long className="text-2xl font-medium" /></div>
        <p className="mt-1 text-center text-sm text-muted">{w.art === "pl" ? "Plural, with die" : w.art ? "Noun, with der, die or das" : kind(w) === "verb" ? "Verb" : "Word"}</p>
        <GermanInput value={value} setValue={setValue} locked={!!fb} onSubmit={() => submit(value)} />
      </div>
    </Frame>
  );
}

function GermanInput({ value, setValue, locked, onSubmit }: { value: string; setValue: (v: string) => void; locked: boolean; onSubmit: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const insert = (c: string) => {
    const el = input.current;
    const at = el?.selectionStart ?? value.length;
    setValue(value.slice(0, at) + c + value.slice(el?.selectionEnd ?? at));
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(at + 1, at + 1); });
  };
  return (
    <>
      <form id="type-form" onSubmit={(e) => { e.preventDefault(); if (value.trim()) onSubmit(); }}>
        <input
          ref={input}
          autoFocus
          lang="de"
          aria-label="Your answer in German"
          value={value}
          readOnly={locked}
          onChange={(e) => setValue(e.target.value)}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="mt-5 h-14 w-full rounded-xl border border-line bg-paper px-4 text-center font-serif text-2xl outline-none focus:border-ink"
        />
      </form>
      <div className="mt-3 flex justify-center gap-2">
        {["ä", "ö", "ü", "ß"].map((c) => (
          <button type="button" key={c} disabled={locked} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(c)} className="h-11 w-11 rounded-lg border border-line font-serif text-lg transition-colors hover:bg-tint disabled:opacity-40">{c}</button>
        ))}
      </div>
    </>
  );
}
function TypeFoot({ fb, empty, test = false, onSkip, onNext }: { fb: Feedback | null; empty: boolean; test?: boolean; onSkip: () => void; onNext: () => void }) {
  if (fb) return <FeedbackBar fb={fb} onNext={onNext} />;
  return (
    <Foot>
      <button type="button" onClick={onSkip} className={btn.secondary}>Don&apos;t know</button>
      <button type="submit" form="type-form" disabled={empty} className={`${btn.primary} flex-1`}>{test ? "Next" : "Check"}</button>
    </Foot>
  );
}

/** The word's own sentence with a gap. The meaning stands beside it, so only one word fits. */
function Gap({ w, fb, onNext, onAnswer }: { w: Word } & ViewProps) {
  const [value, setValue] = useState("");
  const pieces = parts(core(w.id)!.de);
  const want = pieces.filter((_, i) => i % 2).join(" ");
  const submit = (text: string) => { if (!fb) onAnswer(w, checkGap(text, want, w), text); };
  return (
    <Frame how={HOW.gap!} foot={<TypeFoot fb={fb} empty={!value.trim()} onSkip={() => submit("")} onNext={onNext} />}>
      <div className="rounded-2xl border border-line bg-surface p-5 text-center sm:p-6">
        <p lang="de" className="font-serif text-2xl leading-relaxed">
          {pieces.map((s, i) => (i % 2 ? (
            fb ? <span key={i} className="rounded bg-mark-soft px-1 font-medium">{s}</span> : <span key={i} aria-label="gap" className="mx-1 inline-block w-20 border-b-2 border-ink align-baseline">&nbsp;</span>
          ) : s))}
        </p>
        <div className="mt-3 text-muted"><Meaning w={w} long className="text-lg text-ink" /></div>
        <GermanInput value={value} setValue={setValue} locked={!!fb} onSubmit={() => submit(value)} />
      </div>
    </Frame>
  );
}

function Form({ w, fb, onNext, onAnswer }: { w: Word } & ViewProps) {
  const [value, setValue] = useState("");
  const submit = (text: string) => { if (!fb) onAnswer(w, checkForm(text, w), text, otherForm(w)!); };
  return (
    <Frame how={w.art ? "What is the plural?" : "What is the Perfekt? For example: hat gemacht"} foot={<TypeFoot fb={fb} empty={!value.trim()} onSkip={() => submit("")} onNext={onNext} />}>
      <div className="rounded-2xl border border-line bg-surface p-5 text-center sm:p-6">
        <p lang="de" className={`font-serif text-[1.75rem] font-medium leading-tight ${genderText(w)}`}>{label(w)}</p>
        <div className="mt-2 text-muted"><Meaning w={w} className="text-base" /></div>
        <GermanInput value={value} setValue={setValue} locked={!!fb} onSubmit={() => submit(value)} />
      </div>
    </Frame>
  );
}

/** Ears first: hear the word, think, then see it with its sentence. */
function Hear({ w, onRated }: { w: Word } & ViewProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => { void sayWord(w); }, [w]);
  const show = () => { setOpen(true); void saySentence(w); };
  useKeys((e) => {
    if (!open && (e.key === " " || e.key === "Enter")) { e.preventDefault(); show(); }
    else if (open && (e.key === "1" || e.key === "2")) { e.preventDefault(); onRated(w, e.key === "2"); }
  });
  return (
    <Frame how={HOW.hear!} foot={
      <Foot>
        {open ? (
          <>
            <button onClick={() => onRated(w, false)} className={`${btn.secondary} flex-1`}>Not yet</button>
            <button onClick={() => onRated(w, true)} className={`${btn.primary} flex-1`}>I understood it</button>
          </>
        ) : <button onClick={show} className={`${btn.primary} flex-1`}>Show the word</button>}
      </Foot>
    }>
      <IndexCard word={w} hideTab={!open}>
        {open ? (
          <><German w={w} /><div className="mt-4 border-t border-line pt-4"><Meaning w={w} long /><Sentence w={w} className="mt-3" /></div></>
        ) : (
          <button onClick={() => void sayWord(w)} aria-label="Hear it again" className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-mark text-[#1b1b1a] transition-transform active:scale-[0.97]"><Volume2 size={36} strokeWidth={1.5} aria-hidden /></button>
        )}
      </IndexCard>
    </Frame>
  );
}

/** For a word that keeps slipping away: its sentence, the word it gets mixed up with, and your own memory hook. */
function Help({ w, pool, onNext }: { w: Word } & ViewProps) {
  const marks = useMarks();
  const [twin] = useState(() => lookAlike(w, pool));
  const [hook, setHook] = useState(marks[w.id]?.h ?? "");
  const done = () => { if (hook.trim() !== (marks[w.id]?.h ?? "")) setMark(w.id, { h: hook.trim() }); onNext(); };
  useEffect(() => { void saySentence(w); }, [w]);
  return (
    <Frame how="This word is stubborn. Take a moment with it" foot={<Foot><button onClick={done} className={`${btn.primary} flex-1`}>Continue</button></Foot>}>
      <IndexCard word={w}>
        <German w={w} />
        <p className="mt-1.5 min-h-6"><Forms w={w} /></p>
        <div className="mt-3 border-t border-line pt-3"><Meaning w={w} long /></div>
        <Sentence w={w} className="mt-2" />
        <Listen w={w} />
      </IndexCard>
      {twin && (
        <div className="mt-3 rounded-xl border border-line bg-surface px-4 py-3 text-[15px]">
          <p className="text-sm text-muted">Easy to mix up with</p>
          <p className="mt-0.5"><span lang="de" className={`font-serif text-lg font-medium ${genderText(twin)}`}>{label(twin)}</span> = {short(twin.en)}</p>
        </div>
      )}
      <label className="mt-3 block text-sm text-muted">Your own memory help, in any language
        <input value={hook} onChange={(e) => setHook(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder="It sounds like …" className="mt-1 h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base text-ink outline-none focus:border-ink" />
      </label>
    </Frame>
  );
}
