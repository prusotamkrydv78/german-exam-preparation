import { Check, CircleAlert } from "lucide-react";
import type { Stage } from "@/data/course";
import { checkWriting } from "@/lib/writing";

export default function WritingCheck({ text, task }: { text: string; task: Stage["write"] }) {
  return (
    <ul className="space-y-1.5 text-[15px] leading-relaxed">
      {checkWriting(text, task).map((h) => (
        <li key={h.id} className={`flex gap-2 ${h.ok ? "text-good" : "text-warn"}`}>
          {h.ok ? <Check size={18} className="mt-0.5 shrink-0" aria-label="Done" /> : <CircleAlert size={18} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-label="Missing" />}{h.text}
        </li>
      ))}
    </ul>
  );
}
