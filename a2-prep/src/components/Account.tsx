"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, errorText } from "@/lib/api";
import { deleteEverything } from "@/lib/backup";
import { ago, safeNext, useApi, useQuery } from "@/lib/client";
import { enter, leave, owner, setMe, useMe, type Me } from "@/lib/me";
import { useProgress } from "@/lib/vocabProgress";
import { Field, Form, Members, RulesLink, linkCls } from "./social";
import { btn, panel } from "./ui";

type In = { me: Me; recovery?: string };
export function Auth({ mode }: { mode: "join" | "login" | "recover" }) {
  const [v, setV] = useState({ username: "", name: "", password: "", code: "" });
  const [accept, setAccept] = useState(false);
  const [keep, setKeep] = useState(true);
  const [recovery, setRecovery] = useState("");
  const next = useQuery("next");
  const router = useRouter();
  const words = Object.keys(useProgress()).length;
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const go = () => router.replace(mode === "join" ? `/welcome?next=${encodeURIComponent(safeNext(next))}` : safeNext(next));
  const send = async () => {
    const r = await api<In>(mode === "join" ? "auth/signup" : `auth/${mode}`, mode === "join" ? { ...v, accept } : v);
    if (r.recovery) setRecovery(r.recovery);
    // logging in to another account never mixes two students; a new account asks first
    await enter(r.me, keep && (mode === "join" || !owner()));
    if (!r.recovery) go();
  };
  if (recovery) return <Recovery code={recovery} onDone={go} />;
  const q = typeof next === "string" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <div className={`${panel} max-w-md p-6`}>
      <Form onSend={send} button={mode === "join" ? "Create account" : mode === "login" ? "Log in" : "Set new password"}>
        <Field label="Username" hint={mode === "join" ? "You log in with it: a–z, numbers or _" : undefined} value={v.username} onChange={set("username")} required autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={20} />
        {mode === "join" && <Field label="Name for other students" hint="Your first name or a nickname is enough" value={v.name} onChange={set("name")} required maxLength={40} autoComplete="nickname" />}
        {mode === "recover" && <Field label="Recovery code" hint="The 16 letters and numbers you saved when you joined" value={v.code} onChange={set("code")} required autoComplete="off" autoCapitalize="characters" spellCheck={false} />}
        <Field label={mode === "recover" ? "New password" : "Password"} hint={mode === "login" ? undefined : "At least 8 characters"} type="password" value={v.password} onChange={set("password")} required minLength={mode === "login" ? undefined : 8} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        {mode !== "join" && words > 0 && (owner()
          ? <p className="text-sm leading-relaxed text-muted">This device still has the progress of the last student. If you log in with another account, it is removed here.</p>
          : <label className="flex items-start gap-2.5 text-ui"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--ink)]" />Add the {words} words learned on this device to my account</label>)}
        {mode === "join" && words > 0 && owner() && <label className="flex items-start gap-2.5 text-ui leading-relaxed"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="mt-1.5 h-4 w-4 accent-[var(--ink)]" /><span>Add the {words} words learned on this device to my new account.<span className="block text-sm text-muted">{keep ? "Take the tick away if they belong to someone else." : "They will be removed from this device."}</span></span></label>}
        {mode === "join" && <label className="flex items-start gap-2.5 text-ui leading-relaxed"><input type="checkbox" required checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-1.5 h-4 w-4 accent-[var(--ink)]" /><span>I accept the <RulesLink /> and the <Link href="/privacy" className={linkCls}>privacy page</Link>. I am 16 or older, or my parent or teacher agreed.</span></label>}
      </Form>
      <p className="mt-5 border-t border-line pt-4 text-ui text-muted">
        {mode === "join" ? <>Already have an account? <Link href={`/login${q}`} className={linkCls}>Log in</Link></>
          : mode === "login" ? <><Link href={`/join${q}`} className={linkCls}>Create an account</Link> or <Link href={`/recover${q}`} className={linkCls}>use your recovery code</Link></>
          : <Link href={`/login${q}`} className={linkCls}>Back to login</Link>}
      </p>
    </div>
  );
}

function Recovery({ code, onDone }: { code: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const nice = code.match(/.{4}/g)!.join("-");
  return (
    <div className={`${panel} max-w-md p-6`}>
      <h2 className="text-xl font-medium">Save your recovery code</h2>
      <p className="mt-2 leading-relaxed text-muted">We don&apos;t ask for an email, so this code is the only way back if you forget your password. Take a screenshot or write it down. You see it only now.</p>
      <p className="mt-4 rounded-xl bg-mark-soft p-4 text-center font-mono text-lg font-medium tabular-nums">{nice}</p>
      <div className="mt-5 flex gap-3">
        <button onClick={async () => { try { await navigator.clipboard.writeText(nice); setCopied(true); } catch { /* it can still be written down */ } }} className={`${btn.secondary} flex-1`}>{copied ? "Copied" : "Copy"}</button>
        <button onClick={onDone} className={`${btn.primary} flex-1`}>I saved it</button>
      </div>
    </div>
  );
}

export function AccountPage() {
  return <Members title="Keep your progress safe" text="With a free account your words and stages follow you to any phone or computer, and you can learn in groups. You need only a username and a password."><Mine /></Members>;
}
function Mine() {
  const me = useMe()!;
  const [name, setName] = useState(me.name);
  const [pw, setPw] = useState({ old: "", password: "" });
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [del, setDel] = useState("");
  const [mod, setMod] = useState("");
  const blocked = useApi<{ users: { id: string; name: string; username: string }[] }>("block");
  const save = async (path: string, body: unknown, text: string) => { setNote(""); setMe((await api<{ me: Me }>(path, body)).me); setNote(text); };
  const block = `${panel} p-5`;
  return (
    <div className="space-y-4">
      {note && <p role="status" className="rounded-xl bg-good-soft px-4 py-3">{note}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className={block}>
          <h2 className="mb-4 text-xl font-bold">{me.username}</h2>
          <Form onSend={() => save("me", { name }, "Name saved")} button="Save name"><Field label="Name for other students" value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} /></Form>
          <div className="mt-5 border-t border-line pt-5">
            <button onClick={async () => { setError(""); try { await leave(); } catch (e) { setError(errorText(e)); } }} className={btn.secondary}>Log out</button>
            <p className="mt-2 text-sm text-muted">Your progress is saved in your account and removed from this device</p>
            {error && <p role="alert" className="mt-2 text-ui text-bad">You are still logged in, because the last answers could not be saved. {error}</p>}
          </div>
        </section>
        <section className={block}>
          <h2 className="mb-4 text-xl font-bold">Change password</h2>
          <Form onSend={async () => { await save("me", pw, "Password changed. Other devices are logged out."); setPw({ old: "", password: "" }); }} button="Change password">
            <Field label="Old password" type="password" autoComplete="current-password" required value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} />
            <Field label="New password" type="password" autoComplete="new-password" required minLength={8} value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} />
          </Form>
        </section>
        {!!blocked.data?.users.length && (
          <section className={block}>
            <h2 className="mb-2 text-xl font-bold">Blocked students</h2>
            <ul className="divide-y divide-line">{blocked.data.users.map((u) => <li key={u.id} className="flex min-h-12 items-center justify-between gap-3">{u.name}<button onClick={async () => { await api("block", { userId: u.id, on: false }).catch(() => {}); void blocked.reload(); }} className={btn.small}>Unblock</button></li>)}</ul>
          </section>
        )}
        <details className={block}>
          <summary className="cursor-pointer text-lg font-medium">For moderators</summary>
          {me.moderator ? <Link href="/admin" className={`${btn.secondary} mt-4`}>Open reports</Link> : <div className="mt-4"><Form onSend={() => save("me/moderator", { code: mod }, "You are a moderator now")} button="Become a moderator"><Field label="Moderator code" hint="The person who runs this site has it" type="password" autoComplete="off" required value={mod} onChange={(e) => setMod(e.target.value)} /></Form></div>}
        </details>
        <details className={block}>
          <summary className="cursor-pointer text-lg font-medium">Delete my account</summary>
          <p className="mt-2 text-ui leading-relaxed text-muted">This removes your progress, posts, answers and messages for good.</p>
          <div className="mt-4"><Form onSend={async () => { if (!window.confirm("Delete your account for good?")) return; await api("me/delete", { password: del }); await deleteEverything(); }} button="Delete account"><Field label="Your password" type="password" autoComplete="current-password" required value={del} onChange={(e) => setDel(e.target.value)} /></Form></div>
        </details>
      </div>
    </div>
  );
}

type Rep = { id: number; kind: string; target: string; reason: string; note: string; created: number; text: string; by: string };
export function Admin() {
  const me = useMe();
  const { data, error, reload } = useApi<{ reports: Rep[]; users: number; week: number; groups: number; posts: number }>(me?.moderator ? "admin" : null);
  const [fail, setFail] = useState("");
  if (!me?.moderator) return <p>This page is for moderators. <Link href="/account" className={linkCls}>Go to Account</Link></p>;
  if (!data) return <p className="text-muted">{error ?? "Loading"}</p>;
  const act = async (r: Rep, action: string) => { setFail(""); try { await api(`admin/${r.id}`, { action }); await reload(); } catch (e) { setFail(errorText(e)); } };
  return (
    <div className="space-y-4">
      <dl className={`${panel} grid grid-cols-2 gap-4 p-5 sm:grid-cols-4`}>
        {([["Students", data.users], ["Active this week", data.week], ["Groups", data.groups], ["Posts", data.posts]] as const).map(([k, n]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="text-2xl font-medium tabular-nums">{n}</dd></div>)}
      </dl>
      {fail && <p role="alert" className="text-bad">{fail}</p>}
      {data.reports.length === 0 && <p className={`${panel} p-5 text-muted`}>No open reports</p>}
      <ul className="space-y-3">
        {data.reports.map((r) => (
          <li key={r.id} className={`${panel} p-5`}>
            <p className="text-sm text-muted">{r.kind === "word" ? `Mistake in ${r.target}` : `${r.kind[0].toUpperCase()}${r.kind.slice(1)} by ${r.by}`} · {ago(r.created)}</p>
            <p className="mt-1 font-medium">{r.reason}{r.note && `: ${r.note}`}</p>
            {r.text && <p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-tint p-3">{r.text}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {r.kind === "word" ? <button onClick={() => act(r, "done")} className={btn.small}>Done</button> : <>
                <button onClick={() => act(r, "keep")} className={btn.small}>Nothing wrong</button>
                <button onClick={() => act(r, "hide")} className={btn.small}>Remove it</button>
                <button onClick={() => { if (window.confirm(`Remove it and close the account of ${r.by}?`)) void act(r, "ban"); }} className={`${btn.small} text-bad`}>Remove and close account</button>
              </>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
