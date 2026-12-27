"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { api, errorText } from "@/lib/api";
import { TASKS, taskOf } from "@/lib/homework";
import { Form } from "./social";
import { SectionTitle, btn, panel } from "./ui";

export type Given = { id: number; k: string; i: string; due: number | null; mine: boolean; done: number; who: string[] | null };
type Props = { groupId: string; owner: boolean; ownerId: string; list: Given[]; members: { id: string; name: string }[]; reload: () => void };
const dayText = (d: number) => new Date(d * 86_400_000).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const localDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);

export default function Homework({ groupId, owner, ownerId, list, members, reload }: Props) {
  const [adding, setAdding] = useState(false);
  const [pick, setPick] = useState("");
  const [due, setDue] = useState("");
  const [fail, setFail] = useState("");
  const [today] = useState(localDay);
  const students = members.filter((m) => m.id !== ownerId);
  if (!owner && !list.length) return null;
  const add = async () => {
    const [k, i] = pick.split("|");
    await api(`groups/${groupId}/homework`, { k, i, due: due ? Date.parse(due) / 86_400_000 : null });
    setAdding(false); setPick(""); setDue("");
    reload();
  };
  const remove = (id: number) => { setFail(""); api(`homework/${id}/delete`, {}).then(reload, (e) => setFail(errorText(e))); };
  return (
    <section className={`${panel} p-5`}>
      <SectionTitle title="Homework" />
      {!list.length && !adding && <p className="mb-3 text-[15px] leading-relaxed text-muted">Set a task for the group. You see who has done it.</p>}
      <ul className="divide-y divide-line">
        {list.map((h) => {
          const t = taskOf(h.k, h.i), late = h.due !== null && h.due < today && !h.mine && !owner;
          const open = students.filter((m) => !h.who?.includes(m.id));
          return (
            <li key={h.id} className="flex items-start gap-3 py-3">
              {!owner && <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${h.mine ? "border-good bg-good-soft text-good" : "border-line"}`}>{h.mine && <Check size={14} aria-label="Done" />}</span>}
              <div className="min-w-0 flex-1">
                {t ? <Link href={t.href} className="font-medium leading-snug underline-offset-4 hover:underline">{t.title}</Link> : <span className="font-medium">A task of a newer version. Reload this page</span>}
                <p className="text-sm tabular-nums text-muted">{h.due !== null && <span className={late ? "text-warn" : ""}>{late ? "Was due" : "Until"} {dayText(h.due)}, </span>}{h.done} of {students.length} done</p>
                {owner && students.length > 0 && (
                  <details className="mt-1 text-sm"><summary className="cursor-pointer text-muted">Who?</summary>
                    <p className="mt-1">Done: {students.filter((m) => h.who?.includes(m.id)).map((m) => m.name).join(", ") || "nobody yet"}</p>
                    <p>Open: {open.map((m) => m.name).join(", ") || "nobody"}</p>
                  </details>
                )}
              </div>
              {owner && <button aria-label={`Remove ${t?.title ?? "task"}`} onClick={() => window.confirm("Remove this task? What the students did stays saved.") && remove(h.id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-tint hover:text-ink"><X size={16} strokeWidth={1.5} aria-hidden /></button>}
            </li>
          );
        })}
      </ul>
      {fail && <p role="alert" className="mt-2 text-sm text-bad">{fail}</p>}
      {owner && (adding ? (
        <div className="mt-3 border-t border-line pt-4">
          <Form onSend={add} button="Set homework">
            <label className="block text-[15px]">Task
              <select required value={pick} onChange={(e) => setPick(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-paper px-3 text-base">
                <option value="" disabled>Choose</option>
                {TASKS.map((g) => <optgroup key={g.group} label={g.group}>{g.tasks.map((t) => <option key={t.i} value={`${t.k}|${t.i}`}>{t.title}</option>)}</optgroup>)}
              </select>
            </label>
            <label className="block text-[15px]">Until (optional)<input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-paper px-3 text-base" /></label>
          </Form>
          <button onClick={() => setAdding(false)} className={`${btn.small} mt-3`}>Cancel</button>
        </div>
      ) : <button onClick={() => setAdding(true)} className={`${btn.secondary} mt-3 w-full`}>Set homework</button>)}
    </section>
  );
}
