import type { Metadata } from "next";
import { Goal, Road, Stop } from "@/components/Route";
import Scene from "@/components/Scene";
import { Bar, Page, PageHead, SectionTitle, Sign, btn, panel } from "@/components/ui";

// The design system on one page, made from the real parts. Look here before you build a new screen.
export const metadata: Metadata = { title: "Design system", robots: { index: false } };

const COLORS: [string, string, string][] = [
  ["bg-paper", "paper", "The page"], ["bg-surface", "surface", "Panels and inputs"], ["bg-tint", "tint", "Hover and quiet fills"],
  ["bg-ink", "ink", "Text and main buttons"], ["bg-muted", "muted", "Second text"], ["bg-mark", "mark", "You are here"],
  ["bg-good", "good", "Right"], ["bg-bad", "bad", "Wrong, delete"], ["bg-warn", "warn", "Almost right"],
  ["bg-der", "der", "Masculine nouns"], ["bg-die", "die", "Feminine nouns"], ["bg-das", "das", "Neuter nouns"],
];
const RULES = [
  "One yellow sign on a screen, and only for the next thing to do. Small yellow marks show what is chosen or new. Yellow never decorates.",
  "Progress is always the road: a line with stops, from the first Hallo to the exam.",
  "German is set in the serif, so students see at once which words to learn. Everything else is Gabarito for titles and Figtree for text.",
  "Panels only hold things that belong together, such as a form. Lists stand on the page without a box.",
  "Corners are 8, 12 or 20 pixels. A corner inside another one is smaller.",
  "Every button says what happens: Start lesson, Log in, Save sound.",
  "The train in the picture always shows real progress. It never drives for decoration.",
  "Things move only as an answer to a tap.",
];

export default function P() {
  return (
    <Page>
      <PageHead title="Design system" meta="The parts every screen is built from" />
      <div className="space-y-14">
        <section><SectionTitle title="Rules" /><ul className="max-w-[70ch] divide-y divide-line border-y border-line">{RULES.map((x) => <li key={x} className="py-3">{x}</li>)}</ul></section>
        <section><SectionTitle title="Colours" /><ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">{COLORS.map(([c, n, use]) => <li key={n}><span className={`block h-16 rounded-lg border border-line ${c}`} /><span className="mt-1.5 block font-medium">{n}</span><span className="block text-sm text-muted">{use}</span></li>)}</ul></section>
        <section><SectionTitle title="Type" />
          <div className="space-y-4">
            <p className="font-sign text-5xl font-semibold">Gabarito for titles</p>
            <p className="text-lg">Figtree for everything people read and tap. Main text is 16 or 18 pixels.</p>
            <p lang="de" className="font-serif text-3xl font-medium">Ich heiße Anil. Und du?</p>
            <p lang="ne" className="text-lg">नेपाली पाठ फोनकै अक्षरमा देखिन्छ।</p>
          </div>
        </section>
        <section><SectionTitle title="Buttons" /><div className="flex flex-wrap items-center gap-3"><span className={btn.primary}>Start lesson</span><span className={btn.secondary}>Show a sample</span><span className={btn.small}>Tips</span><span className="rounded-lg bg-mark p-3"><span className={btn.sign}>Start lesson</span></span></div></section>
        <section><SectionTitle title="The sign and the road" />
          <div className="max-w-2xl"><Road>
            <Stop state="done" mark="1" title="Hello!" meta="Greet people and say who you are" href="/learn/101" />
            <Stop state="here" mark="2" title="Numbers, address, phone" meta="Give your age, address and phone number" progress={{ value: 2, total: 6 }} action="Go on" href="/learn/102" />
            <Stop state="ahead" mark="3" title="My family" meta="Talk about your family" href="/learn/103" />
          </Road><Goal title="Start Deutsch 1" meta="The A1 exam" href="/exam" /></div>
        </section>
        <section><SectionTitle title="The trip" /><Scene at={0.4} from="Hallo" to="A1" label="A train on the way from Nepal to Germany" className="h-56 rounded-xl" /></section>
        <section><SectionTitle title="Panel, sign and bar" /><div className="grid gap-4 sm:grid-cols-2"><div className={`${panel} p-5`}>A panel holds one thing, such as a form or a task.<Bar value={3} total={8} className="mt-4" /></div><Sign>A sign shows the next step.</Sign></div></section>
      </div>
    </Page>
  );
}
