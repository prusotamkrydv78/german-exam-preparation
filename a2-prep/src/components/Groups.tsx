"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Send, X } from "lucide-react";
import { LEVELS, getStage, levelOf, stageName } from "@/data/levels";
import { levelWords, stageWords } from "@/data/path";
import { ALL_WORDS } from "@/data/allWords";
import { readLevel, useLevel } from "@/lib/level";
import { label } from "@/data/vocab";
import { api, errorText } from "@/lib/api";
import { countActivity } from "@/lib/activity";
import { ago, useApi, useQuery } from "@/lib/client";
import { readMe, useMe } from "@/lib/me";
import { usePath } from "@/lib/path";
import { sendText } from "@/lib/reports";
import { shuffle } from "@/lib/speak";
import { syncNow, unread } from "@/lib/sync";
import { choice } from "./session/build";
import Homework, { type Given } from "./Homework";
import { useMeaning } from "./Meaning";
import { Area, Field, Form, Loading, Members, More, Problem } from "./social";
import { Bar, SectionTitle, btn, panel } from "./ui";

const GOALS = [200, 500, 1000, 2000, 5000];
const people = (n: number) => `${n} ${n === 1 ? "student" : "students"}`;

/* ---------- All groups ---------- */
type Card = { id: string; name: string; about: string; members: number; goal: number; week: number; unread: boolean; level: string };
const levelText = (l: string) => (l ? l.toUpperCase() : "All levels");
export function GroupsPage() {
  const code = useQuery("code");
  const invite = useApi<{ name: string; about: string; members: number }>(code ? `invite/${encodeURIComponent(code)}` : null);
  return (
    <Members title={invite.data ? `Join ${invite.data.name}` : "Learn with others"} text={invite.data ? `${people(invite.data.members)}. Create an account or log in, then you can join.` : "In a study group you chat, reach a weekly goal together and play word challenges. Bring your class or meet other learners."}>
      <List code={code ?? ""} />
    </Members>
  );
}
function List({ code: first }: { code: string }) {
  const { data, error, reload } = useApi<{ mine: Card[]; open: Card[] }>(`groups?level=${useLevel()}`);
  const [code, setCode] = useState(first);
  const [making, setMaking] = useState(false);
  const [fail, setFail] = useState("");
  const router = useRouter();
  const go = (id: string) => router.push(`/groups/view?id=${id}`);
  const join = async (body: object) => go((await api<{ id: string }>("groups/join", body)).id);
  if (!data) return error ? <Problem text={error} retry={reload} /> : <Loading />;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-8">
        <section>
          <SectionTitle title="My groups" />
          {data.mine.length === 0 ? <p className={`${panel} p-5 text-muted`}>You are not in a group yet. Join one with a code, pick an open one or start your own.</p> : (
            <ul className={`${panel} divide-y divide-line overflow-hidden`}>
              {data.mine.map((g) => (
                <li key={g.id}><Link href={`/groups/view?id=${g.id}`} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-tint">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-medium">{g.name}{g.unread && <span className="rounded bg-mark px-1.5 text-xs text-[#1b1b1a]">New messages</span>}</span>
                    <span className="mb-2 block text-sm tabular-nums text-muted">{levelText(g.level)}, {people(g.members)}, {g.week} of {g.goal} answers this week</span>
                    <Bar value={Math.min(g.week, g.goal)} total={g.goal} />
                  </span><ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden /></Link></li>
              ))}
            </ul>
          )}
        </section>
        {data.open.length > 0 && (
          <section>
            <SectionTitle title="Open groups" />
            {fail && <p role="alert" className="mb-2 text-bad">{fail}</p>}
            <ul className={`${panel} divide-y divide-line`}>
              {data.open.map((g) => <li key={g.id} className="flex items-center gap-4 px-5 py-3"><span className="min-w-0 flex-1"><span className="block font-medium">{g.name}</span><span className="block text-sm text-muted">{g.about ? `${g.about}, ` : ""}{levelText(g.level)}, {people(g.members)}</span></span><button onClick={() => join({ id: g.id }).catch((e) => setFail(errorText(e)))} className={btn.small}>Join</button></li>)}
            </ul>
          </section>
        )}
      </div>
      <div className="space-y-4">
        <section className={`${panel} p-5`}>
          <Form onSend={() => join({ code })} button="Join group"><Field label="Group code" hint="6 letters and numbers from a friend or teacher" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required maxLength={8} autoComplete="off" autoCapitalize="characters" /></Form>
        </section>
        <section className={`${panel} p-5`}>
          {making ? <GroupForm button="Start group" onSend={async (d) => go((await api<{ id: string }>("groups", d)).id)} /> : <><p className="mb-3 text-[15px] leading-relaxed text-muted">Learning with your class or friends? Start a group and share its code.</p><button onClick={() => setMaking(true)} className={`${btn.secondary} w-full`}>Start a group</button></>}
        </section>
      </div>
    </div>
  );
}
type GroupData = { name: string; about: string; open: boolean; goal: number; level: string };
function GroupForm({ start, button, onSend }: { start?: GroupData; button: string; onSend: (d: GroupData) => Promise<unknown> }) {
  const [d, setD] = useState<GroupData>(() => start ?? { name: "", about: "", open: false, goal: 500, level: readLevel() });
  return (
    <Form onSend={() => onSend(d)} button={button}>
      <Field label="Name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} required minLength={3} maxLength={50} />
      <Area label="What is it for? (optional)" rows={2} maxLength={200} value={d.about} onChange={(e) => setD({ ...d, about: e.target.value })} />
      <label className="block text-[15px]">Level<select value={d.level} onChange={(e) => setD({ ...d, level: e.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-paper px-3">{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}<option value="">All levels</option></select></label>
      <label className="block text-[15px]">Answers per week, all together<select value={d.goal} onChange={(e) => setD({ ...d, goal: Number(e.target.value) })} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-paper px-3 tabular-nums">{GOALS.map((g) => <option key={g}>{g}</option>)}</select></label>
      <label className="flex items-start gap-2.5 text-[15px]"><input type="checkbox" checked={d.open} onChange={(e) => setD({ ...d, open: e.target.checked })} className="mt-1 h-4 w-4 accent-[var(--ink)]" />Show it in the list, so anyone can join</label>
    </Form>
  );
}

/* ---------- One group ---------- */
type Member = { id: string; username: string; name: string; known: number; stage: number; online: boolean; days: number; answers: number };
type Group = GroupData & { id: string; code: string; owner: boolean; ownerId: string; week: number; members: Member[]; homework: Given[]; challenges: { id: number; title: string; by: string; created: number; done: number; mine: number | null }[] };
export function GroupPage() {
  return <Members title="This is a study group" text="Log in to see it."><One /></Members>;
}
function One() {
  const id = useQuery("id");
  const { data: g, error, reload } = useApi<Group>(id ? `groups/${id}` : null);
  const [tab, setTab] = useState<"chat" | "group">("chat");
  const [play, setPlay] = useState<number | null>(null);
  // the group's numbers should include what this student has just done
  useEffect(() => { void syncNow().then(reload, () => {}); }, [reload]);
  if (!g) return error || id === null ? <><Problem text={error ?? "This group is gone"} retry={error ? reload : undefined} /><Link href="/groups" className={`${btn.secondary} mt-4`}>All groups</Link></> : <Loading />;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0"><h1 className="text-[1.75rem] font-medium leading-tight tracking-tight">{g.name}</h1>{g.about && <p className="mt-1 text-muted">{g.about}</p>}</div>
        <Invite g={g} />
      </div>
      <div className="mb-4 flex rounded-[10px] bg-tint p-1 lg:hidden" role="group" aria-label="View">
        {(["chat", "group"] as const).map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`h-10 flex-1 rounded-md ${tab === t ? "bg-surface font-medium" : "text-muted"}`}>{t === "chat" ? "Chat" : "Goal and students"}</button>)}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className={tab === "chat" ? "" : "hidden lg:block"}><Chat g={g} onPlay={setPlay} /></div>
        <div className={`space-y-4 ${tab === "group" ? "" : "hidden lg:block"}`}>
          <section className={`${panel} p-5`}>
            <p className="text-sm text-muted">Together this week</p>
            <p className="mt-1 text-3xl font-medium tabular-nums">{g.week}<span className="text-lg text-muted"> of {g.goal} answers</span></p>
            <Bar value={Math.min(g.week, g.goal)} total={g.goal} className="mt-3" />
            {g.week >= g.goal && <p className="mt-2 text-good">Goal reached</p>}
          </section>
          <Homework groupId={g.id} owner={g.owner} ownerId={g.ownerId} list={g.homework} members={g.members} reload={reload} />
          <Challenges g={g} onPlay={setPlay} reload={reload} />
          <People g={g} reload={reload} />
        </div>
      </div>
      {play !== null && <Play id={play} onClose={() => { setPlay(null); void syncNow().then(reload, reload); }} />}
    </>
  );
}
function Invite({ g }: { g: Group }) {
  const [note, setNote] = useState("");
  return <div className="flex items-center gap-3"><span className="text-sm text-muted">{note || <>Code <span className="font-mono text-base font-medium text-ink">{g.code}</span></>}</span><button onClick={async () => { const r = await sendText(g.name, `Join my German study group "${g.name}": ${location.origin}/groups?code=${g.code}`); if (r === "copied") setNote("Invitation copied"); }} className={btn.small}>Invite</button></div>;
}
function People({ g, reload }: { g: Group; reload: () => void }) {
  const me = useMe();
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const [fail, setFail] = useState("");
  const run = (f: () => Promise<unknown>) => { setFail(""); f().catch((e) => setFail(errorText(e))); };
  return (
    <section className={`${panel} p-5`}>
      <SectionTitle title="Students" meta={g.members.length} />
      <ul className="divide-y divide-line">
        {g.members.map((m) => (
          <li key={m.id} className="flex min-h-14 items-center gap-3 py-2">
            <span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-medium"><span className="truncate">{m.name}</span>{m.online && <span className="flex items-center gap-1 text-xs font-normal text-good"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-good" />here now</span>}</span>
              <span className="block text-sm tabular-nums text-muted">{m.days} {m.days === 1 ? "day" : "days"} this week, {m.known} words known</span></span>
            {g.owner && m.id !== me?.id && <button aria-label={`Remove ${m.name}`} onClick={() => window.confirm(`Remove ${m.name} from the group? They can't come back.`) && run(async () => { await api(`groups/${g.id}/remove`, { userId: m.id }); reload(); })} className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-tint hover:text-ink"><X size={16} strokeWidth={1.5} aria-hidden /></button>}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-4">
        {g.owner && <button onClick={() => setEdit(!edit)} className={btn.small}>{edit ? "Cancel" : "Change group"}</button>}
        <button onClick={() => window.confirm("Leave this group?") && run(async () => { await api(`groups/${g.id}/leave`, {}); router.push("/groups"); })} className={btn.small}>Leave</button>
      </div>
      {fail && <p role="alert" className="mt-2 text-bad">{fail}</p>}
      {edit && <div className="mt-4"><GroupForm start={g} button="Save" onSend={async (d) => { await api(`groups/${g.id}`, d); setEdit(false); reload(); }} /></div>}
    </section>
  );
}

/* ---------- Chat ---------- */
type Msg = { id: number; userId: string; name: string; body: string; challengeId: number | null; created: number };
function Chat({ g, onPlay }: { g: Group; onPlay: (id: number) => void }) {
  const me = useMe();
  const [list, setList] = useState<Msg[] | null>(null);
  const [older, setOlder] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const url = `groups/${g.id}/messages`;
  const poll = useRef<(all?: boolean) => Promise<void>>(async () => {});
  useEffect(() => {
    let on = true, busy = false;
    last.current = 0;
    poll.current = async (all) => {
      if (busy) return;
      busy = true;
      try {
        const fresh = all || !last.current;
        const { messages } = await api<{ messages: Msg[] }>(fresh ? url : `${url}?after=${last.current}`);
        if (!on) return;
        setError("");
        if (messages.length) last.current = Math.max(last.current, messages[messages.length - 1].id);
        if (fresh) { setList(messages); setOlder(messages.length === 50); }
        else if (messages.length) setList((l) => [...(l ?? []), ...messages.filter((m) => !l?.some((x) => x.id === m.id))]);
        if (unread.get()) { localStorage.setItem("a2prep:unread", "false"); window.dispatchEvent(new Event("a2prep:unread")); }
      } catch (e) { if (on && readMe()) setError(errorText(e)); } finally { busy = false; }
    };
    void poll.current();
    const t = setInterval(() => { if (document.visibilityState === "visible") void poll.current(); }, 5000);
    return () => { on = false; clearInterval(t); };
  }, [url]);
  const newest = list?.[list.length - 1]?.id;
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [newest]);
  const send = async () => {
    const body = text.trim();
    if (!body) return;
    setText("");
    try { await api(url, { body }); await poll.current(); } catch (e) { setText(body); setError(errorText(e)); }
  };
  const more = async () => {
    try { const { messages } = await api<{ messages: Msg[] }>(`${url}?before=${list![0].id}`); setList([...messages, ...list!]); setOlder(messages.length === 50); } catch (e) { setError(errorText(e)); }
  };
  return (
    <section className={`${panel} flex h-[calc(100dvh-19rem)] min-h-96 flex-col overflow-hidden lg:h-[calc(100dvh-13rem)]`} aria-label="Chat">
      <div ref={box} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {older && <button onClick={more} className={`${btn.small} mx-auto flex`}>Older messages</button>}
        {list === null && !error && <Loading />}
        {list?.length === 0 && <p className="py-10 text-center text-muted">Say hello. Try it in German: <span lang="de" className="font-serif text-ink">Hallo zusammen, ich heiße {me?.name}</span></p>}
        {list?.map((m, i) => {
          const mine = m.userId === me?.id, same = i > 0 && list[i - 1].userId === m.userId && m.created - list[i - 1].created < 300_000;
          return (
            <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              {!same && <p className="mb-1 px-1 text-xs text-muted">{mine ? "" : `${m.name}, `}{ago(m.created)}</p>}
              <div className={`flex max-w-[85%] items-center gap-1 ${mine ? "flex-row-reverse" : ""}`}>
                {m.challengeId ? <button onClick={() => onPlay(m.challengeId!)} className="rounded-2xl border border-line bg-surface px-4 py-3 text-left transition-colors hover:bg-tint"><span className="block text-sm text-muted">Word challenge</span><span className="block font-medium">{m.body}</span><span className="mt-1 block text-sm underline underline-offset-4">Open</span></button>
                  : <p className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 leading-relaxed [overflow-wrap:anywhere] ${mine ? "bg-mark-soft" : "bg-tint"}`}>{m.body}</p>}
                <More a={{ kind: "message", id: m.id, userId: m.userId, by: m.name, mine }} canDelete={g.owner} onDone={() => void poll.current(true)} />
              </div>
            </div>
          );
        })}
      </div>
      {error && <p role="alert" className="px-4 pb-2 text-sm text-bad">{error}</p>}
      <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex items-end gap-2 border-t border-line p-3">
        <textarea aria-label="Message" placeholder="Message" rows={1} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} className="max-h-32 min-h-11 flex-1 resize-none rounded-[10px] border border-line bg-paper px-3 py-2.5 text-base outline-none [field-sizing:content] focus:border-ink" />
        <button aria-label="Send" disabled={!text.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-ink text-paper transition-opacity hover:opacity-90 disabled:opacity-35"><Send size={18} strokeWidth={1.5} aria-hidden /></button>
      </form>
    </section>
  );
}

/* ---------- Challenges ---------- */
function Challenges({ g, onPlay, reload }: { g: Group; onPlay: (id: number) => void; reload: () => void }) {
  const { current } = usePath();
  const [stage, setStage] = useState<number | null>(null);
  const [making, setMaking] = useState(false);
  const n = stage ?? current;
  const make = async () => {
    const words = shuffle(stageWords(n).flat()).slice(0, 10).map((w) => { const c = choice(w, levelWords(levelOf(n).id), true); return { w: w.id, o: c.k === "choice" ? c.options.map((o) => o.id) : [] }; });
    await api(`groups/${g.id}/challenges`, { title: `10 words from ${stageName(n)}: ${getStage(n)!.title}`, words });
    setMaking(false);
    reload();
  };
  return (
    <section className={`${panel} p-5`}>
      <SectionTitle title="Word challenges" />
      {g.challenges.length === 0 && !making && <p className="mb-3 text-[15px] leading-relaxed text-muted">Everyone answers the same 10 words. Then you see how the group did.</p>}
      <ul className="divide-y divide-line">
        {g.challenges.slice(0, 5).map((c) => <li key={c.id}><button onClick={() => onPlay(c.id)} className="flex w-full items-center gap-3 rounded-lg py-3 text-left hover:bg-tint"><span className="min-w-0 flex-1"><span className="block font-medium leading-snug">{c.title}</span><span className="block text-sm text-muted">By {c.by}, {c.done} done</span></span><span className="shrink-0 text-sm font-medium tabular-nums">{c.mine === null ? "Play" : `${c.mine} / 10`}</span></button></li>)}
      </ul>
      {making ? <div className="mt-3 border-t border-line pt-4"><Form onSend={make} button="Send to the group"><label className="block text-[15px]">Words from<select value={n} onChange={(e) => setStage(Number(e.target.value))} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-paper px-3">{LEVELS.map((l) => <optgroup key={l.id} label={l.name}>{l.stages.map((s, i) => <option key={s.title} value={l.base + i + 1}>Stage {i + 1}: {s.title}</option>)}</optgroup>)}</select></label></Form></div>
        : <button onClick={() => setMaking(true)} className={`${btn.secondary} mt-3 w-full`}>New challenge</button>}
    </section>
  );
}
type Round = { id: number; title: string; words: { w: string; o: string[] }[]; done: boolean; results: { id: string; name: string; score: number }[] };
const wordOf = (id: string) => ALL_WORDS.find((w) => w.id === id);
function Play({ id, onClose }: { id: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { data, error, reload } = useApi<Round>(`challenges/${id}`);
  const [picks, setPicks] = useState<string[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [fail, setFail] = useState("");
  const meaning = useMeaning();
  useEffect(() => { ref.current?.showModal(); }, []);
  const send = async (all: string[]) => { setFail(""); try { await api(`challenges/${id}`, { picks: all }); await reload(); } catch (e) { setFail(errorText(e)); } };
  const q = data?.words[picks.length];
  const w = q && wordOf(q.w);
  const total = data?.results.reduce((n, r) => n + r.score, 0) ?? 0;
  const next = () => { const all = [...picks, pick!]; setPicks(all); setPick(null); if (all.length === data!.words.length) void send(all); };
  return (
    <dialog ref={ref} onClose={onClose} aria-label="Word challenge" className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/40">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3"><h2 className="text-lg font-medium leading-snug">{data?.title ?? "Word challenge"}</h2><button onClick={() => ref.current?.close()} aria-label="Close" className="-mr-2 -mt-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-tint"><X size={20} strokeWidth={1.5} aria-hidden /></button></div>
        {!data ? (error ? <Problem text={error} retry={reload} /> : <Loading />) : data.done ? (
          <div className="mt-3">
            <p className="text-muted">Together: <span className="font-medium tabular-nums text-ink">{total} of {data.results.length * data.words.length}</span></p>
            <ul className="mt-2 divide-y divide-line border-y border-line">{data.results.map((r) => <li key={r.id} className="flex justify-between py-2.5"><span>{r.name}</span><span className="tabular-nums">{r.score} / {data.words.length}</span></li>)}</ul>
            <h3 className="mt-5 font-medium">The words</h3>
            <ul className="mt-1 divide-y divide-line">{data.words.map((x, i) => { const y = wordOf(x.w); return y && <li key={x.w} className="flex items-baseline justify-between gap-4 py-2"><span lang="de" className={`font-serif text-lg font-medium ${picks[i] && picks[i] !== x.w ? "text-bad" : ""}`}>{label(y)}</span><span className="text-right text-[15px] text-muted">{meaning(y).main}</span></li>; })}</ul>
          </div>
        ) : q && w ? (
          <div className="mt-2">
            <p className="text-sm tabular-nums text-muted">Word {picks.length + 1} of {data.words.length}</p>
            <p lang="de" className="py-7 text-center font-serif text-3xl font-medium">{label(w)}</p>
            <div className="grid gap-2">
              {q.o.map((o) => { const x = wordOf(o); if (!x) return null; const good = !!pick && o === q.w, bad = pick === o && !good; const m = meaning(x);
                return <button key={o} disabled={!!pick} onClick={() => { setPick(o); countActivity(); }} className={`min-h-12 rounded-[10px] border px-4 py-2 text-left transition-colors ${good ? "border-good bg-good-soft" : bad ? "border-bad bg-bad-soft" : "border-line hover:bg-tint"}`}>{m.main}{m.sub && <span className="ml-2 text-[15px] text-muted">{m.sub}</span>}{(good || bad) && <span className="sr-only"> ({good ? "right" : "wrong"})</span>}</button>; })}
            </div>
            <button disabled={!pick} onClick={next} className={`${btn.primary} mt-4 w-full`}>{picks.length + 1 === data.words.length ? "Finish" : "Next"}</button>
          </div>
        ) : fail ? <Problem text={fail} retry={() => void send(picks)} /> : <Loading />}
      </div>
    </dialog>
  );
}
