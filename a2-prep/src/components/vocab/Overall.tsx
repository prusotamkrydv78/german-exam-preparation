"use client";

import Link from "next/link";

import { isDue, isKnown, useProgress } from "@/lib/vocabProgress";

export default function Overall({ ids }: { ids: string[] }) {
  const p = useProgress();
  const known = ids.filter((id) => isKnown(p, id)).length;
  const due = ids.filter((id) => isDue(p, id)).length;
  return (
    <dl className="grid grid-cols-3 gap-3">
      <div className="rounded-xl border border-line bg-surface p-4">
        <dt className="text-xs text-muted">Words known</dt>
        <dd className="mt-1 text-2xl font-semibold">{known}<span className="text-base text-muted"> / {ids.length}</span></dd>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <dt className="text-xs text-muted">Due for review</dt>
        <dd className={`mt-1 text-2xl font-semibold ${due ? "text-accent" : ""}`}>{due}</dd>
        {due > 0 && <Link href="/vocab/review" className="mt-1 inline-block text-sm font-medium text-accent hover:underline">Review now →</Link>}
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <dt className="text-xs text-muted">Goal per day</dt>
        <dd className="mt-1 text-2xl font-semibold">1 <span className="text-base text-muted">topic</span></dd>
      </div>
    </dl>
  );
}
