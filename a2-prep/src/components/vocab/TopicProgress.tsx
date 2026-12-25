"use client";

import { isKnown, useProgress } from "@/lib/vocabProgress";

export default function TopicProgress({ ids }: { ids: string[] }) {
  const p = useProgress();
  const known = ids.filter((id) => isKnown(p, id)).length;
  const pct = Math.round((known / ids.length) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-muted">
        <span>{known} / {ids.length} known</span>
        {pct === 100 && <span className="text-good font-medium">Done ✓</span>}
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-tint overflow-hidden">
        <div className="h-full bg-good transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
