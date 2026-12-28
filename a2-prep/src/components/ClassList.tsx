"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { isKnown, useProgress } from "@/lib/vocabProgress";
import { useAllBest } from "@/lib/scores";
import { Bar, panel } from "./ui";

type Row = { href: string; title: string; note: string; ids: string[]; testId?: string };

export default function ClassList({ rows }: { rows: Row[] }) {
  const p = useProgress();
  const best = useAllBest();
  return (
    <ul className={`${panel} divide-y divide-line overflow-hidden`}>
      {rows.map((r) => {
        const known = r.ids.filter((id) => isKnown(p, id)).length;
        const score = r.testId ? best[r.testId] : undefined;
        return (
          <li key={r.href}>
            <Link href={r.href} className="flex items-center gap-4 px-5 py-5 transition-colors hover:bg-tint">
              <span className="min-w-0 flex-1">
                <span className="block font-sign text-2xl font-bold leading-tight">{r.title}</span>
                <span className="block text-ui text-muted">{r.note}</span>
                <span className="mt-2.5 flex items-center gap-3"><Bar value={known} total={r.ids.length} className="max-w-72 flex-1" /><span className="text-sm tabular-nums text-muted">{known} / {r.ids.length} known</span></span>
              </span>
              {score !== undefined && <span className="text-right text-sm text-muted">Best test<span className="block text-lg font-medium tabular-nums text-ink">{score}%</span></span>}
              <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
