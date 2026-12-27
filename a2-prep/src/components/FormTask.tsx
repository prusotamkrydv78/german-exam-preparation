"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { formId, formRight, type FormTask as Task } from "@/data/lesen.a1";
import { countActivity } from "@/lib/activity";
import { saveBest } from "@/lib/scores";
import { btn, panel } from "./ui";

/** Schreiben Teil 1 of the A1 exam: read about a person and complete a form. */
export default function FormTask({ task, next }: { task: Task; next: string | null }) {
  const [said, setSaid] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const open = task.fields.filter((f) => f.ok);
  const score = open.filter((f) => formRight(f.ok!, said[f.label] ?? "")).length;
  const check = () => { setChecked(true); saveBest(formId(task.slug), score); countActivity(open.length); };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className={`${panel} p-5 sm:p-6`}><p lang="de" className="font-serif text-[18px] leading-[1.7]">{task.text}</p></section>
      <form onSubmit={(e) => { e.preventDefault(); check(); }} className={`${panel} p-5 sm:p-6`}>
        <h2 lang="de" className="text-lg font-medium">{task.form}</h2>
        <div className="mt-4 space-y-4">
          {task.fields.map((f) => {
            const good = !!f.ok && formRight(f.ok, said[f.label] ?? "");
            return (
              <div key={f.label}>
                <label className="block text-[15px]"><span lang="de">{f.label}</span>
                  <input lang="de" value={f.value ?? said[f.label] ?? ""} readOnly={!f.ok || checked} onChange={(e) => setSaid({ ...said, [f.label]: e.target.value })} maxLength={60} autoComplete="off" spellCheck={false}
                    className={`mt-1.5 h-11 w-full rounded-lg border px-3 font-serif text-lg ${!f.ok ? "border-line bg-tint text-muted" : checked ? (good ? "border-good bg-good-soft" : "border-bad bg-bad-soft") : "border-line bg-paper"}`} />
                </label>
                {checked && f.ok && <p className={`mt-1 flex items-center gap-1.5 text-sm ${good ? "text-good" : "text-bad"}`}>{good ? <><Check size={16} aria-hidden />Correct</> : <><X size={16} aria-hidden />The answer is <span lang="de" className="font-medium">{f.ok[0]}</span></>}</p>}
              </div>
            );
          })}
        </div>
        {checked ? (
          <div className="mt-6 border-t border-line pt-5">
            <p role="status" className="mb-4 text-lg tabular-nums">{score} of {open.length} right</p>
            <div className="flex flex-wrap gap-3"><button key="again" type="button" onClick={() => { setSaid({}); setChecked(false); }} className={btn.secondary}>Try again</button><Link href={next ?? "/schreiben"} className={btn.primary}>{next ? "Next form" : "Back to Schreiben"}</Link></div>
          </div>
        ) : <button key="check" className={`${btn.primary} mt-6`}>Check</button>}
      </form>
    </div>
  );
}
