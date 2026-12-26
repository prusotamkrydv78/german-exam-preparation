import type { Metadata } from "next";
import Link from "next/link";
import { LESEN_OVERVIEW, TEILE } from "@/data/lesen";
import SetLink from "@/components/SetLink";
import { Page, PageHead, SectionTitle, btn, panel } from "@/components/ui";

export const metadata: Metadata = { title: "Lesen (reading)" };

export default function LesenPage() {
  return (
    <Page>
      <PageHead title="Lesen" meta="Reading, the first part of the written exam: 30 minutes, 4 Teile, 5 questions each" />
      <p className="mb-6 max-w-[65ch] border-l-4 border-mark pl-4 leading-relaxed">{LESEN_OVERVIEW.bigIdea}</p>

      <ol className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {TEILE.map((t) => (
          <li key={t.slug} className={`${panel} flex flex-col overflow-hidden`}>
            <div className="flex flex-1 items-start justify-between gap-4 p-5">
              <div>
                <h2 className="text-lg font-medium"><span className="text-muted">Teil {t.number}</span> {t.name}</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{t.task.replace(/\.$/, "")}. About {t.minutes} minutes.</p>
              </div>
              <Link href={`/lesen/${t.slug}`} className={`${btn.small} shrink-0`}>Tips</Link>
            </div>
            <div className="divide-y divide-line border-t border-line">
              {t.sets.map((s) => <SetLink key={s.slug} id={`${t.slug}/${s.slug}`} title={s.title} topic={s.topic} total={s.questions.length} />)}
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-10">
        <SectionTitle title="Exam rules" />
        <ul className="grid gap-x-8 gap-y-3 leading-relaxed sm:grid-cols-2">
          {LESEN_OVERVIEW.rules.map((r) => <li key={r} className="border-t border-line pt-3 text-[15px]">{r}</li>)}
        </ul>
      </section>
    </Page>
  );
}
