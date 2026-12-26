"use client";

import Link from "next/link";
import { ALL_WORDS } from "@/data/allWords";
import { isDue, isStarted, pickWeakest, useProgress } from "@/lib/vocabProgress";
import { useSession } from "./session/Session";
import Karteikasten from "./Karteikasten";
import { btn, panel } from "./ui";

const CAP = 20;

export default function Review() {
  const p = useProgress();
  const { open, node } = useSession();
  const met = ALL_WORDS.filter((w) => isStarted(p, w.id));
  const due = met.filter((w) => isDue(p, w.id));
  const batch = pickWeakest(due, p, CAP);

  return (
    <div className="space-y-4">
      <section className={`${panel} p-5 sm:p-6`}>
        {due.length > 0 ? (
          <>
            <p className="text-4xl font-medium tabular-nums tracking-tight">{due.length > 60 ? "60+" : due.length} <span className="text-xl text-muted">{due.length === 1 ? "word" : "words"} due</span></p>
            <p className="mt-1 text-muted">{due.length > CAP ? `Start with ${CAP}, the weakest first. The rest can wait.` : "The weakest come first"}</p>
            <button onClick={() => open({ title: "Review", mode: "review", words: batch, pool: ALL_WORDS })} className={`${btn.primary} mt-4 w-full sm:w-auto`}>Review {batch.length} {batch.length === 1 ? "word" : "words"}</button>
          </>
        ) : met.length > 0 ? (
          <>
            <h2 className="text-xl font-medium">Nothing due today</h2>
            <p className="mt-1 text-muted">Your words come back when you are about to forget them. Learn new ones, or practise anyway.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/vocab" className={btn.primary}>Learn new words</Link>
              <button onClick={() => open({ title: "Weakest words", mode: "cards", words: met, pool: ALL_WORDS })} className={btn.secondary}>Practise weakest</button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl font-medium">Your card box is empty</h2>
            <p className="mt-1 text-muted">Learn your first 12 words and they come back here tomorrow</p>
            <Link href="/vocab" className={`${btn.primary} mt-4`}>Choose a topic</Link>
          </>
        )}
      </section>
      <section className={`${panel} p-5 sm:p-6`}>
        <h2 className="text-lg font-medium">Your card box</h2>
        <p className="mb-5 mt-1 text-[15px] text-muted">Remember a word on the day it is due and its card moves right. Forget it, and it goes back to the first slot.</p>
        <Karteikasten words={met} />
      </section>
      {node}
    </div>
  );
}
