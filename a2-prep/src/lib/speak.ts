"use client";

import { useSyncExternalStore } from "react";

// Uses the browser's built-in German voice. Without one the browser would read German
// with an English voice, which teaches the wrong sound, so then we stay silent.
type Voice = "yes" | "no" | "unknown"; // unknown: the browser hasn't listed its voices (yet)
const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window;
const german = (v: SpeechSynthesisVoice) => /^de\b/i.test(v.lang.replace("_", "-"));

function voiceState(): Voice {
  if (!hasSpeech()) return "no";
  const voices = window.speechSynthesis.getVoices();
  return voices.length === 0 ? "unknown" : voices.some(german) ? "yes" : "no";
}

export function useGermanVoice(): Voice {
  return useSyncExternalStore(
    (cb) => {
      if (!hasSpeech()) return () => {};
      window.speechSynthesis.addEventListener?.("voiceschanged", cb);
      return () => window.speechSynthesis.removeEventListener?.("voiceschanged", cb);
    },
    voiceState,
    () => "unknown",
  );
}

export function speak(text: string) {
  if (voiceState() === "no") return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)|…/g, ""));
  u.lang = "de-DE";
  u.rate = 0.85;
  const voice = synth.getVoices().find(german);
  if (voice) u.voice = voice;
  synth.speak(u);
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
