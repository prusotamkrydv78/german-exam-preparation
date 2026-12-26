"use client";

import { useState } from "react";
import type { Topic } from "@/data/vocab";
import Trainer from "./Trainer";
import WriteTest from "./WriteTest";
import CategoryLearn from "./CategoryLearn";

type Tab = "meaning" | "lessons" | "test";

export default function ClassTabs({ topic }: { topic: Topic }) {
  const [tab, setTab] = useState<Tab>("meaning");
  const btn = (t: Tab, text: string) => (
    <button
      onClick={() => setTab(t)}
      aria-pressed={tab === t}
      className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${tab === t ? "bg-surface shadow-sm text-ink" : "text-muted hover:text-ink"}`}
    >
      {text}
    </button>
  );
  return (
    <div>
      <div className="flex gap-1 rounded-xl bg-tint p-1">
        {btn("meaning", "🗂️ By meaning")}
        {btn("lessons", "📚 Lessons")}
        {btn("test", "✍️ Full test")}
      </div>
      <div className="mt-6">
        {tab === "meaning" && <CategoryLearn words={topic.words} />}
        {tab === "lessons" && <Trainer topic={topic} />}
        {tab === "test" && <WriteTest topic={topic} />}
      </div>
    </div>
  );
}
