"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bike, Book, Briefcase, BrushCleaning, Bus, Cake, Car, Check, Clapperboard, Coffee, CookingPot, DoorOpen, Footprints, GlassWater, Goal,
  Fish, Flower2, Headphones, Heater, Lamp, Milk, Palette, Pizza, Play, Soup, Square, Thermometer, TrainFront, Truck, Volume2, Watch, Waves, X, type LucideIcon,
} from "lucide-react";
import { trackKey, type HoerenSet, type HoerenTeil, type Line, type Pic } from "@/data/hoeren";
import { countActivity } from "@/lib/activity";
import { evidence } from "@/lib/evidence";
import { saveBest } from "@/lib/scores";
import { Text } from "./Passage";
import { SaveNudge } from "./Guest";
import { btn, panel } from "./ui";

export const PICTURES: Record<string, LucideIcon> = {
  Bike, Book, Briefcase, BrushCleaning, Bus, Cake, Car, Clapperboard, Coffee, CookingPot, DoorOpen, Footprints, GlassWater, Goal,
  Fish, Flower2, Headphones, Heater, Lamp, Milk, Palette, Pizza, Soup, Thermometer, TrainFront, Truck, Watch, Waves,
};
const none = () => {};

// One recording at a time. A playing counts only when sound really starts, and not if it breaks off.
export function useRecordings() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [now, setNow] = useState<string | null>(null);
  const [heard, setHeard] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState<string | null>(null);
  const stop = useCallback(() => {
    const a = audio.current;
    if (a) { a.onplaying = a.onended = a.onerror = null; a.pause(); }
    setNow(null);
  }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const play = (key: string) => {
    stop();
    const a = (audio.current ??= new Audio());
    let counted = false;
    const add = (n: number) => setHeard((h) => ({ ...h, [key]: (h[key] ?? 0) + n }));
    const fail = () => { if (counted) add(-1); counted = false; stop(); setFailed(key); };
    setFailed(null); setNow(key);
    a.onplaying = () => { if (!counted) { counted = true; add(1); } };
    a.onended = () => setNow(null);
    a.onerror = fail;
    a.src = `/audio/${key}.mp3`;
    a.play().catch((e: Error) => { if (e.name !== "AbortError") fail(); });
  };
  return { now, heard, failed, play, stop, reset: () => { stop(); setHeard({}); setFailed(null); } };
}

export function Picture({ pic, named }: { pic: Pic; named: boolean }) {
  const Icon = PICTURES[pic.icon];
  return (
    <span className="flex flex-col items-center gap-1.5">
      <Icon size={36} strokeWidth={1.25} role="img" aria-label={pic.label} />
      {named && <span className="text-sm leading-tight" aria-hidden>{pic.label}</span>}
    </span>
  );
}

export default function Listen({ id, set, teil, next }: { id: string; set: HoerenSet; teil: Pick<HoerenTeil, "slug" | "number" | "plays">; next: { href: string; label: string } | null }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [warned, setWarned] = useState(false);
  const rec = useRecordings();
  const total = set.questions.length, answered = Object.keys(answers).length;
  const score = set.questions.filter((q) => answers[q.id] === q.answer).length;
  const shared = set.tracks.length === 1; // one recording for all questions
  const jump = (qid: string) => document.getElementById(`q-${qid}`)?.scrollIntoView({ block: "center" });

  const check = () => {
    const open = set.questions.find((q) => !answers[q.id]);
    if (open && !warned) { setWarned(true); jump(open.id); return; }
    rec.stop();
    setChecked(true);
    saveBest(id, score);
    countActivity(total);
    window.scrollTo({ top: 0 });
  };
  const reset = () => { setAnswers({}); setChecked(false); setWarned(false); rec.reset(); window.scrollTo({ top: 0 }); };

  const player = (track: string) => {
    const key = trackKey(teil.slug, set.slug, track);
    const on = rec.now === key, left = Math.max(0, teil.plays - (rec.heard[key] ?? 0));
    return (
      <div>
        <div className="flex flex-wrap items-center gap-3">
          {on && checked
            ? <button onClick={rec.stop} className={btn.secondary}><Square size={16} strokeWidth={1.5} aria-hidden />Stop</button>
            : <button onClick={() => rec.play(key)} disabled={!checked && (on || !!rec.now || left === 0)} className={btn.secondary}>
                {on ? <Volume2 size={18} strokeWidth={1.5} aria-hidden /> : <Play size={18} strokeWidth={1.5} aria-hidden />}{on ? "Playing" : "Play"}
              </button>}
          <span className="text-sm text-muted" aria-live="polite">
            {checked ? "Listen as often as you like" : on ? "Listen" : left === 0 ? "No plays left, as in the exam" : left === 1 ? "Plays once" : `Plays ${left} times`}
          </span>
        </div>
        {rec.failed === key && <p role="alert" className="mt-2 text-sm text-warn">The recording did not play. Check your internet and the sound, then try again. This playing was not counted.</p>}
      </div>
    );
  };

  const transcript = (lines: Line[], marks: string[]) => (
    <div lang="de" className="mt-3 space-y-2 font-serif text-lg leading-relaxed">
      {lines.map(([who, text], i) => (
        <p key={i} className={lines.length > 1 ? "grid grid-cols-[3.25rem_1fr] gap-2" : ""}>
          {lines.length > 1 && <span className="font-sans text-sm leading-[1.9] text-muted">{who === "m" ? "Mann" : "Frau"}</span>}
          <span><Text marks={marks} glossary={[]} onWord={none}>{text}</Text></span>
        </p>
      ))}
    </div>
  );
  const proof = (qs: HoerenSet["questions"], lines: Line[]) => qs.flatMap((q) => evidence(q.explain, lines.map((l) => l[1]).join("\n")));

  return (
    <div className="max-w-3xl">
      {checked ? (
        <div role="status" className={`${panel} mb-4 p-5`}>
          <p className="text-4xl font-medium tabular-nums tracking-tight">{score}<span className="text-muted"> / {total}</span></p>
          <p className="mt-1 text-muted">{score === total ? "All correct" : "Listen again and read along"}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={reset} className={btn.secondary}>Try again</button>
            {next && <Link href={next.href} className={btn.primary}>{next.label}</Link>}
          </div>
        </div>
      ) : (
        <p className="mb-4 leading-relaxed text-muted">
          Read {shared ? "all questions" : "the question"} first, then play. {teil.plays === 1 ? "You hear each recording only once" : "You hear each recording twice"}, as in the exam.
        </p>
      )}

      {shared && (
        <section aria-label="Recording" className={`${panel} mb-4 p-5`}>
          {set.intro && <p lang="de" className="mb-3 text-lg font-medium">{set.intro}</p>}
          {player(set.tracks[0].id)}
          {checked && transcript(set.tracks[0].lines, proof(set.questions, set.tracks[0].lines))}
        </section>
      )}

      {set.pics && (
        <section aria-label="Pictures" className={`${panel} mb-4 p-5`}>
          <ul lang="de" className="grid grid-cols-3 gap-2">
            {set.pics.map((p) => (
              <li key={p.key} className="flex flex-col items-center gap-1 rounded-lg border border-line px-1 py-3 text-center">
                <span className="text-sm text-muted">{p.key}</span><Picture pic={p} named={checked} />
              </li>
            ))}
          </ul>
          {set.example && <p className="mt-3 text-ui text-muted">Example: <span lang="de">{set.example.prompt}</span> = {set.example.answer}. Use each picture only once.</p>}
        </section>
      )}

      <ol className="space-y-3">
        {set.questions.map((q) => {
          const chosen = answers[q.id], ok = chosen === q.answer, missing = warned && !checked && !chosen;
          const letters = !!set.pics;
          const options = set.pics ? set.pics.filter((p) => p.key !== set.example?.answer).map((p) => ({ key: p.key, text: "", pic: undefined }))
            : q.pics ? q.pics.map((p) => ({ key: p.key, text: "", pic: p })) : q.options.map((o) => ({ ...o, pic: undefined }));
          const lines = set.tracks.find((t) => t.id === q.track)!.lines;
          const say = (k?: string) => q.options.find((o) => o.key === k && k.length > 1)?.text ?? k;
          return (
            <li key={q.id} id={`q-${q.id}`} className={`scroll-mt-24 rounded-xl border bg-surface p-4 sm:p-5 ${missing ? "border-warn" : "border-line"}`}>
              <fieldset>
                <legend lang="de" className="flex gap-2.5 font-medium leading-relaxed"><span className="tabular-nums text-muted">{q.id}</span>{q.prompt}</legend>
                {!shared && <div className="mt-3">{player(q.track)}</div>}
                <div className={`mt-3 ${letters ? "grid grid-cols-8 gap-1.5" : q.pics ? "grid grid-cols-3 gap-2" : q.options.length === 2 ? "grid grid-cols-2 gap-2" : "space-y-2"}`}>
                  {options.map((o) => {
                    const on = chosen === o.key, right = q.answer === o.key;
                    const style = checked
                      ? right ? "border-good bg-good-soft" : on ? "border-bad bg-bad-soft" : "border-line opacity-60"
                      : on ? "border-ink bg-mark-soft" : "border-line hover:bg-tint";
                    return (
                      <button key={o.key} type="button" lang="de" onClick={() => !checked && setAnswers((a) => ({ ...a, [q.id]: o.key }))} aria-pressed={on} aria-disabled={checked}
                        className={`flex min-h-12 w-full items-center gap-3 rounded-lg border transition-colors ${letters ? "justify-center font-medium" : o.pic ? "flex-col justify-center gap-1! px-1 py-3" : "px-3.5 py-2 text-left"} ${style}`}>
                        {o.key.length === 1 && <span className={letters ? "" : o.pic ? "text-sm text-muted" : "w-4 shrink-0 text-muted"}>{o.key}</span>}
                        {o.pic && <Picture pic={o.pic} named={checked} />}
                        {o.text && <span className="flex-1 leading-snug">{o.text}</span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {missing && <p className="mt-2 text-sm text-warn">Not answered yet. In the exam, always guess: wrong answers cost nothing</p>}
              {checked && (
                <div className="mt-4 border-t border-line pt-3 text-ui leading-relaxed">
                  <p className={`flex items-center gap-1.5 font-medium ${ok ? "text-good" : "text-bad"}`}>
                    {ok ? <Check size={18} aria-hidden /> : <X size={18} aria-hidden />}
                    {ok ? "Correct" : `${chosen ? `You chose ${say(chosen)}` : "No answer"}, the answer is ${say(q.answer)}`}
                  </p>
                  <p className="mt-1">{q.explain}</p>
                  {!shared && transcript(lines, proof([q], lines))}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {checked && <SaveNudge />}
      {checked ? (
        <section className="mt-6" aria-label="Words">
          <h2 className="text-xl font-bold">Words from the recordings</h2>
          <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
            {set.glossary.map((g) => <div key={g.de} className="flex justify-between gap-3 border-t border-line py-2"><dt lang="de" className="font-serif font-medium">{g.de}</dt><dd className="text-right text-muted">{g.en}</dd></div>)}
          </dl>
        </section>
      ) : (
        <div className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-10 -mx-4 mt-6 flex items-center justify-between gap-3 border-t border-line bg-paper px-4 py-3 md:bottom-0">
          <span className="text-ui tabular-nums text-muted">{answered} of {total} answered</span>
          <button onClick={check} disabled={answered === 0} className={btn.primary}>{warned && answered < total ? "Check anyway" : "Check"}</button>
        </div>
      )}
    </div>
  );
}
