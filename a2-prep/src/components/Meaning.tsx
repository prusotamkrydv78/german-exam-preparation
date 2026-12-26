"use client";

import { Check, Volume2 } from "lucide-react";
import { core, parts } from "@/data/core";
import { short, type Word } from "@/data/vocab";
import { lang } from "@/lib/settings";
import { saySentence } from "@/lib/audio";

/** The meaning in the learner's language: `main` first, `sub` beside it when both are shown. */
export function useMeaning() {
  const l = lang.use();
  return (w: Word, long = false) => {
    const c = core(w.id);
    const en = long ? w.en : short(w.en);
    if (!c || l === "en") return { main: en, sub: null, ne: false };
    return { main: long ? c.ne : c.ne.split(";")[0], sub: l === "both" ? en : null, ne: true };
  };
}

export function Meaning({ w, className = "text-xl", long = false }: { w: Word; className?: string; long?: boolean }) {
  const m = useMeaning()(w, long);
  return (
    <span className="block">
      <span lang={m.ne ? "ne" : "en"} className={`block leading-snug ${className}`}>{m.main}</span>
      {m.sub && <span className="mt-0.5 block text-[15px] leading-snug text-muted">{m.sub}</span>}
    </span>
  );
}

/** The example sentence with the word marked. Tap to hear it. */
export function Sentence({ w, className = "" }: { w: Word; className?: string }) {
  const c = core(w.id);
  if (!c) return null;
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); void saySentence(w); }} aria-label="Listen to the sentence" className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-tint ${className}`}>
      <Volume2 size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
      <span lang="de" className="font-serif text-[17px] leading-snug">
        {parts(c.de).map((s, i) => (i % 2 ? <span key={i} className="rounded bg-mark-soft px-0.5 font-medium">{s}</span> : s))}
      </span>
    </button>
  );
}

/** Says honestly whether a person has checked this word. */
export function Checked({ w, className = "" }: { w: Word; className?: string }) {
  const c = core(w.id);
  if (!c) return null;
  return c.checked === 3 ? (
    <span className={`inline-flex items-center gap-1 text-xs text-good ${className}`}><Check size={12} strokeWidth={2} aria-hidden />Checked by a teacher</span>
  ) : (
    <span className={`text-xs text-muted ${className}`}>Not checked by a teacher yet</span>
  );
}
