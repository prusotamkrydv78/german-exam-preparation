"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Download } from "lucide-react";
import { ALL_WORDS } from "@/data/allWords";
import { isCore } from "@/data/core";
import { TOPICS } from "@/data/vocab";
import { deleteEverything, lastBackup, makeBackup, markBackup, readBackup } from "@/lib/backup";
import { canSave, saveAudio, savedState, savePages } from "@/lib/offline";
import { REPORT_EMAIL, reportText, reports, sendText } from "@/lib/reports";
import { lang, type Lang } from "@/lib/settings";
import { weekSummary } from "@/lib/study";
import { Meaning } from "./Meaning";
import { Bar, btn, panel } from "./ui";

const LANGS: { id: Lang; label: string }[] = [
  { id: "both", label: "नेपाली + English" },
  { id: "ne", label: "नेपाली" },
  { id: "en", label: "English" },
];
const AUDIO = ALL_WORDS.flatMap((w) => [`w/${w.id}`, ...(isCore(w.id) ? [`s/${w.id}`] : [])]);
const MB = Math.round(AUDIO.reduce((n, id) => n + (id[0] === "s" ? 9.5 : 4.3), 0) / 1024);

function Block({ title, text, children }: { title: string; text?: ReactNode; children: ReactNode }) {
  return (
    <section className={`${panel} p-5`}>
      <h2 className="text-lg font-medium">{title}</h2>
      {text && <p className="mt-1 max-w-[60ch] text-[15px] leading-relaxed text-muted">{text}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function Settings({ urls }: { urls: string[] }) {
  const l = lang.use();
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Block title="Meanings" text="Core words have a Nepali meaning. All other words show English.">
        <div className="flex rounded-[10px] bg-tint p-1" role="group" aria-label="Meaning language">
          {LANGS.map((x) => (
            <button key={x.id} onClick={() => lang.set(x.id)} aria-pressed={l === x.id} className={`h-10 flex-1 whitespace-nowrap rounded-md px-2 text-[15px] transition-colors ${l === x.id ? "bg-surface font-medium" : "text-muted hover:text-ink"}`}>{x.label}</button>
          ))}
        </div>
        <div className="mt-4 flex items-baseline gap-4 border-t border-line pt-4">
          <span lang="de" className="font-serif text-lg font-medium">{TOPICS[0].words[0].word}</span>
          <Meaning w={TOPICS[0].words[0]} className="text-[17px]" />
        </div>
      </Block>
      <Offline urls={urls} />
      <Install />
      <Backup />
      <Group />
      <Reports />
      <Block title="Delete my progress" text="Removes every word, score, setting and saved file from this device. This cannot be undone, so make a backup first.">
        <button onClick={() => { if (window.confirm("Delete all your progress on this device? This cannot be undone.")) void deleteEverything(); }} className={`${btn.secondary} text-bad`}>Delete everything</button>
      </Block>
      <ul className={`${panel} divide-y divide-line overflow-hidden`}>
        {[["/privacy", "Privacy · गोपनीयता"], ["/credits", "How the word list was made, and credits"]].map(([href, label]) => (
          <li key={href}><Link href={href} className="flex min-h-13 items-center justify-between px-5 transition-colors hover:bg-tint">{label}<ChevronRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden /></Link></li>
        ))}
      </ul>
    </div>
  );
}

function Offline({ urls }: { urls: string[] }) {
  const [state, setState] = useState<{ ok: boolean; pages: number; audio: number } | null>(null);
  const [busy, setBusy] = useState<{ what: "pages" | "audio"; share: number } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { void savedState().then((s) => setState({ ok: canSave(), ...s })); }, [busy]);
  const run = async (what: "pages" | "audio") => {
    setError(false);
    setBusy({ what, share: 0 });
    const step = (share: number) => setBusy({ what, share });
    try {
      await navigator.storage?.persist?.();
      await (what === "pages" ? savePages(urls, step) : saveAudio(AUDIO, step));
    } catch {
      setError(true);
    }
    setBusy(null);
  };
  const pagesDone = !!state && state.pages >= urls.length;
  const audioDone = !!state && state.audio >= AUDIO.length;
  return (
    <Block title="Use without internet" text="Save the lessons first, then the sound. Do it on Wi-Fi if mobile data is expensive.">
      {state && !state.ok ? (
        <p className="text-[15px]">Saving works in the published version of the site, in a normal browser window.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <button disabled={!!busy || !state} onClick={() => run("pages")} className={pagesDone ? btn.secondary : btn.primary}><Download size={18} strokeWidth={1.5} aria-hidden />{pagesDone ? "Update lessons" : "Save lessons"}</button>
          <button disabled={!!busy || !state || audioDone} onClick={() => run("audio")} className={btn.secondary}><Download size={18} strokeWidth={1.5} aria-hidden />{audioDone ? "All sound saved" : `Save sound, ${MB} MB`}</button>
        </div>
      )}
      {busy && <div role="status" className="mt-4"><p className="mb-2 text-sm text-muted">Saving {busy.what === "pages" ? "lessons" : "sound"}: {Math.round(busy.share * 100)}%</p><Bar value={busy.share} total={1} /></div>}
      {error && <p role="alert" className="mt-3 text-[15px] text-bad">Not everything was saved. Check your internet and try again. It continues where it stopped.</p>}
      {state && !busy && !error && pagesDone && <p className="mt-3 text-[15px] text-good">Lessons are saved on this device</p>}
    </Block>
  );
}

type InstallEvent = Event & { prompt: () => Promise<void> };
function Install() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setPrompt(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  return (
    <Block title="Put it on your home screen" text="It opens like an app. On an iPhone this also protects your progress, because Safari deletes the data of sites you don't visit for a week.">
      {prompt && <button onClick={() => { void prompt.prompt(); setPrompt(null); }} className={`${btn.primary} mb-4`}>Add to home screen</button>}
      <dl className="grid gap-3 text-[15px] leading-relaxed">
        <div><dt className="font-medium">Android, Chrome</dt><dd className="text-muted">Tap the three dots, then “Add to home screen”</dd></div>
        <div><dt className="font-medium">iPhone, Safari</dt><dd className="text-muted">Tap the Share button, then “Add to Home Screen”. Make a backup first and restore it in the new app, because it starts empty.</dd></div>
      </dl>
    </Block>
  );
}

function Backup() {
  const [last, setLast] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [found, setFound] = useState<Awaited<ReturnType<typeof readBackup>> | null>(null);
  const [note, setNote] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage exists only after loading
  useEffect(() => setLast(lastBackup()), []);
  const done = (n: string) => { markBackup(); setLast(lastBackup()); setNote(n); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(await makeBackup()); done("Copied. Paste it in a message to yourself."); } catch { setNote("Copying did not work here. Save it as a file instead."); }
  };
  const file = async () => {
    const url = URL.createObjectURL(new Blob([await makeBackup()], { type: "text/plain" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `a2-prep-backup-${new Date().toISOString().slice(0, 10)}.txt` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    done("Saved as a file");
  };
  const read = async (t: string) => {
    setText(t);
    setFound(null);
    setNote("");
    if (!t.trim()) return;
    try { setFound(await readBackup(t)); } catch { setNote("This is not a complete backup code. Copy the whole text and try again."); }
  };
  return (
    <Block title="Backup" text="Your progress is only on this device. A backup code brings it back after a lost phone, or moves it to a new one.">
      <div className="flex flex-wrap gap-3">
        <button onClick={copy} className={btn.primary}>Copy backup code</button>
        <button onClick={file} className={btn.secondary}>Save as file</button>
      </div>
      <p className="mt-2 text-sm text-muted">{last ? `Last backup: ${last}` : "No backup yet"}</p>
      <label className="mt-4 block border-t border-line pt-4 text-[15px]">Restore: paste your code here
        <textarea value={text} onChange={(e) => read(e.target.value)} rows={2} spellCheck={false} className="mt-1.5 w-full rounded-lg border border-line bg-paper p-2.5 font-mono text-sm outline-none focus:border-ink" />
      </label>
      <label className="mt-2 inline-block cursor-pointer text-sm text-muted underline underline-offset-4 hover:text-ink">or open a backup file
        <input type="file" accept=".txt,text/plain" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) await read(await f.text()); }} />
      </label>
      {note && <p role="status" className="mt-2 text-[15px]">{note}</p>}
      {found && (
        <div className="mt-3 rounded-xl bg-mark-soft p-4">
          <p>This backup has {found.words} {found.words === 1 ? "word" : "words"}. It replaces the progress on this device.</p>
          <button onClick={() => found.restore()} className={`${btn.primary} mt-3`}>Restore it</button>
        </div>
      )}
    </Block>
  );
}

function Group() {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  return (
    <Block title="Share my week" text="For test groups. It shows how much you practised and how much you remembered. No name is in it, and nothing is sent unless you send it.">
      {text ? (
        <>
          <pre className="whitespace-pre-wrap rounded-lg bg-tint p-3 font-sans text-[15px] leading-relaxed">{text}</pre>
          <button onClick={async () => setNote((await sendText("My week", text)) === "copied" ? "Copied. Paste it in your group." : "")} className={`${btn.primary} mt-3`}>Send</button>
          {note && <p role="status" className="mt-2 text-[15px]">{note}</p>}
        </>
      ) : <button onClick={() => setText(weekSummary())} className={btn.secondary}>Show my week</button>}
    </Block>
  );
}

function Reports() {
  const list = reports.use();
  const [note, setNote] = useState("");
  return (
    <Block title="Reported mistakes" text="Tap the flag on any word to report a mistake. Send the list so the words can be fixed.">
      {list.length === 0 ? <p className="text-[15px] text-muted">None yet</p> : (
        <>
          <ul className="max-h-60 divide-y divide-line overflow-y-auto text-[15px]">
            {list.map((r, i) => (
              <li key={i} className="flex items-start justify-between gap-3 py-2">
                <span><span lang="de" className="font-serif font-medium">{r.word}</span>: {r.what}{r.note && <span className="block text-muted">{r.note}</span>}</span>
                <button onClick={() => reports.set(list.filter((_, n) => n !== i))} className="shrink-0 text-sm text-muted underline underline-offset-4 hover:text-ink">Remove</button>
              </li>
            ))}
          </ul>
          {REPORT_EMAIL ? (
            <a href={`mailto:${REPORT_EMAIL}?subject=${encodeURIComponent("Mistakes in words")}&body=${encodeURIComponent(reportText(list))}`} className={`${btn.primary} mt-3`}>Send by email</a>
          ) : (
            <button onClick={async () => setNote((await sendText("Mistakes in words", reportText(list))) === "copied" ? "Copied. Paste it in a message." : "")} className={`${btn.primary} mt-3`}>Send {list.length}</button>
          )}
          {note && <p role="status" className="mt-2 text-[15px]">{note}</p>}
        </>
      )}
    </Block>
  );
}
