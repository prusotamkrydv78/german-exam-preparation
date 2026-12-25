"use client";

import { useBest } from "@/lib/scores";

export default function BestScore({ id, total }: { id: string; total: number }) {
  const best = useBest(id);
  if (best === null) return <span className="text-muted">Not tried yet</span>;
  const perfect = best === total;
  return (
    <span className={perfect ? "text-good font-medium" : "text-muted"}>
      Best: {best}/{total}
      {perfect ? " ✓" : ""}
    </span>
  );
}
