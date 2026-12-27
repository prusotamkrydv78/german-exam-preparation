"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Check, CircleAlert, Volume2, X } from "lucide-react";
import { kind, label, plural, type Word } from "@/data/vocab";
import type { Verdict } from "@/lib/answer";
import { sayWord } from "@/lib/audio";
import { articleReason } from "@/lib/hints";
import { genderText } from "../IndexCard";
import { useMeaning } from "../Meaning";
import { btn } from "../ui";

export type Feedback = { v: Verdict; w: Word; show?: string };

/* ---------- Layout of one step: prompt in the middle, action always at the bottom ---------- */
export function Frame({ how, children, foot }: { how: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="rise mx-auto flex min-h-full w-full max-w-xl flex-col justify-center px-4 py-3">
          <p className="mb-3 text-center text-[15px] text-muted">{how}</p>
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
export const big = (s: string) => (s.length > 16 ? "text-[1.75rem]" : "text-[2.25rem]");
export function German({ w }: { w: Word }) {
  return <p lang="de" className={`font-serif font-medium leading-tight hyphens-auto break-words ${big(w.word)} ${genderText(w)}`}>{w.word}</p>;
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
const TONE = {
  right: { bg: "bg-good-soft", text: "text-good", head: "Richtig", Icon: Check },
  almost: { bg: "bg-warn-soft", text: "text-warn", head: "Fast richtig", Icon: CircleAlert },
  wrong: { bg: "bg-bad-soft", text: "text-bad", head: "Noch nicht", Icon: X },
};
export function FeedbackBar({ fb, onNext }: { fb: Feedback | null; onNext: () => void }) {
  const t = fb && TONE[fb.v.state];
  const meaning = useMeaning();
  return (
    <div aria-live="polite" className={t ? `rise ${t.bg} pb-[env(safe-area-inset-bottom)]` : "h-[76px]"}>
      {fb && t && (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 gap-3">
            <t.Icon size={22} strokeWidth={2} className={`mt-0.5 shrink-0 ${t.text}`} aria-hidden />
            <div className="min-w-0">
              <p className={`font-medium ${t.text}`}>{t.head}{fb.v.note && <span className="font-normal"> · {fb.v.note}</span>}</p>
              <p><span lang="de" className="font-serif text-lg font-medium">{fb.show ?? label(fb.w)}</span> <span className="text-[15px]">= {meaning(fb.w).main}</span></p>
              {fb.v.art === false && articleReason(fb.w) && <p className="text-[15px]">{articleReason(fb.w)}</p>}
            </div>
          </div>
          <button autoFocus onClick={onNext} className={`${btn.primary} shrink-0`}>Continue</button>
        </div>
      )}
    </div>
  );
}

