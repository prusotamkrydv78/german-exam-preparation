"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Check, CircleAlert, Volume2, X } from "lucide-react";
import { kind, label, plural, type Word } from "@/data/vocab";
import type { Verdict } from "@/lib/answer";
import { sayWord } from "@/lib/audio";
import { articleReason } from "@/lib/hints";
import { useMeaning } from "../Meaning";

export type Feedback = { v: Verdict; w: Word; show?: string };

/* ---------- Layout of one step: the prompt starts at the same height every time, the action is always at the bottom ---------- */
export function Frame({ how, children, foot }: { how: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="rise mx-auto flex min-h-full w-full max-w-xl flex-col px-4 pb-6 pt-[max(1.25rem,7dvh)]">
          <h2 className="mb-5 text-2xl font-bold leading-tight text-balance sm:text-3xl">{how}</h2>
          {children}
        </div>
      </div>
      <div className="shrink-0">{foot}</div>
    </>
  );
}
export const Foot = ({ children }: { children: ReactNode }) => (
  <div className="border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
    <div className="mx-auto flex w-full max-w-xl gap-3 px-4 py-3">{children}</div>
  </div>
);

export type ViewProps = {
  test: boolean;
  pool: Word[];
  fb: Feedback | null;
  onNext: () => void;
  onAnswer: (w: Word, v: Verdict, given?: string, show?: string) => void;
  onRated: (w: Word, ok: boolean) => void;
  onMatched: (w: Word, ok: boolean) => void;
  onResult: (ok: boolean) => void; // an exercise of a real lesson
};

/* ---------- Word pieces ---------- */
export function Forms({ w, className = "" }: { w: Word; className?: string }) {
  const pl = plural(w);
  const text = pl ?? (kind(w) === "verb" ? w.extra : w.art ? "" : w.extra);
  return text ? <span className={`font-serif text-muted ${className}`}>{text}</span> : null;
}
export function Listen({ w }: { w: Word }) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); void sayWord(w); }}
      aria-label={`Listen to ${label(w)}`}
      className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"
    >
      <Volume2 size={20} strokeWidth={1.5} aria-hidden />
    </button>
  );
}
const FILL: Record<string, string> = { der: "bg-der text-surface", die: "bg-die text-surface", das: "bg-das text-surface", pl: "bg-pl text-surface" };
/** A word as a large card in the colour of its article. The article is also written, so colour is never the only sign. */
export function WordCard({ w, hide = false, top, children, corner }: { w: Word; hide?: boolean; top?: ReactNode; children?: ReactNode; corner?: ReactNode }) {
  const art = w.art === "pl" ? "die (plural)" : w.art || (kind(w) === "verb" ? "Verb" : "");
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className={`relative flex min-h-44 flex-col justify-end px-5 pb-6 pt-14 transition-colors sm:min-h-52 sm:px-7 [&_.text-muted]:text-inherit [&_button]:text-inherit [&_button:hover]:bg-white/15 ${(!hide && FILL[w.art]) || "bg-ink text-paper dark:bg-tint dark:text-ink"}`}>
        {corner}
        {top ?? <>
          <p lang="de" className="font-serif text-2xl font-medium">{hide ? "?" : art}</p>
          <p lang="de" className={`font-serif font-medium leading-none hyphens-auto break-words ${w.word.length > 16 ? "text-4xl" : w.word.length > 11 ? "text-5xl" : "text-6xl"}`}>{w.word}</p>
          {!hide && <p className="mt-2 text-lg"><Forms w={w} /></p>}
        </>}
      </div>
      {children && <div className="px-5 py-5 sm:px-7">{children}</div>}
    </div>
  );
}
/* ---------- Keys ---------- */
export function useKeys(handler: (e: KeyboardEvent) => void) {
  const ref = useRef(handler);
  useEffect(() => { ref.current = handler; });
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (!e.repeat && !document.querySelector("dialog[open]")) ref.current(e); };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
}

/* ---------- Feedback: icon + word + colour, always in the same place ---------- */
/** The button on a filled feedback bar */
export const GO = "inline-flex h-12 items-center justify-center rounded-lg bg-surface px-7 font-semibold text-ink transition-opacity hover:opacity-90";
const TONE = {
  right: { bg: "bg-good text-surface", head: "Richtig", Icon: Check },
  almost: { bg: "bg-warn text-surface", head: "Fast richtig", Icon: CircleAlert },
  wrong: { bg: "bg-bad text-surface", head: "Noch nicht", Icon: X },
};
export function FeedbackBar({ fb, onNext }: { fb: Feedback | null; onNext: () => void }) {
  const t = fb && TONE[fb.v.state];
  const meaning = useMeaning();
  return (
    <div aria-live="polite" className={t ? `rise ${t.bg} pb-[env(safe-area-inset-bottom)]` : "h-[76px]"}>
      {fb && t && (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 gap-3">
            <t.Icon size={28} strokeWidth={2.5} className="mt-0.5 shrink-0" aria-hidden />
            <div className="min-w-0">
              <p className="font-sign text-2xl font-bold leading-tight">{t.head}{fb.v.note && <span className="font-sans text-base font-normal"> {fb.v.note}</span>}</p>
              <p className="mt-1"><span lang="de" className="font-serif text-lg font-medium">{fb.show ?? label(fb.w)}</span> <span className="text-ui">= {meaning(fb.w).main}</span></p>
              {fb.v.art === false && articleReason(fb.w) && <p className="text-ui">{articleReason(fb.w)}</p>}
            </div>
          </div>
          <button autoFocus onClick={onNext} className={`${GO} shrink-0`}>Continue</button>
        </div>
      )}
    </div>
  );
}

