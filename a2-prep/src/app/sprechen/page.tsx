import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { ByLevel } from "@/components/Level";
import TaskList from "@/components/TaskList";
import { Page, PageHead, panel } from "@/components/ui";

export const metadata: Metadata = { title: "Sprechen (speaking)" };

export default function SprechenPage() {
  return (
    <Page>
      <PageHead title="Sprechen" meta={<ByLevel a1="Speaking: about 15 minutes in a small group, 3 Teile, no time to prepare" a2="Speaking: about 15 minutes with a partner, 3 Teile, no time to prepare" />} />
      <p className="mb-6 max-w-[65ch] border-l-4 border-mark pl-4 leading-relaxed"><ByLevel a1="Short sentences are enough. Practise spelling your name and saying your phone number, because you are asked for them." a2="You need 15 of 25 points here, and good results in the written part don't help. Keep talking, even with mistakes: silence gets 0 points." /></p>
      <ByLevel a1={null} a2={<Link href="/sprechen/teil-3" className={`${panel} mb-4 flex min-h-16 items-center gap-4 px-5 py-3 transition-colors hover:bg-tint`}>
        <CalendarDays size={20} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
        <span className="flex-1"><span className="block font-medium">Find a time together</span><span className="block text-sm text-muted">Teil 3 with a partner who answers. Works alone</span></span>
        <ChevronRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden />
      </Link>} />
      <TaskList step="speak" />
    </Page>
  );
}
