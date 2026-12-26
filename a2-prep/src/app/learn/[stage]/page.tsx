import type { Metadata } from "next";
import { STAGES } from "@/data/course";
import { StageSteps } from "@/components/Learn";
import { Page, PageHead } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => STAGES.map((_, i) => ({ stage: String(i + 1) }));
export async function generateMetadata({ params }: PageProps<"/learn/[stage]">): Promise<Metadata> {
  const n = Number((await params).stage);
  return { title: `Stage ${n}: ${STAGES[n - 1].title}` };
}

export default async function StagePage({ params }: PageProps<"/learn/[stage]">) {
  const n = Number((await params).stage);
  const s = STAGES[n - 1];
  return (
    <Page>
      <PageHead back={{ href: "/learn", label: "All stages" }} title={`Stage ${n}: ${s.title}`} meta={s.can} />
      <StageSteps n={n} />
    </Page>
  );
}
