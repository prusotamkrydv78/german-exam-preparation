import type { ReactNode } from "react";
import { kind, type Word } from "@/data/vocab";

const TAB: Record<string, string> = { der: "bg-der", die: "bg-die", das: "bg-das", pl: "bg-pl" };
export const genderText = (w: Word) =>
  ({ der: "text-der", die: "text-die", das: "text-das", pl: "text-pl" })[w.art] ?? "text-ink";

// The article always appears as text on the tab, so colour is never the only signal.
export function ArticleTab({ word, small = false }: { word: Word; small?: boolean }) {
  const size = small ? "px-2 py-0.5 text-[13px]" : "px-3.5 py-1 text-lg";
  if (word.art)
    return <span className={`inline-block rounded-t-lg font-serif font-semibold text-surface ${size} ${TAB[word.art]}`}>{word.art === "pl" ? "die (plural)" : word.art}</span>;
  return <span className={`inline-block rounded-t-lg bg-line text-muted ${size}`}>{kind(word) === "verb" ? "Verb" : "Wort"}</span>;
}

// A paper index card. `hidden` hides the tab text while the learner is still guessing.
export default function IndexCard({ word, hideTab = false, children, className = "" }: { word: Word; hideTab?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="flex h-9 items-end pl-5">
        {hideTab ? <span className="inline-block rounded-t-lg bg-line px-3.5 py-1 text-lg text-muted">?</span> : <ArticleTab word={word} />}
      </div>
      <div className="relative rounded-2xl border border-line bg-surface px-12 py-7 text-center shadow-[0_1px_2px_rgba(0,0,0,0.05)]">{children}</div>
    </div>
  );
}
