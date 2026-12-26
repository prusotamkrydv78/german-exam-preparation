"use client";

import { useState } from "react";
import type { Topic } from "@/data/vocab";
import Trainer from "./Trainer";
import WriteTest from "./WriteTest";

export default function ClassTabs({ topic }: { topic: Topic }) {
  const [tab, setTab] = useState<"learn" | "test">("learn");
  const btn = (t: typeof tab, text: string) => (
    <button
      onClick={() => setTab(t)}
      aria-pressed={tab === t}
      className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === t ? "bg-surface shadow-sm text-ink" : "text-muted hover:text-ink"}`}
    >
      {text}
    </button>
  );
  return (
    <div>
      <div className="flex gap-1 rounded-xl bg-tint p-1 max-w-md">
        {btn("learn", "1 · Learn")}
        {btn("test", "2 · Writing test")}
      </div>
      <div className="mt-6">{tab === "learn" ? <Trainer topic={topic} /> : <WriteTest topic={topic} />}</div>
    </div>
  );
}
