import type { Metadata } from "next";
import Link from "next/link";
import { LESEN_OVERVIEW, TEILE } from "@/data/lesen";

export const metadata: Metadata = { title: "Lesen (Reading)" };

export default function LesenPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-sm font-medium text-accent">Module 1 of 4</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Lesen</h1>
      <p className="mt-2 text-lg text-muted">Reading · the first part of the written exam</p>

      <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {LESEN_OVERVIEW.facts.map((f) => (
          <div key={f.label} className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-xs text-muted">{f.label}</dt>
            <dd className="mt-1 font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 rounded-xl bg-accent-soft p-5">
        <p className="text-sm font-semibold text-accent">The one idea to remember</p>
        <p className="mt-1 leading-relaxed">{LESEN_OVERVIEW.bigIdea}</p>
      </div>

      <h2 className="mt-12 text-xl font-semibold">The four parts</h2>
      <ol className="mt-4 space-y-3">
        {TEILE.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/lesen/${t.slug}`}
              className="group flex gap-5 rounded-xl border border-line bg-surface p-5 hover:border-accent transition-colors"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tint font-semibold">
                {t.number}
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="font-semibold">{t.name}</h3>
                  <span className="text-sm text-muted italic">{t.german}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{t.textType}</p>
                <p className="mt-1 text-sm text-muted">{t.task} · about {t.minutes} min</p>
              </div>
              <span className="self-center text-muted group-hover:text-accent" aria-hidden>→</span>
            </Link>
          </li>
        ))}
      </ol>

      <h2 className="mt-12 text-xl font-semibold">Rules</h2>
      <ul className="mt-4 space-y-2 text-muted leading-relaxed list-disc pl-5">
        {LESEN_OVERVIEW.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
