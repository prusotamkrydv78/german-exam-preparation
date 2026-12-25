import Link from "next/link";
import Dashboard from "@/components/Dashboard";
import { Container, SectionTitle } from "@/components/ui";
import { TOPICS } from "@/data/vocab";
import { TEILE } from "@/data/lesen";

const wordCount = TOPICS.reduce((n, t) => n + t.words.length, 0);
const setCount = TEILE.reduce((n, t) => n + t.sets.length, 0);

const modules = [
  { name: "Lesen", en: "Reading", href: "/lesen", meta: `4 parts · ${setCount} practice sets` },
  { name: "Wörter", en: "Vocabulary", href: "/vocab", meta: `${TOPICS.length} topics · ${wordCount.toLocaleString()} words` },
  { name: "Hören", en: "Listening", meta: "Coming next" },
  { name: "Schreiben", en: "Writing", meta: "Coming soon" },
  { name: "Sprechen", en: "Speaking", meta: "Coming soon" },
];

export default function Home() {
  return (
    <Container size="lg">
      <section className="pt-10 pb-10 sm:pt-14">
        <p className="text-sm font-medium text-accent">Goethe-Zertifikat A2 · for learners in Nepal</p>
        <h1 className="mt-2 max-w-2xl text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          A little every day. Pass in January.
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted leading-relaxed">
          Your plan for today is below. Progress is saved on this device. No sign-up.
        </p>
      </section>

      <Dashboard />

      <section className="mt-16">
        <SectionTitle title="Everything" meta="Pick any module" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {modules.map((m) =>
            m.href ? (
              <Link key={m.name} href={m.href} className="group rounded-2xl border border-line bg-surface p-5 hover:border-accent transition-colors">
                <p className="text-lg font-semibold">{m.name}</p>
                <p className="text-sm text-muted">{m.en}</p>
                <p className="mt-4 text-xs text-muted">{m.meta}</p>
              </Link>
            ) : (
              <div key={m.name} className="rounded-2xl border border-dashed border-line p-5 opacity-60">
                <p className="text-lg font-semibold">{m.name}</p>
                <p className="text-sm text-muted">{m.en}</p>
                <p className="mt-4 text-xs text-muted">{m.meta}</p>
              </div>
            ),
          )}
        </div>
      </section>
    </Container>
  );
}
