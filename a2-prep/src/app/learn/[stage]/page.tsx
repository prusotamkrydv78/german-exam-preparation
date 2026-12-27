import type { Metadata } from "next";
import { ALL_STAGES, getStage, inLevel, levelOf } from "@/data/levels";
import { StageSteps } from "@/components/Learn";
import { Page, PageHead } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => ALL_STAGES.map(({ n }) => ({ stage: String(n) }));
export async function generateMetadata({ params }: PageProps<"/learn/[stage]">): Promise<Metadata> {
  const n = Number((await params).stage);
  return { title: `${levelOf(n).name}, stage ${inLevel(n)}: ${getStage(n)!.title}` };
}

export default async function StagePage({ params }: PageProps<"/learn/[stage]">) {
  const n = Number((await params).stage);
  const s = getStage(n)!;
  return (
    <Page>
      <PageHead back={{ href: "/learn", label: "All stages" }} title={`Stage ${inLevel(n)}: ${s.title}`} meta={`${levelOf(n).name}. ${s.can}`} />
      <StageSteps n={n} />
    </Page>
  );
}
