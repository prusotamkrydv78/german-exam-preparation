"use client";

import { type Word } from "@/data/vocab";
import { useProgress } from "@/lib/vocabProgress";

const WHEN = ["tomorrow", "2 days", "4 days", "8 days", "16+ days"];

// The classic German index-card box: a card moves one slot to the right each time
// you still know it, and back to slot 1 when you forget it.
export default function Karteikasten({ words }: { words: Word[] }) {
  const p = useProgress();
  const slots = [0, 0, 0, 0, 0];
  for (const w of words) if (p[w.id]) slots[Math.min(p[w.id].box, 5) - 1]++;
  const max = Math.max(...slots, 1);
  return (
    <ol className="grid grid-cols-5 gap-1.5 sm:gap-2.5" aria-label="Your card box">
      {slots.map((n, i) => {
        const cards = n === 0 ? 0 : Math.max(1, Math.round((n / max) * 9));
        return (
          <li key={i}>
            <div className="flex h-24 flex-col justify-end rounded-b-lg border-x border-b border-line bg-tint px-1 pb-1 sm:px-2" aria-hidden>
              {Array.from({ length: cards }, (_, c) => (
                <span key={c} className={`-mb-0.5 h-2.5 rounded-t-[4px] border border-line ${i === 4 ? "bg-mark" : "bg-surface"}`} />
              ))}
            </div>
            <p className="mt-2 text-center text-lg font-medium leading-none tabular-nums">{n}</p>
            <p className="mt-1 text-center text-xs text-muted"><span className="sr-only">Slot {i + 1}, comes back in </span>{WHEN[i]}</p>
          </li>
        );
      })}
    </ol>
  );
}
