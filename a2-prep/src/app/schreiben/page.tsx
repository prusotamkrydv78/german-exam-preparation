import type { Metadata } from "next";
import { FORMS, formId } from "@/data/lesen.a1";
import { ByLevel } from "@/components/Level";
import SetLink from "@/components/SetLink";
import TaskList from "@/components/TaskList";
import { Page, PageHead, panel } from "@/components/ui";

export const metadata: Metadata = { title: "Schreiben (writing)" };

export default function SchreibenPage() {
  return (
    <Page>
      <PageHead title="Schreiben" meta={<ByLevel a1="Writing, the third part of the A1 exam: 20 minutes to complete a form and write a message of about 30 words" a2="Writing, the last part of the written exam: 30 minutes for an SMS of 20 to 30 words and an e-mail of 30 to 40 words" />} />
      <p className="mb-6 max-w-[65ch] border-l-4 border-mark pl-4 leading-relaxed"><ByLevel a1="In the message, write one or two short sentences about each of the three points. Start with a greeting and end with your name." a2="Write about all three points. A missing point costs more than a grammar mistake, and a text with fewer than half the words gets 0 points." /></p>
      <ByLevel a2={null} a1={
        <section className={`${panel} mb-4 overflow-hidden`}>
          <h2 className="p-5 pb-3 text-lg font-medium">Teil 1: complete a form</h2>
          <div className="divide-y divide-line border-t border-line">{FORMS.map((f) => <SetLink key={f.slug} id={formId(f.slug)} title={f.title} topic={f.form} total={f.fields.filter((x) => x.ok).length} />)}</div>
        </section>
      } />
      <TaskList step="write" />
    </Page>
  );
}
