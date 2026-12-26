"use client";

import { VolumeX } from "lucide-react";
import { useGermanVoice } from "@/lib/speak";

export default function VoiceNote({ className = "" }: { className?: string }) {
  if (useGermanVoice() !== "no") return null;
  return (
    <p className={`flex gap-2.5 rounded-xl bg-warn-soft px-4 py-3 text-[15px] leading-relaxed ${className}`}>
      <VolumeX size={18} strokeWidth={1.5} className="mt-1 shrink-0 text-warn" aria-hidden />
      <span>No German voice found on this device, so words are silent. Add German in your text-to-speech settings, then reload this page.</span>
    </p>
  );
}
