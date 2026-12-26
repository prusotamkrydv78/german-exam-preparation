"use client";

import { useRef, useState } from "react";
import { Flag } from "lucide-react";
import { label, type Word } from "@/data/vocab";
import { reports, sendReport, type Report } from "@/lib/reports";
import { btn } from "./ui";

const WHAT = ["Nepali meaning", "English meaning", "German word or article", "Sentence", "Sound", "Something else"];

export default function ReportButton({ w, className = "" }: { w: Word; className?: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const [what, setWhat] = useState("");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState<Report | null>(null);
  const [sent, setSent] = useState("");
  const open = () => { setWhat(""); setNote(""); setSaved(null); setSent(""); box.current?.showModal(); };
  const save = async () => {
    const r = { id: w.id, word: label(w), what, note: note.trim(), at: new Date().toISOString() };
    setSaved(r);
    if (await sendReport(r)) setSent("It was sent to the people who look after the words.");
    else { reports.set([...reports.get(), r]); setSent("You are offline. It will be sent when you have internet again."); }
  };
  return (
    <>
      <button type="button" onClick={(e) => { e.stopPropagation(); open(); }} aria-label={`Report a mistake in ${label(w)}`} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink ${className}`}>
        <Flag size={16} strokeWidth={1.5} aria-hidden />
      </button>
      {/* keys typed here must not answer the question behind the dialog */}
      <dialog ref={box} onKeyDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); if (e.target === box.current) box.current?.close(); }} aria-label="Report a mistake" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-left text-ink backdrop:bg-black/40">
        <div className="p-5">
          {saved ? (
            <>
              <h2 className="text-lg font-medium">Thank you</h2>
              <p role="status" className="mt-1 text-[15px] leading-relaxed text-muted">{sent || "Sending"}</p>
              <button onClick={() => box.current?.close()} className={`${btn.secondary} mt-4 w-full`}>Close</button>
            </>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); if (what) void save(); }}>
              <h2 className="text-lg font-medium">What is wrong with <span lang="de" className="font-serif">{label(w)}</span>?</h2>
              <div className="mt-3 grid gap-1">
                {WHAT.map((x) => (
                  <label key={x} className="flex min-h-10 items-center gap-2.5 rounded-lg px-2 hover:bg-tint">
                    <input type="radio" name="what" checked={what === x} onChange={() => setWhat(x)} className="h-4 w-4 accent-[var(--ink)]" />{x}
                  </label>
                ))}
              </div>
              <label className="mt-3 block text-sm text-muted">What should it be?
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-line bg-paper p-2.5 text-base text-ink outline-none focus:border-ink" />
              </label>
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => box.current?.close()} className={`${btn.secondary} flex-1`}>Cancel</button>
                <button disabled={!what} className={`${btn.primary} flex-1`}>Send</button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
