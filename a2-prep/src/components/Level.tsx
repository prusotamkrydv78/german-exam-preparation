"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LEVELS, getLevel, type LevelId } from "@/data/levels";
import { setLevel, useChosen, useLevel } from "@/lib/level";
import { useMe } from "@/lib/me";
import Dashboard from "./Dashboard";
import { Page, PageHead, panel } from "./ui";

/** Shows what belongs to the student's level. */
export function ByLevel(parts: Record<LevelId, ReactNode>) {
  return <>{parts[useLevel()]}</>;
}

export function LevelSwitch() {
  const current = useLevel(), level = useChosen() ? current : null; // nothing is marked before the first choice
  return (
    <span role="group" aria-label="Level" className="inline-flex rounded-lg bg-tint p-0.5">
      {LEVELS.map((l) => (
        <button key={l.id} onClick={() => setLevel(l.id)} aria-pressed={level === l.id} className={`h-9 rounded-md px-2.5 font-serif text-[15px] font-semibold transition-colors md:h-8 ${level === l.id ? "bg-mark text-[#1b1b1a]" : "text-muted hover:text-ink"}`}>{l.name}</button>
      ))}
    </span>
  );
}

/** The start page: a new student chooses a level first. */
export default function Home() {
  const chosen = useChosen();
  if (chosen) return <Today />;
  // Made on the server too, so search engines can read it. Hidden there, so students who have chosen don't see it flash.
  return <div className={chosen === null ? "invisible" : ""}><Welcome /></div>;
}

function Today() {
  const level = getLevel(useLevel());
  return <Page><PageHead title="Today" meta={`German ${level.name}, step by step to the exam ${level.exam}`} /><Dashboard key={level.id} /></Page>;
}

function Welcome() {
  const me = useMe();
  return (
    <Page>
      <PageHead title="Learn German, step by step" meta="Free, with Nepali meanings, sound and practice for the exam. Learn alone or with a group." />
      <h2 className="mb-3 text-lg font-medium">Where do you start?</h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {LEVELS.map((l) => (
          <li key={l.id}>
            <button onClick={() => setLevel(l.id)} className={`${panel} flex h-full w-full items-start gap-4 p-5 text-left transition-colors hover:bg-tint sm:p-6`}>
              <span className="rounded-t-lg rounded-b-[3px] bg-mark px-3 py-1.5 font-serif text-2xl font-semibold text-[#1b1b1a]">{l.name}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-medium leading-snug">{l.who}</span>
                <span className="mt-1 block leading-relaxed text-muted">{l.learn}</span>
                <span className="mt-3 block text-sm text-muted">{l.stages.length} stages, then the exam {l.exam}</span>
              </span>
              <ChevronRight size={20} strokeWidth={1.5} className="mt-1 shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-5 max-w-[65ch] leading-relaxed text-muted">Not sure? Take A1. You can change the level at any time, and every word you learn counts in both.{!me && <> Already have an account? <Link href="/login" className="text-ink underline underline-offset-4">Log in</Link></>}</p>
    </Page>
  );
}
