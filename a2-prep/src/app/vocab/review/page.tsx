import type { Metadata } from "next";
import Link from "next/link";
import Review from "@/components/vocab/Review";

export const metadata: Metadata = { title: "Review due words" };

export default function ReviewPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/vocab" className="text-sm text-muted hover:text-ink">← All topics</Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight">Review</h1>
      <p className="mt-2 text-muted">Words from every topic that are due today. Do this first, every day.</p>
      <div className="mt-8"><Review /></div>
    </div>
  );
}
