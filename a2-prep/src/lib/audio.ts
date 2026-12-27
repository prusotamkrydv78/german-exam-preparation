"use client";

import { core, plain } from "@/data/core";
import { label, type Word } from "@/data/vocab";
import { speak } from "./speak";

// Every word and every core sentence has its own recording, so all phones sound the same.
// If a file can't load (offline and not saved yet), a German voice on the device helps out.
let player: HTMLAudioElement | null = null;
function play(src: string, fallback: string): Promise<void> {
  player ??= new Audio();
  const a = player;
  a.pause();
  a.src = src;
  return new Promise((done) => {
    a.onended = () => done();
    a.onerror = () => { speak(fallback); done(); };
    a.play().catch((e: Error) => {
      // AbortError: another word was started. NotAllowedError: the browser wants a tap first.
      if (e.name !== "AbortError" && e.name !== "NotAllowedError") speak(fallback);
      done();
    });
  });
}

export const sayWord = (w: Word) => play(`/audio/w/${w.id}.mp3`, label(w));
export const saySentence = (w: Word) => {
  const c = core(w.id);
  return c ? play(`/audio/s/${w.id}.mp3`, plain(c.de)) : sayWord(w);
};
/** One line of a dialogue. */
export const sayLine = (key: string, text: string) => play(`/audio/${key}.mp3`, text);
export const stopAudio = () => player?.pause();
