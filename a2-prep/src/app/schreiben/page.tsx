import type { Metadata } from "next";
import TaskList from "@/components/TaskList";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Schreiben (writing)" };

export default function SchreibenPage() {
  return (
    <Page>
      <PageHead title="Schreiben" meta="Writing, the last part of the written exam: 30 minutes for an SMS of 20 to 30 words and an e-mail of 30 to 40 words" />
      <p className="mb-6 max-w-[65ch] border-l-4 border-mark pl-4 leading-relaxed">Write about all three points. A missing point costs more than a grammar mistake, and a text with fewer than half the words gets 0 points.</p>
      <TaskList step="write" />
    </Page>
  );
}
