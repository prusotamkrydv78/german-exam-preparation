"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { CALENDAR as C, calKey } from "@/data/sprechen";
import { countActivity } from "@/lib/activity";
import { useRecordings } from "./Listen";
import Recorder from "./Recorder";
import { btn, panel } from "./ui";

type Said = { who: "Jonas" | "You"; text: string; key?: string };
// what the student has to do now: answer Jonas's idea, propose an hour, say the sentence, or say where to meet
type Step = { do: "answer"; hour: number } | { do: "propose" } | { do: "say"; hour: number; refuse: boolean } | { do: "place" } | { do: "end" };
const hello: Said = { who: "Jonas", text: C.start, key: calKey("start") };

export default function Calendar() {
  const rec = useRecordings();
  const [said, setSaid] = useState<Said[]>([hello]);
  const [step, setStep] = useState<Step>({ do: "propose" });
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const slot = (h: number) => C.slots.find((s) => s.hour === h)!;
  const tried = said.filter((x) => x.who === "You").map((x) => x.text).join(" ");

  const phrase = step.do === "say"
    ? step.refuse ? `Um ${step.hour} Uhr kann ich leider nicht, da steht in meinem Kalender: ${slot(step.hour).mine}.` : `Hast du um ${step.hour} Uhr Zeit?`
    : step.do === "place" ? "Treffen wir uns um 17 Uhr vor dem Kaufhaus?" : "";
  const answer = (key: string | number, text: string, mine: string) => {
    const k = calKey(key);
    setSaid((s) => [...s, { who: "You", text: mine }, { who: "Jonas", text, key: k }]);
    setShow(false); setNote("");
    rec.play(k);
  };
  const spoken = () => {
    if (step.do === "place") { answer("end", C.end, phrase); setStep({ do: "end" }); countActivity(5); return; }
    if (step.do !== "say") return;
    if (step.refuse) { answer("ask", C.ask, phrase); setStep({ do: "propose" }); return; }
    const s = slot(step.hour);
    if (!s.no) { answer("yes", C.yes, phrase); setStep({ do: "place" }); return; }
    answer(step.hour, s.no, phrase);
    setStep({ do: "answer", hour: step.hour + 1 }); // Jonas always proposes the next hour
  };
  const pick = (h: number) => {
    if (step.do !== "propose") return;
    if (slot(h).mine) { setNote(`At ${h}:00 you have a plan. Choose a free hour`); return; }
    setNote(""); setStep({ do: "say", hour: h, refuse: false });
  };
  const again = () => { rec.reset(); setSaid([hello]); setStep({ do: "propose" }); setShow(false); setNote(""); };
  const todo = {
    propose: "Tap a free hour in your calendar", answer: "Look at your calendar. Can you say yes?",
    say: step.do === "say" ? (step.refuse ? "Say no politely and give the reason" : `Ask Jonas about ${step.hour}:00`) : "",
    place: "Say where you want to meet", end: "Done. You found a time together",
  }[step.do];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <section aria-label="Your calendar" className={`${panel} p-5`}>
        <p className="leading-relaxed">{C.task}</p>
        <h2 lang="de" className="mb-2 mt-5 font-medium">{C.day}</h2>
        <ul className="divide-y divide-line border-y border-line">
          {C.slots.map((s) => {
            const asked = tried.includes(`um ${s.hour} Uhr Zeit`);
            const active = "hour" in step && step.hour === s.hour;
            return (
              <li key={s.hour}>
                <button onClick={() => pick(s.hour)} disabled={step.do !== "propose" || asked} className={`flex min-h-11 w-full items-center gap-4 px-2 text-left tabular-nums ${active ? "bg-mark-soft" : step.do === "propose" && !asked ? "hover:bg-tint" : ""}`}>
                  <span className="w-12 text-muted">{s.hour}:00</span><span lang={s.mine ? "de" : undefined} className={s.mine ? "font-serif" : "text-muted"}>{s.mine ?? (asked && s.no ? "Jonas can't" : "free")}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-label="Conversation" className={`${panel} p-5`}>
        <ol lang="de" className="space-y-3">
          {said.map((x, i) => (
            <li key={i} className={x.who === "You" ? "ml-8 rounded-xl bg-mark-soft px-4 py-2.5" : "mr-8 rounded-xl bg-tint px-4 py-2.5"}>
              <span lang="en" className="flex items-center justify-between text-sm text-muted">{x.who}{x.key && <button onClick={() => rec.play(x.key!)} aria-label={`Play: ${x.text}`} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-line"><Play size={14} aria-hidden /></button>}</span>
              <span className="font-serif text-lg leading-snug">{x.text}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 border-t border-line pt-5">
          <p role="status" className="font-medium">{todo}</p>
          {note && <p role="alert" className="mt-1 text-sm text-warn">{note}</p>}
          {step.do === "answer" && (
            <div className="mt-3 flex gap-3">
              <button onClick={() => setNote(`Look again: at ${step.hour}:00 you have “${slot(step.hour).mine}”`)} className={btn.secondary}>Yes</button>
              <button onClick={() => { setNote(""); setStep({ do: "say", hour: step.hour, refuse: true }); }} className={btn.secondary}>No</button>
            </div>
          )}
          {(step.do === "say" || step.do === "place") && (
            <div className="mt-3 space-y-3">
              {show && <p lang="de" className="font-serif text-lg">{phrase}</p>}
              <div className="flex flex-wrap gap-3">
                <button onClick={spoken} className={btn.primary}>I said it</button>
                {!show && <button onClick={() => setShow(true)} className={btn.secondary}>Show a sentence</button>}
              </div>
            </div>
          )}
          {step.do === "end" && <button onClick={again} className={`${btn.secondary} mt-3`}>Play again</button>}
          {rec.failed && <p role="alert" className="mt-2 text-sm text-warn">The recording did not play. You can read what Jonas says.</p>}
        </div>
        <div className="mt-5 border-t border-line pt-5"><Recorder /></div>
      </section>
    </div>
  );
}
