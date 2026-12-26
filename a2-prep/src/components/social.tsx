"use client";

// Small parts shared by login, groups and community.
import { useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { api, errorText } from "@/lib/api";
import { useMe } from "@/lib/me";
import { btn, panel } from "./ui";

const box = "mt-1.5 w-full rounded-lg border border-line bg-paper px-3 text-base text-ink outline-none transition-colors focus:border-ink";
export function Field({ label, hint, ...p }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block text-[15px]">{label}{hint && <span className="block text-sm text-muted">{hint}</span>}<input {...p} className={`${box} h-11`} /></label>;
}
export function Area({ label, hint, ...p }: { label: string; hint?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <label className="block text-[15px]">{label}{hint && <span className="block text-sm text-muted">{hint}</span>}<textarea {...p} className={`${box} py-2.5 leading-relaxed`} /></label>;
}

/** A form that shows one error and can't be sent twice. */
export function Form({ onSend, button, children, className = "" }: { onSend: () => Promise<unknown>; button: string; children: ReactNode; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try { await onSend(); } catch (x) { setError(errorText(x)); }
    setBusy(false);
  };
  return (
    <form onSubmit={send} className={`space-y-4 ${className}`}>
      {children}
      {error && <p role="alert" className="text-[15px] text-bad">{error}</p>}
      <button disabled={busy} className={`${btn.primary} w-full sm:w-auto sm:px-8`}>{busy ? "Please wait" : button}</button>
    </form>
  );
}

/** Shows the page only to students who are logged in. */
export function Members({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  const me = useMe();
  const path = usePathname();
  if (me) return children;
  const to = (page: string) => (e: { currentTarget: HTMLAnchorElement }) => { e.currentTarget.href = `${page}?next=${encodeURIComponent(path + location.search)}`; };
  return (
    <section className={`${panel} max-w-xl p-6`}>
      <h2 className="text-xl font-medium">{title}</h2>
      <p className="mt-2 leading-relaxed text-muted">{text}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {/* plain links, so the page to come back to can be added on the click */}
        <a href="/join" onClick={to("/join")} className={btn.primary}>Create a free account</a>
        <a href="/login" onClick={to("/login")} className={btn.secondary}>Log in</a>
      </div>
    </section>
  );
}

export function Problem({ text, retry }: { text: string; retry?: () => void }) {
  return <div role="alert" className={`${panel} p-5`}><p>{text}</p>{retry && <button onClick={retry} className={`${btn.small} mt-3`}>Try again</button>}</div>;
}
export const Loading = () => <p role="status" className="py-8 text-muted">Loading</p>;

const REASONS = ["Rude or hurtful", "Asks for money, a phone number or private data", "Sexual or violent", "Advertising or spam", "Something else"];
export type About = { kind: "post" | "reply" | "message"; id: string | number; userId: string; by: string; mine: boolean };
/** The three dots on everything other people write: report, block, delete. */
export function More({ a, canDelete, onDone }: { a: About; canDelete?: boolean; onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<"menu" | "report" | "thanks">("menu");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const close = () => ref.current?.close();
  const act = async (f: () => Promise<unknown>, done = true) => { setError(""); try { await f(); if (done) { close(); onDone(); } } catch (e) { setError(errorText(e)); } };
  const item = "flex min-h-12 w-full items-center rounded-lg px-3 text-left transition-colors hover:bg-tint";
  return (
    <>
      <button onClick={() => { setStep("menu"); setReason(""); setNote(""); setError(""); ref.current?.showModal(); }} aria-label={`More about this from ${a.by}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-tint hover:text-ink"><MoreHorizontal size={18} strokeWidth={1.5} aria-hidden /></button>
      <dialog ref={ref} onClick={(e) => e.target === ref.current && close()} aria-label="More" className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/40">
        <div className="p-3">
          {step === "menu" && <>
            {(a.mine || canDelete) && <button className={`${item} text-bad`} onClick={() => act(() => api(`${a.kind === "reply" ? "replies" : `${a.kind}s`}/${a.id}/delete`, {}))}>Delete</button>}
            {!a.mine && <button className={item} onClick={() => setStep("report")}>Report to a moderator</button>}
            {!a.mine && <button className={item} onClick={() => { if (window.confirm(`Block ${a.by}? You won't see what they write any more. You can undo this in Account.`)) void act(() => api("block", { userId: a.userId, on: true })); }}>Block {a.by}</button>}
            <button className={`${item} text-muted`} onClick={close}>Cancel</button>
          </>}
          {step === "report" && (
            <form className="p-2" onSubmit={(e) => { e.preventDefault(); void act(async () => { await api("reports", { kind: a.kind, target: String(a.id), reason, note }); setStep("thanks"); }, false); }}>
              <h2 className="text-lg font-medium">What is wrong?</h2>
              <div className="mt-2">{REASONS.map((r) => <label key={r} className="flex min-h-11 items-center gap-2.5"><input type="radio" name="reason" required checked={reason === r} onChange={() => setReason(r)} className="h-4 w-4 accent-[var(--ink)]" />{r}</label>)}</div>
              <Area label="Anything else? (optional)" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
              <button className={`${btn.primary} mt-4 w-full`}>Send report</button>
            </form>
          )}
          {step === "thanks" && <div className="p-2"><h2 className="text-lg font-medium">Thank you</h2><p className="mt-1 text-[15px] leading-relaxed text-muted">A moderator will look at it. {a.by} does not see who reported it.</p><button onClick={() => { close(); onDone(); }} className={`${btn.secondary} mt-4 w-full`}>Close</button></div>}
          {error && <p role="alert" className="p-2 text-[15px] text-bad">{error}</p>}
        </div>
      </dialog>
    </>
  );
}
export const linkCls = "underline underline-offset-4 hover:text-ink";
export const RulesLink = () => <Link href="/rules" className={linkCls}>rules</Link>;
