import type { Metadata } from "next";
import TaskList from "@/components/TaskList";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Sprechen (speaking)" };

export default function SprechenPage() {
  return (
    <Page>
      <PageHead title="Sprechen" meta="Speaking: about 15 minutes with a partner, 3 Teile, no time to prepare" />
      <p className="mb-6 max-w-[65ch] border-l-4 border-mark pl-4 leading-relaxed">You need 15 of 25 points here, and good results in the written part don&apos;t help. Keep talking, even with mistakes: silence gets 0 points.</p>
      <TaskList step="speak" />
    </Page>
  );
}
