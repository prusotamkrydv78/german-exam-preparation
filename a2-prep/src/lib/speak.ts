// Uses the browser's built-in German voice (if the device has one).
export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)|…/g, ""));
  u.lang = "de-DE";
  u.rate = 0.85;
  const voice = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith("de"));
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
