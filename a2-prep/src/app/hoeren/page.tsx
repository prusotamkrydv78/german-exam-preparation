import type { Metadata } from "next";
import { hoerenId } from "@/data/hoeren";
import { ByLevel } from "@/components/Level";
import { getLevel, type LevelId } from "@/data/levels";
import SetLink from "@/components/SetLink";
import { Page, PageHead, panel } from "@/components/ui";

export const metadata: Metadata = { title: "Hören (listening)" };

export default function HoerenPage() {
  return (
    <Page>
      <PageHead title="Hören" meta={<ByLevel a1="Listening, the first part of the A1 exam: about 20 minutes, 3 Teile, 15 questions" a2="Listening, the second part of the written exam: 30 minutes, 4 Teile, 5 questions each" />} />
      <p className="mb-6 max-w-[65ch] border-l-4 border-mark pl-4 leading-relaxed"><ByLevel a1="You hear Teil 1 and Teil 3 twice, but Teil 2 only once." a2="You hear Teil 1 and Teil 4 twice, but Teil 2 and Teil 3 only once." /> Read the questions before the recording starts, so you know what to listen for.</p>
      <ByLevel a1={<Parts level="a1" />} a2={<Parts level="a2" />} />
      <p className="mt-6 max-w-[65ch] text-sm leading-relaxed text-muted">The voices are made by a computer. The real exam uses real speakers, so listen to German radio or videos too.</p>
    </Page>
  );
}

function Parts({ level }: { level: LevelId }) {
  return (
    <ol className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {getLevel(level).hoeren.map((t) => (
        <li key={t.slug} className={`${panel} flex flex-col overflow-hidden`}>
          <div className="flex-1 p-5">
            <h2 className="text-lg font-medium"><span className="text-muted">Teil {t.number}</span> {t.name}</h2>
            <p className="mt-1 text-[15px] leading-relaxed text-muted">{t.task}. Plays {t.plays === 1 ? "once" : "twice"}.</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed">{t.tips.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="divide-y divide-line border-t border-line">
            {t.sets.map((s) => <SetLink key={s.slug} id={hoerenId(t.slug, s.slug)} title={s.title} topic={s.topic} total={s.questions.length} />)}
          </div>
        </li>
      ))}
    </ol>
  );
}
