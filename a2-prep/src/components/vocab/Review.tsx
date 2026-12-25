"use client";

import { useState } from "react";
import Link from "next/link";
import { TOPICS, type Topic } from "@/data/vocab";
import { isDue, useProgress } from "@/lib/vocabProgress";
import { Flashcards } from "./Trainer";

export default function Review() {
  const progress = useProgress();
  // Freeze the deck when the session starts, so grading doesn't reshuffle it.
  const [deck, setDeck] = useState<Topic | null>(null);
  const due = TOPICS.flatMap((t) => t.words).filter((w) => isDue(progress, w.id));

  if (deck) return <Flashcards topic={deck} limit={deck.words.length} onRestart={() => setDeck(null)} />;

  if (!due.length)
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center">
        <p className="text-2xl font-semibold">Nothing to review 🎉</p>
        <p className="mt-2 text-muted">Learn a new topic, and its words will come back here.</p>
        <Link href="/vocab" className="mt-6 inline-block rounded-xl bg-accent px-6 py-3 font-medium text-paper">Choose a topic</Link>
      </div>
    );

  return (
    <div className="rounded-2xl border border-line bg-surface p-10 text-center">
      <p className="text-5xl font-semibold">{due.length}</p>
      <p className="mt-2 text-muted">word{due.length > 1 ? "s" : ""} due today</p>
      <button
        onClick={() => setDeck({ id: "review", title: "Review", icon: "", group: "", words: due })}
        className="mt-6 rounded-xl bg-accent px-6 py-3 font-medium text-paper hover:opacity-90"
      >
        Start review
      </button>
    </div>
  );
}
