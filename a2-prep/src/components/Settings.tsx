"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Download } from "lucide-react";
import { ALL_WORDS } from "@/data/allWords";
import { HOEREN_DIALOGUES } from "@/data/hoeren";
import { SPRECHEN_DIALOGUES } from "@/data/sprechen";
import { LESSON_DIALOGUES } from "@/data/lessons";
import { isCore } from "@/data/core";
import { TOPICS } from "@/data/vocab";
import { errorText } from "@/lib/api";
import { lastBackup, makeBackup, markBackup, readBackup } from "@/lib/backup";
import { canSave, saveAudio, savedState, savePages } from "@/lib/offline";
import { clearDevice, useMe } from "@/lib/me";
import { useExamDate } from "@/lib/examDate";
import { reminderFile } from "@/lib/reminder";
import { sendText } from "@/lib/reports";
import { lang, type Lang } from "@/lib/settings";
import { weekSummary } from "@/lib/study";
import { syncNow } from "@/lib/sync";
import { Meaning } from "./Meaning";
import { Bar, btn, panel } from "./ui";

const LANGS: { id: Lang; label: string }[] = [
  { id: "both", label: "नेपाली + English" },
  { id: "ne", label: "नेपाली" },
  { id: "en", label: "English" },
];
const AUDIO = [...ALL_WORDS.flatMap((w) => [`w/${w.id}`, ...(isCore(w.id) ? [`s/${w.id}`] : [])]), ...Object.keys(HOEREN_DIALOGUES), ...Object.keys(SPRECHEN_DIALOGUES), ...Object.keys(LESSON_DIALOGUES)];
const MB = Math.round(AUDIO.reduce((n, id) => n + (id[0] === "h" ? 165 : id.startsWith("sp/") ? 95 : id[0] === "s" ? 9.5 : 4.3), 0) / 1024);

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
      <Block title="Meanings" text="Core words and grammar are also in Nepali. All other words show English.">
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
      <Reminder />
      <Install />
      <Backup />
      <Group />
      <Clear />
      <ul className={`${panel} divide-y divide-line overflow-hidden`}>
        {[["/account", "Account"], ["/rules", "Rules of the community"], ["/privacy", "Privacy · गोपनीयता"], ["/credits", "How the word list was made, and credits"]].map(([href, label]) => (
          <li key={href}><Link href={href} className="flex min-h-13 items-center justify-between px-5 transition-colors hover:bg-tint">{label}<ChevronRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden /></Link></li>
        ))}
      </ul>
    </div>
  );
}

function Reminder() {
  const [time, setTime] = useState("19:00");
  const [done, setDone] = useState(false);
  const exam = useExamDate();
  const save = () => {
    const url = URL.createObjectURL(new Blob([reminderFile(time, new Date(), exam, location.origin)], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "deutsch-lernen.ics" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setDone(true);
  };
  return (
    <Block title="Daily reminder" text="Puts “Deutsch lernen” into the calendar of your phone, every day until your exam. The calendar reminds you, so it also works without internet.">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-[15px]">Time<input type="time" required value={time} onChange={(e) => { if (e.target.value) setTime(e.target.value); setDone(false); }} className="mt-1.5 block h-12 rounded-lg border border-line bg-paper px-3 text-base tabular-nums" /></label>
        <button onClick={save} className={btn.secondary}>Add to my calendar</button>
      </div>
      {done && <p role="status" className="mt-3 text-[15px] text-muted">Open the file “deutsch-lernen.ics” and tap Add or Save. To stop the reminder, delete the entry in your calendar.</p>}
    </Block>
  );
}

function Clear() {
  const [error, setError] = useState("");
  const clear = async () => {
    if (!window.confirm("Clear everything on this device? Without an account this cannot be undone.")) return;
    setError("");
    try { await clearDevice(); } catch (e) { setError(errorText(e)); }
  };
  return (
    <Block title="Clear this device" text="Removes every word, score, setting and saved file from this device and logs you out. To delete your account too, go to Account.">
      <button onClick={clear} className={`${btn.secondary} text-bad`}>Clear this device</button>
      {error && <p role="alert" className="mt-3 text-[15px] text-bad">Nothing was removed, because you can&apos;t be logged out right now. {error}</p>}
    </Block>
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
  const me = useMe();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage exists only after loading
  useEffect(() => setLast(lastBackup()), []);
  const restore = async () => {
    // the account must have the newest answers first, or they would be lost here
    if (me) try { await syncNow(); } catch (e) { setNote(`Your latest answers could not be saved in your account, so nothing was changed. ${errorText(e)}`); return; }
    found?.restore();
  };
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
    <Block title="Backup" text="With an account your progress is saved for you. Without one it is only on this device, and a backup code brings it back after a lost phone.">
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
          <p>This backup has {found.words} {found.words === 1 ? "word" : "words"}. {me ? "It is joined with your account. If a word is in both, the newer answer stays." : "It replaces the progress on this device."}</p>
          <button onClick={restore} className={`${btn.primary} mt-3`}>Restore it</button>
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
