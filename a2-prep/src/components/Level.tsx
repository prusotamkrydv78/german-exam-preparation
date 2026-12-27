"use client";

import type { ReactNode } from "react";
import { LEVELS, getLevel, type LevelId } from "@/data/levels";
import { setLevel, useChosen, useLevel } from "@/lib/level";
import Dashboard from "./Dashboard";
import Landing from "./Landing";
import { Page, PageHead } from "./ui";

/** Shows what belongs to the student's level. */
export function ByLevel(parts: Record<LevelId, ReactNode>) {
  const level = useLevel(), known = useChosen() !== null; // unknown on the server: better nothing for a moment than the wrong level
  return <span className={known ? "contents" : "invisible"}>{parts[level]}</span>; // a span, because some of these texts are inside a paragraph
}

export function LevelSwitch() {
  const current = useLevel(), level = useChosen() ? current : null; // nothing is marked before the first choice
  return (
    <span role="group" aria-label="Level" className="inline-flex rounded-lg bg-tint p-0.5">
      {LEVELS.map((l) => (
        <button key={l.id} onClick={() => setLevel(l.id)} aria-pressed={level === l.id} className={`h-9 rounded-md px-2.5 font-serif text-ui font-semibold transition-colors md:h-8 ${level === l.id ? "bg-mark text-on-mark" : "text-muted hover:text-ink"}`}>{l.name}</button>
      ))}
    </span>
  );
}

/** The start page: Today for students, the product page for visitors.
    The server makes the product page. A small script in layout.tsx hides it from students before they see it. */
export default function Home() {
  const chosen = useChosen();
  return chosen ? <Today /> : <Landing shown={chosen === false} />;
}

function Today() {
  const level = getLevel(useLevel());
  return <Page><PageHead title="Today" meta={`German ${level.name}, step by step to the exam ${level.exam}`} /><Dashboard key={level.id} /></Page>;
}
