"use client";

import { useEffect, useRef, useState, type PointerEvent as Drag, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BookA, ChevronDown, ChevronLeft, ChevronRight, Search, Volume2, X } from "lucide-react";
import { core, plain } from "@/data/core";
import { label, type Word } from "@/data/vocab";
import { sayWord } from "@/lib/audio";
import { germanVoice, speak } from "@/lib/speak";
import { adjective, courseWords, entries, GRAMMAR, norm, onOpenDict, openDict, PERSONS, recent, remember, search, tenses, type Entry, type Found, type Row } from "@/lib/dict";

const TEXT: Record<string, string> = { der: "text-der", die: "text-die", das: "text-das" };
const FILL: Record<string, string> = { der: "bg-der text-surface", die: "bg-die text-surface", das: "bg-das text-surface" };
const phone = () => window.matchMedia("(max-width: 767px)").matches;
// While an exam or a test runs, there is no help.
const EXAMS = ["/exam/1", "/exam/a1", "/try/level"];
const noHelp = () => document.querySelector("[data-no-dict]") !== null;
/** One word or a short phrase that is marked on the page. */
const marked = () => { const s = window.getSelection()?.toString().trim() ?? ""; return s.length > 1 && s.length <= 40 && !s.includes("\n") ? s : ""; };

/** The button in the corner of every page, and the window it opens. */
export default function Dictionary() {
  const path = usePathname();
  const [open, setOpen] = useState<{ start: string; run: number } | null>(null);
  const back = useRef<HTMLElement | null>(null);
  const off = EXAMS.includes(path);

  useEffect(() => {
    if (off) return;
    const show = () => {
      if (noHelp()) return;
      const start = marked();
      setOpen((o) => {
        if (!o) back.current = document.activeElement as HTMLElement | null;
        return { start, run: (o?.run ?? 0) + 1 };
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); show(); }
    };
    const stop = onOpenDict(show);
    window.addEventListener("keydown", onKey);
    return () => { stop(); window.removeEventListener("keydown", onKey); };
  }, [off]);

  if (off) return null;
  const close = () => { setOpen(null); back.current?.focus?.({ preventScroll: true }); };
  return (
    <>
      {!open && (
        <button type="button" onMouseDown={(e) => e.preventDefault() /* keeps the marked word */} onClick={openDict} aria-label="Open the dictionary" title="Dictionary (Ctrl K)"
          className="app-chrome fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-paper shadow-lg transition-transform active:scale-95 md:bottom-6 md:right-6">
          <BookA size={24} strokeWidth={1.75} aria-hidden />
        </button>
      )}
      {open && <Window start={open.start} run={open.run} onClose={close} />}
    </>
  );
}

function Window({ start, run, onClose }: { start: string; run: number; onClose: () => void }) {
  const [text, setText] = useState(start);
  const [found, setFound] = useState<{ q: string; r: Found | null }>({ q: "", r: null }); // r null: could not load
  const [trail, setTrail] = useState<Row[]>([]); // the words that are open, the last one is shown
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), body = useRef<HTMLDivElement>(null);
  const grip = useRef<{ x: number; y: number } | null>(null);
  const last = recent.use();
  const q = text.trim();
  const word = trail.at(-1);

  // Ctrl K, or the button in a lesson, while the window is already open
  const [seen, setSeen] = useState(run);
  if (seen !== run) { setSeen(run); setTrail([]); if (start) setText(start); }
  useEffect(() => { field.current?.focus(); field.current?.select(); }, [run]);

  useEffect(() => {
    if (!q) return;
    let on = true;
    const t = setTimeout(() => search(q).then((r) => { if (on) setFound({ q, r }); }, () => { if (on) setFound({ q, r: null }); }), 120);
    return () => { on = false; clearTimeout(t); };
  }, [q]);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [word, q]);

  // On a phone the window covers the page, so the back button closes it and not the lesson behind it.
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  const [sheet] = useState(phone);
  useEffect(() => {
    if (!sheet) return;
    const h = window.history;
    if (!h.state?.dict) h.pushState({ ...h.state, dict: true }, "");
    const onPop = () => closeRef.current();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [sheet]);
  const leave = () => (sheet ? window.history.back() : onClose());

  // Double-click a word on the page
  useEffect(() => {
    const look = (e: MouseEvent) => {
      const w = marked();
      if (w && !box.current?.contains(e.target as Node) && !(e.target as Element).closest("input, textarea, button, a")) { setTrail([]); setText(w); }
    };
    window.addEventListener("dblclick", look);
    return () => window.removeEventListener("dblclick", look);
  }, []);

  const grab = (e: Drag) => {
    if (sheet || (e.target as Element).closest("button, input")) return;
    const r = box.current!.getBoundingClientRect();
    grip.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: Drag) => {
    if (!grip.current) return;
    const b = box.current!;
    setAt({ x: Math.max(8, Math.min(window.innerWidth - b.offsetWidth - 8, e.clientX - grip.current.x)), y: Math.max(8, Math.min(window.innerHeight - 64, e.clientY - grip.current.y)) });
  };
  const show = (r: Row) => { remember(r.word); setTrail((t) => [...t, r]); };
  const results = found.r && q ? found.r : null;
  const typed = useRef(q);
  useEffect(() => { typed.current = q; });
  const enter = () => {
    if (!q || word) return;
    search(q).then((x) => { const r = x[x.first][0] ?? x.german[0] ?? x.english[0]; if (r && typed.current === q) show(r); }, () => setFound({ q, r: null }));
  };

  return (
    <>
      {sheet && <div className="fixed inset-0 z-[59] bg-black/40" onClick={leave} aria-hidden />}
      <div ref={box} role="dialog" aria-label="Dictionary" aria-modal={sheet || undefined}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") return; e.stopPropagation(); if (e.key === "Escape") { if (word) setTrail((t) => t.slice(0, -1)); else leave(); } }}
        style={at && !sheet ? { left: at.x, top: at.y, right: "auto", bottom: "auto" } : undefined}
        className="rise fixed inset-x-0 bottom-0 z-[60] flex h-[88dvh] flex-col overflow-hidden rounded-t-2xl border border-line bg-surface shadow-2xl md:inset-x-auto md:bottom-6 md:right-6 md:h-[min(40rem,calc(100dvh-3rem))] md:w-[25rem] md:rounded-2xl">
        <header onPointerDown={grab} onPointerMove={move} onPointerUp={() => { grip.current = null; }} onPointerCancel={() => { grip.current = null; }} className="shrink-0 bg-[var(--scene-sky)] px-4 pb-4 pt-2 md:cursor-grab md:touch-none md:active:cursor-grabbing">
          <div className="flex h-11 items-center gap-1">
            {word && <button type="button" onClick={() => setTrail((t) => t.slice(0, -1))} aria-label="Back to the results" className="-ml-2.5 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-surface/50"><ChevronLeft size={22} strokeWidth={2} aria-hidden /></button>}
            <h2 className="flex-1 select-none text-lg font-bold">Dictionary</h2>
            <button type="button" onClick={leave} aria-label="Close the dictionary" className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-surface/50"><X size={20} strokeWidth={2} aria-hidden /></button>
          </div>
          <label className="mt-1 flex h-12 items-center gap-2.5 rounded-lg bg-surface px-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
            <Search size={18} strokeWidth={1.75} className="shrink-0 text-muted" aria-hidden />
            <input ref={field} value={text} onChange={(e) => { setText(e.target.value); setTrail([]); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) enter(); }}
              aria-label="German or English word" placeholder="German or English word" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" maxLength={60} className="min-w-0 flex-1 bg-transparent text-lg !outline-none placeholder:text-muted" />
            {text && <button type="button" onClick={() => { setText(""); setTrail([]); field.current?.focus(); }} aria-label="Clear" className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-tint"><X size={16} strokeWidth={2} aria-hidden /></button>}
          </label>
        </header>

        <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
          {word ? <WordView key={word.word + (word.form ?? "")} row={word} />
            : !q ? <Start last={last} onPick={(w) => { setText(w); field.current?.focus(); }} sheet={sheet} />
            : found.q && !found.r ? <Note title="The dictionary did not load">Check your internet and type the word again. Words you looked up before also open without internet.</Note>
            : !results ? <p role="status" className="p-5 text-muted">Searching</p>
            : results.german.length + results.english.length === 0 ? found.q !== q ? null : <Note title={`Nothing found for “${q}”`}>Check the spelling, or type only the first letters. A long German word is often two words: look up the last part first.</Note>
            : (results.first === "german" ? (["german", "english"] as const) : (["english", "german"] as const)).map((k) => results[k].length > 0 && (
              <section key={k} aria-label={k === "german" ? "German words" : "English words"} className="pt-4">
                <h3 className="px-5 text-sm font-medium text-muted">{k === "german" ? "German" : "English"}</h3>
                <ul className="mt-1 divide-y divide-line">
                  {results[k].map((r) => <li key={r.word + r.en}><Result r={r} from={k} onPick={() => show(r)} /></li>)}
                </ul>
              </section>
            ))}
        </div>
      </div>
    </>
  );
}

const Note = ({ title, children }: { title: string; children: ReactNode }) => <div role="status" className="p-5"><p className="text-lg font-bold">{title}</p><p className="mt-1.5 leading-relaxed text-muted">{children}</p></div>;

function Start({ last, onPick, sheet }: { last: string[]; onPick: (w: string) => void; sheet: boolean }) {
  const chips = (words: string[]) => <div className="mt-2.5 flex flex-wrap gap-2">{words.map((w) => <button key={w} type="button" lang="de" onClick={() => onPick(w)} className="min-h-10 rounded-lg bg-tint px-3.5 font-serif text-lg transition-colors hover:bg-line">{w}</button>)}</div>;
  return (
    <div className="space-y-6 p-5">
      {last.length > 0 && <section><h3 className="font-bold">Your last words</h3>{chips(last)}</section>}
      <section>
        <h3 className="font-bold">Type a word just as you see it</h3>
        <p className="mt-1 leading-relaxed text-muted">Every form works: a past tense, a plural, or the English word.</p>
        {chips(["ging", "Häuser", "aufgestanden", "bread"])}
      </section>
      {!sheet && <p className="text-ui leading-relaxed text-muted">Double-click any word on the page to look it up. Drag this window by its blue part.</p>}
    </div>
  );
}

function Result({ r, from, onPick }: { r: Row; from: "german" | "english"; onPick: () => void }) {
  const de = <span lang="de" className="font-serif text-xl font-medium leading-snug [overflow-wrap:anywhere]">{r.art && <span className={TEXT[r.art.split("/")[0]]}>{r.art} </span>}{r.word}</span>;
  return (
    <button type="button" onClick={onPick} className="flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors hover:bg-tint">
      <span className="min-w-0 flex-1">
        {r.form && r.form !== r.word && <span className="block text-sm text-muted"><span lang="de">{r.form}</span> is a form of</span>}
        {de}
        <span className={`block leading-snug ${from === "english" ? "font-medium" : "text-muted"}`}>{r.en}</span>
      </span>
      <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
    </button>
  );
}

/* ---------- One word ---------- */
function WordView({ row }: { row: Row }) {
  const [list, setList] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [mute, setMute] = useState(false);
  useEffect(() => {
    let on = true;
    entries(row.word).then((e) => { if (on) setList(e); }, () => { if (on) { setFailed(true); setList([]); } });
    return () => { on = false; };
  }, [row.word]);
  const course = courseWords(row.word);
  const own = row.course ?? course[0];
  // the same word can be a noun and a surname: the kind that fits the article comes first
  const sorted = list && [...list].sort((a, b) => Number(!!b.v && /^(hat|ist) /.test(own?.extra ?? "")) - Number(!!a.v && /^(hat|ist) /.test(own?.extra ?? "")));
  const art = row.art || (own?.art === "pl" ? "die" : own?.art) || "";
  const say = () => { if (own) void sayWord(own); else if (germanVoice()) speak(art ? `${art.split("/")[0]} ${row.word}` : row.word); else setMute(true); };
  const ipa = sorted?.find((e) => e.i)?.i;
  const long = row.word.length;
  return (
    <article>
      <div className={`flex items-end gap-3 px-5 py-5 ${FILL[art.split("/")[0]] ?? "bg-ink text-paper dark:bg-tint dark:text-ink"}`}>
        <div className="min-w-0 flex-1">
          {art && <p lang="de" className="font-serif text-xl font-medium leading-none">{art}</p>}
          <h3 lang="de" className={`mt-1 hyphens-auto font-serif font-medium leading-tight tracking-normal [overflow-wrap:anywhere] ${long > 18 ? "text-2xl" : long > 11 ? "text-3xl" : "text-4xl"}`}>{row.word}</h3>
          {ipa && <p className="mt-1">{ipa}</p>}
        </div>
        <button type="button" onClick={say} aria-label={`Listen to ${row.word}`} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25 dark:bg-black/10 dark:hover:bg-black/20"><Volume2 size={22} strokeWidth={1.75} aria-hidden /></button>
      </div>
      <div className="space-y-6 px-5 py-5">
        {mute && <p role="status" className="rounded-lg bg-tint px-3.5 py-2.5 text-ui">This device has no German voice, so only words from our course have sound here.</p>}
        {GRAMMAR[row.word] && <p className="text-lg leading-snug">{GRAMMAR[row.word]}</p>}
        {(course.length ? course : own ? [own] : []).map((w) => <CourseWord key={w.id} w={w} />)}
        {!list ? <p role="status" className="text-muted">Loading</p> : failed ? <p role="alert" className="text-muted">The rest did not load. Check your internet and open the word again.</p>
          : sorted!.map((e, i) => <EntryView key={i} e={e} word={row.word} form={row.form} own={own} first={i === 0} />)}
        {!!list?.length && (
          <p className="border-t border-line pt-4 text-sm leading-relaxed text-muted">
            From <a href={`https://en.wiktionary.org/wiki/${encodeURIComponent(row.word)}#German`} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">Wiktionary</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">CC BY-SA 4.0</a>, shortened. Written by volunteers, so check important words.
          </p>
        )}
      </div>
    </article>
  );
}

/** What our own course says about the word: this is what the student learns. */
function CourseWord({ w }: { w: Word }) {
  const c = core(w.id);
  return (
    <section className="rounded-xl bg-mark-soft px-4 py-3">
      <p className="text-sm font-medium">In your course: <span lang="de">{label(w)}</span></p>
      <p className="mt-0.5 text-lg font-semibold leading-snug">{w.en}</p>
      {c && <p lang="de" className="mt-1 font-serif text-lg leading-snug">{plain(c.de)}</p>}
    </section>
  );
}

function EntryView({ e, word, form, own, first }: { e: Entry; word: string; form?: string; own?: Word; first: boolean }) {
  const [all, setAll] = useState(false);
  const shown = all ? e.s : e.s.slice(0, first ? 5 : 3);
  const kind = [e.p, e.a?.map((a) => (a === "pl" ? "only plural" : a)).join(" or "), e.n].filter(Boolean).join(", ");
  return (
    <section>
      <h4 className="font-bold first-letter:uppercase">{kind}</h4>
      <ol className="mt-1.5 space-y-2.5">
        {shown.map(([en, tags, ex], i) => (
          <li key={i} className="flex gap-3 leading-snug">
            {e.s.length > 1 && <span className="w-4 shrink-0 text-right tabular-nums text-muted">{i + 1}</span>}
            <div className="min-w-0">
              <p>{en}{tags.length > 0 && <span className="text-muted"> ({tags.join(", ")})</span>}</p>
              {ex && <p className="mt-1 text-ui text-muted"><span lang="de" className="font-serif text-base text-ink">{ex[0]}</span><br />{ex[1]}</p>}
            </div>
          </li>
        ))}
      </ol>
      {e.s.length > shown.length && <button type="button" onClick={() => setAll(true)} className="mt-2 min-h-9 text-ui font-medium underline underline-offset-4">Show {e.s.length - shown.length} more</button>}
      {e.d && <Cases e={e} form={form} />}
      {e.v && <Verbs e={e} word={word} form={form} own={own} />}
      {e.c && <p className="mt-4 leading-relaxed"><span className="text-muted">More, most: </span><span lang="de" className="font-serif text-lg">{word}, <Mark on={e.c[0]} form={form} />, <Mark on={e.c[1]} form={form} /></span></p>}
      {e.t && <Endings stem={e.t} form={form} />}
    </section>
  );
}

/** The form the student typed gets the yellow marker, wherever it is in a table. */
function Mark({ on, form }: { on: string; form?: string }) {
  const hit = !!form && on.replace(/!$/, "").split(" / ").some((x) => norm(x) === norm(form));
  return hit ? <mark className="rounded bg-mark px-1 text-on-mark">{on}</mark> : <>{on}</>;
}
const CASES = ["Nominativ", "Akkusativ", "Dativ", "Genitiv"];
const ART: Record<string, string[]> = { der: ["der", "den", "dem", "des"], die: ["die", "die", "der", "der"], das: ["das", "das", "dem", "des"], pl: ["die", "die", "den", "der"] };
function Cases({ e, form }: { e: Entry; form?: string }) {
  const [one = [], many = []] = e.d!, a = ART[e.a?.[0] ?? ""] ?? ["", "", "", ""];
  const has = (x: string[]) => x.some((y) => y && y !== "-");
  const cell = (art: string, w?: string) => (w && w !== "-" ? <><span className="text-muted">{art} </span><Mark on={w} form={form} /></> : <span className="text-muted">–</span>);
  return (
    <table className="mt-4 w-full border-collapse text-left">
      <thead><tr className="text-sm text-muted"><th scope="col" className="sr-only">Case</th>{has(one) && <th scope="col" className="pb-1.5 pr-2 font-medium">Singular</th>}{has(many) && <th scope="col" className="pb-1.5 font-medium">Plural</th>}</tr></thead>
      <tbody>{CASES.map((c, i) => (
        <tr key={c} className="border-t border-line align-top">
          <th scope="row" className="py-1.5 pr-3 text-sm font-normal leading-6 text-muted">{c}</th>
          {has(one) && <td lang="de" className="py-1.5 pr-2 font-serif [overflow-wrap:anywhere]">{cell(a[i], one[i])}</td>}
          {has(many) && <td lang="de" className="py-1.5 font-serif [overflow-wrap:anywhere]">{cell(ART.pl[i], many[i])}</td>}
        </tr>
      ))}</tbody>
    </table>
  );
}

function Verbs({ e, word, form, own }: { e: Entry; word: string; form?: string; own?: Word }) {
  const v = e.v!;
  const taught = /^(hat|ist) /.exec(own?.extra ?? "")?.[1];
  const all = tenses(word, v, taught === "ist" ? "sein" : taught === "hat" ? "haben" : undefined);
  const both = v.ax.includes(" / ");
  const has = (t: (typeof all)[number]) => !!form && t.rows.some(([, x]) => x.replace(/!$/, "").split(" / ").some((y) => norm(y) === norm(form)));
  const main = all.slice(0, 3), more = all.slice(3);
  const table = (t: (typeof all)[number]) => (
    <section key={t.name}>
      <h5><span lang="de" className="font-semibold">{t.name}</span> <span className="text-sm text-muted">{t.en}</span></h5>
      <dl className="mt-1.5">{t.rows.map(([p, f]) => <div key={p} className="flex gap-3 border-t border-line py-1.5"><dt lang="de" className="w-20 shrink-0 text-muted">{p}</dt><dd lang="de" className="min-w-0 font-serif"><Mark on={f} form={form} /></dd></div>)}</dl>
    </section>
  );
  return (
    <div className="mt-4 space-y-5">
      <p className="leading-relaxed"><span className="text-muted">Three forms: </span><span lang="de" className="font-serif text-lg">{word}, <Mark on={v.pt[2] || "–"} form={form} />, {all.find((t) => t.name === "Perfekt")?.rows.find(([p]) => p === PERSONS[2])?.[1].split(" ")[0]} <Mark on={v.pp || "–"} form={form} /></span></p>
      {both && <p className="text-ui leading-snug text-muted">This verb can use haben or sein. It depends on the meaning.</p>}
      {main.map(table)}
      {more.length > 0 && <More title="More tenses" open={more.some(has)}><div className="space-y-5 pt-3">{more.map(table)}{v.p1 && <p><span className="text-muted">Partizip I: </span><span lang="de" className="font-serif">{v.p1}</span></p>}</div></More>}
    </div>
  );
}

function Endings({ stem, form }: { stem: string; form?: string }) {
  return (
    <div className="mt-3"><More title="Endings before a noun" open={!!form}>
      <div className="space-y-5 pt-3">{adjective(stem).map((t) => (
        <table key={t.name} className="w-full border-collapse text-left text-ui">
          <caption className="mb-1.5 text-left font-medium first-letter:uppercase">{t.name}</caption>
          <thead><tr>{["Case", "der", "die", "das", "plural"].map((h, i) => <th key={h} scope="col" className={`pb-1 pr-1 text-sm font-medium ${i ? TEXT[h] ?? "text-pl" : "text-muted"}`}>{i ? h : ""}</th>)}</tr></thead>
          <tbody>{t.rows.map(([c, ...f]) => <tr key={c} className="border-t border-line"><th scope="row" className="py-1.5 pr-2 text-sm font-normal text-muted">{c.slice(0, 3)}.</th>{f.map((x, i) => <td key={i} lang="de" className="py-1.5 pr-1 font-serif [overflow-wrap:anywhere]"><Mark on={x} form={form} /></td>)}</tr>)}</tbody>
        </table>
      ))}</div>
    </More></div>
  );
}
const More = ({ title, open, children }: { title: string; open: boolean; children: ReactNode }) => (
  <details open={open} className="group rounded-xl border border-line px-4 py-1">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">{title}<ChevronDown size={18} strokeWidth={1.5} className="transition-transform group-open:rotate-180" aria-hidden /></summary>
    <div className="pb-3">{children}</div>
  </details>
);
