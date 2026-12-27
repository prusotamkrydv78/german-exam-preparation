"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { useBest } from "@/lib/scores";

export default function SetLink({ id, title, topic, total }: { id: string; title: string; topic: string; total: number }) {
  const best = useBest(id);
  const perfect = best === total;
  return (
    <Link href={id.startsWith("hoeren/") ? `/${id}` : id.startsWith("a1-formular/") ? `/schreiben/${id.split("/")[1]}` : `/lesen/${id}`} className="flex min-h-14 items-center gap-3 px-5 py-2.5 transition-colors hover:bg-tint">
      <span className="min-w-0 flex-1"><span className="block font-medium leading-snug">{title}</span><span className="block text-sm text-muted">{topic}</span></span>
      <span className={`flex items-center gap-1 text-sm tabular-nums ${perfect ? "text-good" : "text-muted"}`}>
        {perfect && <Check size={16} strokeWidth={2} aria-hidden />}
        {best === null ? "New" : `Best ${best} / ${total}`}
      </span>
      <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
    </Link>
  );
}
