import Link from "next/link";

const modules = [
  { name: "Lesen", en: "Reading", href: "/lesen", ready: true, blurb: "4 parts, 30 minutes. Learn each part, then practise with explained answers." },
  { name: "Hören", en: "Listening", ready: false, blurb: "Coming next." },
  { name: "Schreiben", en: "Writing", ready: false, blurb: "Coming soon." },
  { name: "Sprechen", en: "Speaking", ready: false, blurb: "Coming soon." },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className="py-16 sm:py-24 max-w-2xl">
        <p className="text-sm font-medium text-accent">Goethe-Zertifikat A2 · for learners in Nepal</p>
        <h1 className="mt-3 text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1]">
          Understand the exam. Then practise it, one part at a time.
        </h1>
        <p className="mt-5 text-lg text-muted leading-relaxed">
          Every practice question comes with an explanation: why the right answer is right, and
          which trap the wrong answers set. Free, no sign-up.
        </p>
        <Link
          href="/lesen"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-medium text-paper hover:opacity-90"
        >
          Start with Lesen <span aria-hidden>→</span>
        </Link>
      </section>

      <Link
        href="/vocab"
        className="mb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 hover:border-accent transition-colors"
      >
        <div>
          <p className="text-sm font-medium text-accent">Wortschatz</p>
          <h2 className="mt-1 text-xl font-semibold">Vocabulary, topic by topic</h2>
          <p className="mt-1 text-muted">18 topics with audio, flashcards, quizzes and a der/die/das game.</p>
        </div>
        <span className="font-medium text-accent">Learn words →</span>
      </Link>

      <section className="pb-20">
        <h2 className="text-sm font-medium text-muted mb-4">The four modules</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((m) =>
            m.ready ? (
              <Link
                key={m.name}
                href={m.href!}
                className="group rounded-xl border border-line bg-surface p-5 hover:border-accent transition-colors"
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-semibold">{m.name}</h3>
                  <span className="text-sm text-muted">{m.en}</span>
                </div>
                <p className="mt-2 text-sm text-muted leading-relaxed">{m.blurb}</p>
                <p className="mt-4 text-sm font-medium text-accent group-hover:underline">Open →</p>
              </Link>
            ) : (
              <div key={m.name} className="rounded-xl border border-dashed border-line p-5 opacity-60">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-semibold">{m.name}</h3>
                  <span className="text-sm text-muted">{m.en}</span>
                </div>
                <p className="mt-2 text-sm text-muted">{m.blurb}</p>
              </div>
            ),
          )}
        </div>
      </section>
    </div>
  );
}
