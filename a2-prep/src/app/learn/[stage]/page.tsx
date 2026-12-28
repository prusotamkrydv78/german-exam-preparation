import type { Metadata } from "next";
import { ALL_STAGES, getStage, inLevel, levelOf } from "@/data/levels";
import { StageSteps } from "@/components/Learn";

export const dynamicParams = false;
export const generateStaticParams = () => ALL_STAGES.map(({ n }) => ({ stage: String(n) }));
export async function generateMetadata({ params }: PageProps<"/learn/[stage]">): Promise<Metadata> {
  const n = Number((await params).stage);
  return { title: `${levelOf(n).name}, stage ${inLevel(n)}: ${getStage(n)!.title}` };
}

export default async function StagePage({ params }: PageProps<"/learn/[stage]">) {
  return <StageSteps n={Number((await params).stage)} />;
}
