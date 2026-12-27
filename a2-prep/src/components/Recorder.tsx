"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { btn } from "./ui";

const MAX = 180; // seconds
/** Records the student. The sound stays in the memory of this page: it is never sent or saved. */
export default function Recorder() {
  const [state, setState] = useState<"off" | "asking" | "on">("off");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const alive = useRef(true);
  const last = useRef<string | null>(null);

  useEffect(() => {
    alive.current = true;
    return () => { // leaving the page: microphone off, recording gone
      alive.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
      if (last.current) URL.revokeObjectURL(last.current);
    };
  }, []);
  useEffect(() => {
    if (state !== "on") return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000), end = setTimeout(() => recorder.current?.stop(), MAX * 1000);
    return () => { clearInterval(t); clearTimeout(end); };
  }, [state]);

  const start = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { setError("This browser can't record. Try Chrome or Safari, or speak without recording."); return; }
    setState("asking");
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      const off = () => mic.getTracks().forEach((t) => t.stop());
      if (!alive.current) { off(); return; }
      const r = new MediaRecorder(mic), parts: Blob[] = [];
      r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      r.onstop = () => {
        off();
        if (!alive.current) return;
        if (last.current) URL.revokeObjectURL(last.current);
        last.current = URL.createObjectURL(new Blob(parts, { type: r.mimeType }));
        setUrl(last.current);
        setState("off");
      };
      recorder.current = r;
      r.start();
      setSeconds(0);
      setState("on");
    } catch (e) {
      setState("off");
      const name = e instanceof Error ? e.name : "";
      setError(name === "NotAllowedError" ? "The microphone is blocked. Allow it for this page in your browser, then try again." : name === "NotFoundError" ? "No microphone found." : "The recording did not start. Is another app using the microphone?");
    }
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {state === "on"
          ? <button onClick={() => recorder.current?.stop()} className={btn.secondary}><Square size={16} strokeWidth={1.5} aria-hidden />Stop recording</button>
          : <button onClick={start} disabled={state === "asking"} className={btn.secondary}><Mic size={18} strokeWidth={1.5} aria-hidden />{url ? "Record again" : "Record yourself"}</button>}
        {state === "on" && <span role="status" className="flex items-center gap-2 tabular-nums"><span className="h-2.5 w-2.5 rounded-full bg-bad" aria-hidden />Recording<span aria-hidden>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span></span>}
      </div>
      {url && state !== "on" && <audio controls src={url} aria-label="Your recording" className="mt-3 h-11 w-full" />}
      {error && <p role="alert" className="mt-2 text-sm text-warn">{error}</p>}
      <p className="mt-2 text-sm text-muted">Only you can hear it. It stays on this page and is gone when you leave.</p>
    </div>
  );
}
