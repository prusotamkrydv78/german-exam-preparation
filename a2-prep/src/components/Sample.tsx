"use client";

import { useState } from "react";
import { Play, Square } from "lucide-react";
import { SAMPLES, sampleKey } from "@/data/sprechen";
import { useRecordings } from "./Listen";
import { btn } from "./ui";

/** A sample answer to listen to, closed at first so that the student speaks before. */
export default function Sample({ n }: { n: number }) {
  const rec = useRecordings();
  const [open, setOpen] = useState(false);
  const key = sampleKey(n), on = rec.now === key, lines = SAMPLES[n - 1], two = lines.some((l) => l[0] === "w");
  if (!open) return <button onClick={() => setOpen(true)} className={btn.secondary}>Compare with a sample</button>;
  return (
    <div className="rise rounded-xl bg-tint p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">One possible answer, not checked by a teacher yet</p>
        <button onClick={() => (on ? rec.stop() : rec.play(key))} className={btn.small}>{on ? <Square size={14} aria-hidden /> : <Play size={14} aria-hidden />}{on ? "Stop" : "Listen"}</button>
      </div>
      {rec.failed && <p role="alert" className="mt-2 text-sm text-warn">The recording did not play. Check your internet and the sound.</p>}
      <div lang="de" className="mt-2 space-y-1.5 font-serif text-lg leading-relaxed">{lines.map(([who, t], i) => <p key={i} className={two && who === "w" ? "text-muted" : ""}>{two && "– "}{t}</p>)}</div>
    </div>
  );
}
