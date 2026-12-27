"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ThumbsUp } from "lucide-react";
import { getStage, stageName } from "@/data/levels";
import { readLevel, useLevel } from "@/lib/level";
import { api, errorText } from "@/lib/api";
import { ago, useApi, useQuery } from "@/lib/client";
import { diffWords } from "@/lib/diff";
import { Area, Field, Form, Loading, Members, More, Problem, RulesLink } from "./social";
import { SectionTitle, btn, panel } from "./ui";

type Item = { id: string; kind: "question" | "writing"; stage: number | null; title: string; body: string; created: number; by: string; mine: boolean; replies: number };
const TABS = [["writing", "Correct writing"], ["question", "Questions"], ["mine", "My posts"]] as const;
const intro = "Ask questions about German and correct each other's texts. Explaining something to others is one of the best ways to learn it.";

export function CommunityPage() {
  return <Members title="Help each other" text={intro}><Feed /></Members>;
}
function Feed() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("writing");
  const level = useLevel();
  const [all, setAll] = useState(false);
  const [more, setMore] = useState<{ tab: string; posts: Item[]; end: boolean }>({ tab: "", posts: [], end: false });
  const path = tab === "mine" ? "posts?mine=true" : `posts?kind=${tab}${all ? "" : `&level=${level}`}`;
  const { data, error, reload } = useApi<{ posts: Item[] }>(path);
  const extra = more.tab === path ? more : { posts: [], end: false };
  const posts = [...(data?.posts ?? []), ...extra.posts];
  const load = async () => { const r = await api<{ posts: Item[] }>(`${path}&before=${posts[posts.length - 1].created}`).catch(() => null); if (r) setMore({ tab: path, posts: [...extra.posts, ...r.posts], end: r.posts.length < 20 }); };
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-1 rounded-[10px] bg-tint p-1 sm:flex-none" role="group" aria-label="Show">{TABS.map(([k, t]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className={`h-10 flex-1 whitespace-nowrap rounded-md px-3 text-[15px] sm:px-4 ${tab === k ? "bg-surface font-medium" : "text-muted"}`}>{t}</button>)}</div>
        {tab !== "mine" && <button onClick={() => setAll(!all)} aria-pressed={all} className={btn.small}>{all ? "Showing all levels" : `Only ${level.toUpperCase()}`}</button>}
        <Link href="/community/new" className={`${btn.primary} w-full sm:ml-auto sm:w-auto`}>Ask a question</Link>
      </div>
      {!data ? (error ? <Problem text={error} retry={reload} /> : <Loading />) : posts.length === 0 ? (
        <div className={`${panel} p-6`}><p className="leading-relaxed">{tab === "writing" ? "No texts yet. Do a writing task in your stage and ask others to correct it." : tab === "question" ? "No questions yet. Ask the first one." : "You have not written anything yet."}</p>{tab !== "question" && <Link href="/learn" className={`${btn.secondary} mt-4`}>Go to your stage</Link>}</div>
      ) : (
        <ul className={`${panel} divide-y divide-line overflow-hidden`}>
          {posts.map((p) => (
            <li key={p.id}><Link href={`/community/post?id=${p.id}`} className="flex gap-4 px-5 py-4 transition-colors hover:bg-tint">
              <span className="min-w-0 flex-1"><span className="block font-medium leading-snug [overflow-wrap:anywhere]">{p.title}</span>{p.body && <span lang={p.kind === "writing" ? "de" : undefined} className={`mt-0.5 line-clamp-2 [overflow-wrap:anywhere] ${p.kind === "writing" ? "font-serif" : "text-muted"}`}>{p.body}</span>}<span className="mt-1 block text-sm text-muted">{p.mine ? "You" : p.by}, {ago(p.created)}{p.stage ? `, ${stageName(p.stage)}` : ""}</span></span>
              <span className={`shrink-0 self-center text-sm tabular-nums ${p.replies ? "text-muted" : "font-medium"}`}>{p.replies ? `${p.replies} ${p.replies === 1 ? "answer" : "answers"}` : p.mine ? "No answer yet" : "Help"}</span>
            </Link></li>
          ))}
        </ul>
      )}
      {!!data && posts.length >= 20 && data.posts.length === 20 && !extra.end && <button onClick={load} className={`${btn.secondary} mt-4`}>Show more</button>}
    </>
  );
}

export function NewPost() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const router = useRouter();
  return (
    <Members title="Ask a question" text={intro}>
      <div className={`${panel} max-w-2xl p-6`}>
        <Form button="Ask" onSend={async () => router.replace(`/community/post?id=${(await api<{ id: string }>("posts", { kind: "question", title, body, level: readLevel() })).id}`)}>
          <Field label="Your question" hint="For example: When do I use seit and when vor?" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} maxLength={120} />
          <Area label="More details (optional)" rows={5} maxLength={3000} value={body} onChange={(e) => setBody(e.target.value)} />
          <p className="text-sm text-muted">Every student can read this. Don&apos;t write phone numbers or addresses. See the <RulesLink />.</p>
        </Form>
      </div>
    </Members>
  );
}

type Reply = { id: number; body: string; correction: string | null; created: number; userId: string; by: string; mine: boolean; likes: number; liked: boolean };
type Full = { post: Item & { userId: string }; replies: Reply[] };
export function PostPage() {
  return <Members title="Log in to read this" text={intro}><One /></Members>;
}
function One() {
  const id = useQuery("id");
  const router = useRouter();
  const { data, error, reload } = useApi<Full>(id ? `posts/${id}` : null);
  if (!data) return error || id === null ? <Problem text={error ?? "This post is gone"} retry={error ? reload : undefined} /> : <Loading />;
  const { post: p, replies } = data;
  const task = p.stage ? getStage(p.stage)?.write : null;
  return (
    <div className="max-w-3xl">
      <article className={`${panel} p-5 sm:p-6`}>
        <div className="flex items-start gap-3"><h1 className="flex-1 text-2xl font-medium leading-tight [overflow-wrap:anywhere]">{p.title}</h1><More a={{ kind: "post", id: p.id, userId: p.userId, by: p.by, mine: p.mine }} onDone={() => router.replace("/community")} /></div>
        <p className="mt-1 text-sm text-muted">{p.mine ? "You" : p.by}, {ago(p.created)}</p>
        {p.kind === "writing" && task && <p className="mt-4 text-[15px] leading-relaxed text-muted">Task: {task.task} {task.points.join(". ")}.</p>}
        {p.body && <p lang={p.kind === "writing" ? "de" : undefined} className={`mt-4 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere] ${p.kind === "writing" ? "font-serif text-xl" : "text-[17px]"}`}>{p.body}</p>}
      </article>
      <section className="mt-6">
        <SectionTitle title={p.kind === "writing" ? "Corrections and answers" : "Answers"} meta={replies.length || undefined} />
        {replies.length === 0 && <p className="text-muted">{p.mine ? "No answer yet. While you wait, correct someone else's text." : "No answer yet. Can you help?"}</p>}
        <ul className="space-y-3">{replies.map((r) => <One1 key={r.id} r={r} original={p.body} reload={reload} />)}</ul>
      </section>
      <Answer key={replies.length} p={p} onSent={reload} />
    </div>
  );
}
function One1({ r, original, reload }: { r: Reply; original: string; reload: () => Promise<void> }) {
  const [fail, setFail] = useState("");
  const like = async () => { setFail(""); try { await api(`replies/${r.id}/like`, { yes: !r.liked }); await reload(); } catch (e) { setFail(errorText(e)); } };
  return (
    <li className={`${panel} p-5`}>
      <div className="flex items-center gap-2"><p className="flex-1 text-sm text-muted">{r.mine ? "You" : r.by}, {ago(r.created)}</p><More a={{ kind: "reply", id: r.id, userId: r.userId, by: r.by, mine: r.mine }} onDone={() => void reload()} /></div>
      {r.correction && (
        <p lang="de" className="mt-1 whitespace-pre-wrap font-serif text-xl leading-relaxed [overflow-wrap:anywhere]">
          {diffWords(original, r.correction).map((d, i) => d.k === "same" ? d.t : d.k === "add" ? <ins key={i} className="rounded bg-good-soft px-0.5 text-good no-underline">{d.t}</ins> : <del key={i} className="text-bad">{d.t}</del>)}
        </p>
      )}
      {r.body && <p className="mt-2 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">{r.body}</p>}
      <div className="mt-3">{r.mine ? <p className="text-sm text-muted">{r.likes ? `Helped ${r.likes} ${r.likes === 1 ? "student" : "students"}` : ""}</p> : <button aria-pressed={r.liked} onClick={like} className={btn.small}>{r.liked ? <Check size={16} strokeWidth={2} aria-hidden /> : <ThumbsUp size={16} strokeWidth={1.5} aria-hidden />}Helpful{r.likes > 0 && <span className="tabular-nums text-muted">{r.likes}</span>}</button>}</div>
      {fail && <p role="alert" className="mt-2 text-sm text-bad">{fail}</p>}
    </li>
  );
}
function Answer({ p, onSent }: { p: Item; onSent: () => Promise<void> }) {
  const [body, setBody] = useState("");
  const [fix, setFix] = useState(p.body);
  const fixing = p.kind === "writing" && !p.mine;
  return (
    <section className={`${panel} mt-6 p-5`}>
      <Form button={fixing ? "Send correction" : "Send answer"} onSend={async () => { await api(`posts/${p.id}/replies`, { body, correction: fixing ? fix : "" }); await onSent(); }}>
        {fixing && <Area label="Correct the text" hint="Change only what is wrong. Your changes are shown in colour." lang="de" rows={6} maxLength={3000} value={fix} spellCheck={false} onChange={(e) => setFix(e.target.value)} />}
        <Area label={fixing ? "Explain it (optional)" : "Your answer"} rows={3} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} />
      </Form>
    </section>
  );
}
