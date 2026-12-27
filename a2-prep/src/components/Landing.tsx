"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Volume2, X } from "lucide-react";
import { LESSONS, lineKey, type Pair } from "@/data/lessons";
import { LEVELS, type LevelId } from "@/data/levels";
import { levelWords } from "@/data/path";
import { sayLine, stopAudio } from "@/lib/audio";
import { setLevel } from "@/lib/level";
import { useMe } from "@/lib/me";
import { INTERVALS } from "@/lib/schedule";
import { lang } from "@/lib/settings";
import { SITE } from "@/lib/site";
import Scene from "./Scene";
import { Two } from "./session/lesson";
import { btn } from "./ui";

// The page for visitors who have not started yet. Everything on it is the real product: the dialogue is
// from lesson 1 and every number is counted from the course, so nothing here can become untrue by itself.
const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-8";
const start = (id: LevelId) => { setLevel(id); window.scrollTo(0, 0); };

/** One language only: a heading twice would be too heavy. */
function One({ t }: { t: Pair }) {
  const ne = lang.use() === "ne";
  return <span lang={ne ? "ne" : "en"}>{t[ne ? 1 : 0]}</span>;
}
const Head = ({ t }: { t: Pair }) => <h2 className="text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-balance sm:text-6xl"><One t={t} /></h2>;

export default function Landing({ shown }: { shown: boolean }) {
  const me = useMe();
  if (shown && me) return <div className="landing landing-on -mb-12"><Top /><Levels /></div>; // has an account, only the level is missing
  return (
    <div className={`landing ${shown ? "landing-on" : ""} -mb-12`}>
      <Top />
      <Hero />
      <Levels />
      <How />
      <ExamPart />
      <Questions />
      <End />
    </div>
  );
}

function Top() {
  const me = useMe(), l = lang.use();
  return (
    <header className="bg-[var(--scene-sky)]">
      <div className={`${wrap} flex h-16 items-center justify-between gap-2`}>
        <span className="whitespace-nowrap text-lg font-sign font-bold">{SITE.replace(/ Nepal$/, "")}<span className="max-[374px]:hidden"> Nepal</span></span>
        <span className="flex items-center gap-1 sm:gap-3">
          <span role="group" aria-label="Language" className="flex">
            {([["ne", "नेपाली"], ["en", "English"]] as const).map(([id, name]) => (
              <button key={id} lang={id} onClick={() => lang.set(l === id ? "both" : id)} aria-pressed={l === id} className={`h-11 px-2 text-ui underline-offset-4 ${l === id ? "font-medium underline" : "hover:underline"}`}>{name}</button>
            ))}
          </span>
          {!me && <Link href="/login" className="-mr-2 flex h-11 items-center whitespace-nowrap rounded-lg px-2 text-ui font-medium underline-offset-4 hover:underline"><One t={["Log in", "लगइन"]} /></Link>}
        </span>
      </div>
    </header>
  );
}

function Hero() {
  const stages = LEVELS.reduce((s, x) => s + x.stages.length, 0);
  const words = new Set(LEVELS.flatMap((x) => levelWords(x.id).map((w) => w.id))).size;
  const [at, setAt] = useState(0.16);
  const leave = () => { setAt(0.8); setTimeout(() => document.getElementById("trip")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60); }; // the answer makes the card taller first
  return (
    <section className="flex min-h-[calc(100svh-4rem)] flex-col bg-[var(--scene-sky)]">
      <div className={`${wrap} relative z-10 grid flex-1 content-start gap-8 pb-4 pt-4 sm:pt-6 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-14`}>
        <div>
          <h1 className="text-[3.25rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-balance sm:text-7xl lg:text-[4.75rem]">Learn German, explained in Nepali</h1>
          <p lang="ne" className="mt-5 text-2xl font-medium leading-snug">जर्मन भाषा सिक्नुहोस्, नेपालीमा बुझेर।</p>
          <p className="mt-3 max-w-[44ch] text-lg leading-relaxed"><One t={[`From your first Hallo to the A2 exam: ${stages} stages and ${words} words with sound. Free, without advertisements.`, `पहिलो Hallo देखि A2 परीक्षासम्म: ${stages} चरण र आवाजसहित ${words} शब्द। निःशुल्क, विज्ञापन बिना।`]} /></p>
          <a href="#start" className={`${btn.primary} mt-6 h-14 px-8 text-lg`}><One t={["Start learning", "सिक्न सुरु गर्नुहोस्"]} /></a>
        </div>
        <Talk onRight={leave} />
      </div>
      <div id="trip" className="lg:-mt-28"><Scene at={at} from="Kathmandu" to="Berlin" className="h-56 sm:aspect-[16/4.6] sm:h-auto [&&]:bg-transparent" /></div>
    </section>
  );
}

/** Anil asks the visitor. It works before any choice or account. */
function Talk({ onRight }: { onRight: () => void }) {
  const router = useRouter();
  const line = LESSONS[101][0].talk[0];
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => stopAudio, []);
  const answers: [string, Pair][] = [
    ["Gute Nacht!", ["That means good night. Listen to his question again.", "यसको अर्थ शुभ रात्री हो। प्रश्न फेरि सुन्नुहोस्।"]],
    ["Ich heiße Maya.", ["You just introduced yourself in German: my name is Maya.", "तपाईंले जर्मनमा आफ्नो परिचय दिनुभयो: मेरो नाम माया हो।"]],
    ["Danke!", ["That means thank you. Listen to his question again.", "यसको अर्थ धन्यवाद हो। प्रश्न फेरि सुन्नुहोस्।"]],
  ];
  const right = picked === answers[1][0], note = answers.find(([a]) => a === picked)?.[1];
  return (
    <div className="relative rounded-xl rounded-bl-md bg-surface p-5 sm:p-6">
      <p className="flex items-center gap-3">
        <button onClick={() => void sayLine(lineKey(101, 0, 0), line.de)} aria-label="Listen to Anil" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-mark text-on-mark transition-transform active:scale-95"><Volume2 size={24} strokeWidth={1.75} aria-hidden /></button>
        <span className="font-medium"><One t={["Anil asks you", "अनिल तपाईंलाई सोध्छन्"]} /></span>
      </p>
      <p lang="de" className="mt-4 font-serif text-3xl font-medium leading-[1.15] sm:text-[2.6rem]">{line.de}</p>
      <div role="group" aria-label="Your answer" className="mt-6 flex flex-wrap gap-2.5">
        {answers.map(([a]) => {
          const on = picked === a, Icon = right ? Check : X;
          return <button key={a} lang="de" onClick={() => { setPicked(a); if (a === answers[1][0]) onRight(); }} aria-pressed={on} className={`flex min-h-12 items-center gap-2 rounded-lg border-2 px-4 font-serif text-lg font-medium transition-colors ${on ? (right ? "border-good bg-good-soft" : "border-bad bg-bad-soft") : "border-line hover:border-ink"}`}>{a}{on && <Icon size={18} strokeWidth={2.25} aria-hidden />}</button>;
        })}
      </div>
      <div aria-live="polite" className="mt-4 min-h-20">
        {!picked && <p className="text-muted"><One t={["Give the right answer and the train leaves", "सही जवाफ दिनुहोस्, रेल चल्छ"]} /></p>}
        {note && <div key={picked} className="rise"><Two t={note} className="text-lg leading-relaxed" />
          {right && <button onClick={() => { setLevel("a1"); router.push("/learn/101"); }} className={`${btn.primary} mt-4`}><One t={["Go on with lesson 1", "पाठ १ मा जानुहोस्"]} /></button>}
        </div>}
      </div>
    </div>
  );
}

/** The two halves of the trip. */
function Levels() {
  const can: Record<LevelId, Pair> = {
    a1: ["Say hello, count, shop, ask the way and talk about yourself", "अभिवादन गर्न, गन्न, किनमेल गर्न, बाटो सोध्न र आफ्नो बारेमा भन्न"],
    a2: ["Talk about your past, plans and opinions, and write short letters", "बितेका कुरा, योजना र विचार भन्न, अनि छोटा चिठी लेख्न"],
  };
  const look: Record<LevelId, string> = { a1: "bg-[#1f6b57] text-white", a2: "bg-[#b8452f] text-white" };
  return (
    <section id="start" className={`${wrap} scroll-mt-4 py-16 sm:py-24`}>
      <Head t={["Where do you start?", "कहाँबाट सुरु गर्ने?"]} />
      <Two t={["Not sure? Take A1. You can change at any time, and every word you learn counts in both.", "थाहा छैन? A1 बाट सुरु गर्नुहोस्। जुनसुकै बेला बदल्न सकिन्छ, र सिकेका शब्द दुवैमा गनिन्छन्।"]} className="mt-3 max-w-[60ch] text-lg leading-relaxed" />
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {LEVELS.map((l) => (
          <div key={l.id} className={`flex flex-col overflow-hidden rounded-xl ${look[l.id]}`}>
            <button onClick={() => start(l.id)} className="group flex flex-1 flex-col items-start p-6 text-left sm:p-8">
              <span className="flex w-full items-start justify-between gap-4">
                <span className="font-sign text-[7rem] font-extrabold leading-[0.8] tracking-[-0.05em] sm:text-[10rem]">{l.name}</span>
                <span className="mt-1 text-right font-medium">{l.exam}</span>
              </span>
              <span className="mt-8 block font-sign text-2xl font-bold sm:text-3xl"><One t={[l.who, l.id === "a1" ? "म जर्मनमा नयाँ हुँ" : "मलाई आधारभूत कुरा आउँछ"]} /></span>
              <span className="mt-2 block max-w-[42ch] text-lg leading-relaxed"><One t={can[l.id]} /></span>
              <span className="mt-7 inline-flex h-13 items-center rounded-lg bg-mark px-6 text-lg font-semibold text-on-mark transition-opacity group-hover:opacity-90"><One t={[`Start ${l.name}`, `${l.name} सुरु गर्नुहोस्`]} /></span>
            </button>
            <details className="border-t border-white/25 px-6 sm:px-8">
              <summary className="cursor-pointer py-4 font-medium"><One t={[`See all ${l.stages.length} stages`, `सबै ${l.stages.length} चरण हेर्नुहोस्`]} /></summary>
              <ol className="list-decimal gap-x-8 pb-6 pl-6 leading-loose sm:columns-2">{l.stages.map((s) => <li key={s.title}>{s.title}</li>)}</ol>
            </details>
          </div>
        ))}
      </div>
    </section>
  );
}

const FORMS: [string, string, string][] = [["ich", "e", "म"], ["du", "st", "तिमी"], ["Maya", "t", "माया"], ["wir", "en", "हामी"]];
/** The visitor changes the person and sees the ending change. */
function Endings() {
  const [i, setI] = useState(0);
  const [who, end] = FORMS[i];
  return (
    <div className="rounded-xl bg-surface p-6 sm:p-8">
      <div role="group" aria-label="Person" className="flex flex-wrap gap-2">
        {FORMS.map(([w, , ne], k) => <button key={w} onClick={() => setI(k)} aria-pressed={i === k} className={`flex min-h-12 items-baseline gap-2 rounded-lg px-4 pt-2.5 transition-colors ${i === k ? "bg-ink text-paper" : "bg-tint hover:bg-line"}`}><span lang="de" className="font-serif text-lg font-medium">{w}</span><span lang="ne" className="text-sm">{ne}</span></button>)}
      </div>
      <p lang="de" aria-live="polite" className="mt-8 font-serif text-4xl font-medium leading-tight sm:text-5xl">{who[0].toUpperCase() + who.slice(1)} wohn<mark key={i} className="rise inline-block rounded-md bg-mark px-1.5 text-on-mark">{end}</mark> in Kathmandu.</p>
      <p lang="ne" className="mt-5 text-lg text-muted">व्यक्ति बदलिँदा क्रियाको अन्त्य बदलिन्छ।</p>
    </div>
  );
}

/** The card box, to try: a word that was known moves on, a forgotten one starts again. */
function Boxes() {
  const days = INTERVALS.slice(1, 6);
  const [box, setBox] = useState(0);
  return (
    <div className="rounded-xl bg-surface p-6 sm:p-8">
      <div className="relative">
        <ol className="grid grid-cols-5 gap-1.5 sm:gap-2" aria-label="Days until the word comes back">
          {days.map((d, i) => <li key={d} className={`flex h-40 flex-col justify-end rounded-lg p-2 sm:p-3 ${i === box ? "bg-mark text-on-mark" : "bg-tint"} transition-colors`}><span className="font-sign text-2xl font-bold leading-none sm:text-3xl">{d}</span><span className="text-sm">{d === 1 ? "day" : "days"}</span></li>)}
        </ol>
        <div className="pointer-events-none absolute left-0 top-3 w-1/5 px-1 transition-transform duration-500 sm:px-2" style={{ transform: `translateX(${box * 100}%)` }}>
          <div className="rounded-md border border-line bg-surface px-1 py-2.5 text-center text-ink shadow-[0_3px_10px_rgb(18_49_44/0.18)]"><span lang="de" className="block font-serif text-base font-semibold sm:text-xl">Land</span><span lang="ne" className="block text-sm text-muted">देश</span></div>
        </div>
      </div>
      <p aria-live="polite" className="mt-5 text-lg"><One t={[`This word comes back ${days[box] === 1 ? "tomorrow" : `in ${days[box]} days`}`, `यो शब्द ${days[box] === 1 ? "भोलि" : `${days[box]} दिनमा`} फर्कन्छ`]} /></p>
      <div className="mt-4 flex gap-3">
        <button onClick={() => setBox(0)} className={`${btn.secondary} flex-1`}><One t={["Forgot it", "बिर्सेँ"]} /></button>
        <button onClick={() => setBox(Math.min(4, box + 1))} className={`${btn.primary} flex-1`}><One t={["I knew it", "थाहा थियो"]} /></button>
      </div>
    </div>
  );
}

function How() {
  return (
    <section className="bg-tint py-16 sm:py-24">
      <div className={`${wrap} space-y-16 sm:space-y-24`}>
        <div className="grid items-center gap-8 md:grid-cols-[1fr_1.25fr] md:gap-14">
          <div>
            <Head t={["Tap a person and watch the verb", "व्यक्ति थिच्नुहोस्, क्रिया हेर्नुहोस्"]} />
            <Two t={["You see how German works before you read the rule. Every rule is explained in Nepali, and a mistake in a lesson shows you the reason.", "नियम पढ्नुअघि नै जर्मन कसरी चल्छ देखिन्छ। हरेक नियम नेपालीमा बुझाइएको छ, र पाठमा गल्ती भएमा कारण देखिन्छ।"]} className="mt-4 text-lg leading-relaxed" />
          </div>
          <Endings />
        </div>
        <div className="grid items-center gap-8 md:grid-cols-[1.25fr_1fr] md:gap-14">
          <div className="md:order-2">
            <Head t={["Words come back before you forget them", "बिर्सनुअघि नै शब्द फर्कन्छन्"]} />
            <Two t={["Know a word, and it returns later and later. Forget it, and it starts again tomorrow.", "शब्द याद भए त्यो झन् ढिलो फर्कन्छ। बिर्सिए भोलिबाट फेरि सुरु हुन्छ।"]} className="mt-4 text-lg leading-relaxed" />
          </div>
          <Boxes />
        </div>
      </div>
    </section>
  );
}

function ExamPart() {
  const count = (k: "lesen" | "hoeren") => LEVELS.reduce((s, l) => s + l[k].reduce((n, t) => n + t.sets.length, 0), 0);
  const stages = LEVELS.reduce((s, l) => s + l.stages.length, 0);
  const rows: [string, Pair, string][] = [
    ["Hören", ["Listen as often as the exam allows, then read along", "परीक्षामा जति पटक सुन्न पाइन्छ त्यति नै सुन्नुहोस्, अनि पढ्नुहोस्"], `${count("hoeren")} sets`],
    ["Lesen", ["Signs, e-mails and adverts, with the reason for each answer", "सूचना, इमेल र विज्ञापन, हरेक उत्तरको कारणसहित"], `${count("lesen")} sets`],
    ["Schreiben", ["Messages with a checklist and a sample answer", "चेकलिस्ट र नमुना उत्तरसहित सन्देश लेखाइ"], `${stages} tasks`],
    ["Sprechen", ["Record yourself and compare with a sample", "आफ्नो आवाज रेकर्ड गरेर नमुनासँग दाँज्नुहोस्"], `${stages} tasks`],
  ];
  return (
    <section className="bg-[#12312c] text-white [&_.text-muted]:text-[#b5cbc4]">
      <div className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-16`}>
      <div>
        <Head t={["All four parts of the exam", "परीक्षाका चारै भाग"]} />
        <Two t={["Each level has one complete practice exam with a clock and points.", "हरेक तहमा समय र अङ्कसहित एउटा पूरा अभ्यास परीक्षा छ।"]} className="mt-4 text-lg leading-relaxed" />
      </div>
      <dl className="divide-y divide-white/20 border-y border-white/20">
        {rows.map(([name, t, n]) => (
          <div key={name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-5 sm:grid-cols-[11rem_1fr_auto]">
            <dt lang="de" className="font-serif text-3xl font-medium text-mark">{name}</dt>
            <dd className="order-last col-span-2 sm:order-none sm:col-span-1"><Two t={t} /></dd>
            <dd className="text-muted">{n}</dd>
          </div>
        ))}
      </dl>
      </div>
    </section>
  );
}

function Questions() {
  const all: [Pair, Pair][] = [
    [["What does it cost?", "कति पर्छ?"], ["Nothing. There are no advertisements either.", "निःशुल्क छ। विज्ञापन पनि छैन।"]],
    [["Do I need an account?", "खाता चाहिन्छ?"], ["No. Without one, your progress stays in this browser. With a free account it follows you to every device, and you can join groups. We don't ask for an email or phone number.", "चाहिँदैन। खाता नभए प्रगति यही ब्राउजरमा रहन्छ। निःशुल्क खाता बनाए जुनसुकै उपकरणमा पाइन्छ र समूहमा सहभागी हुन सकिन्छ। इमेल वा फोन नम्बर मागिँदैन।"]],
    [["Does it work without internet?", "इन्टरनेट बिना चल्छ?"], ["Yes, after you save the lessons and the sound once in Settings. Groups and the community need internet.", "चल्छ, Settings मा गएर पाठ र आवाज एक पटक सेभ गरेपछि। समूह र समुदायका लागि इन्टरनेट चाहिन्छ।"]],
    [["Has a teacher checked the texts?", "शिक्षकले पाठ जाँचेका छन्?"], ["Not yet. If something looks wrong, please tell us with the report button on the word cards.", "अझै छैन। कुनै कुरा गलत लागेमा शब्द कार्डमा भएको रिपोर्ट बटनबाट भन्नुहोस्।"]],
    [["Do you belong to the Goethe-Institut?", "यो Goethe-Institut को हो?"], ["No. This is an independent site. You register for the real exam at an exam centre.", "होइन। यो स्वतन्त्र साइट हो। वास्तविक परीक्षाको दर्ता परीक्षा केन्द्रमा हुन्छ।"]],
  ];
  return (
    <section className="py-16 sm:py-24">
      <div className={`${wrap} grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
        <Head t={["Good to know", "जान्नुपर्ने कुरा"]} />
        <div className="divide-y divide-line border-y border-line">
          {all.map(([q, a]) => (
            <details key={q[0]}>
              <summary className="cursor-pointer py-4 text-lg font-medium marker:text-muted"><span className="inline-block align-top"><Two t={q} /></span></summary>
              <Two t={a} className="max-w-[62ch] pb-5 pl-5 leading-relaxed" />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function End() {
  return (
    <section className={`${wrap} pb-14 pt-4`}>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <p lang="de" className="font-sign text-6xl font-extrabold tracking-[-0.04em] sm:text-8xl">Los geht’s!</p>
        <a href="#start" className={btn.primary}><One t={["Choose your level", "आफ्नो तह रोज्नुहोस्"]} /></a>
      </div>
      <nav aria-label="About this site" className="mt-12 flex flex-wrap gap-x-6 text-ui text-muted">
        {[["/privacy", "Privacy"], ["/rules", "Community rules"], ["/credits", "Credits"], ["/join", "Create an account"]].map(([href, name]) => <Link key={href} href={href} className="flex h-11 items-center underline-offset-4 hover:text-ink hover:underline">{name}</Link>)}
      </nav>
    </section>
  );
}
