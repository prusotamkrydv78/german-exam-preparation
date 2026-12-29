"use client";

// The browser's own voice: only a fallback for the recordings in audio.ts.
// Without a German voice it stays silent, because an English voice would teach the wrong sound.
export const germanVoice = () => ("speechSynthesis" in window ? window.speechSynthesis.getVoices().find((v) => /^de\b/i.test(v.lang.replace("_", "-"))) : undefined);
export function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const voice = germanVoice();
  if (!voice) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)|…/g, ""));
  u.lang = "de-DE";
  u.rate = 0.85;
  u.voice = voice;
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
