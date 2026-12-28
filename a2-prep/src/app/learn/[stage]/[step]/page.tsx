import type { Metadata } from "next";
import { STEPS } from "@/data/course";
import { ALL_STAGES, getStage, stageName } from "@/data/levels";
import { Grammar, Speak, Write } from "@/components/StageTasks";
import { Gate } from "@/components/Guest";
import { SkyHead } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => ALL_STAGES.flatMap(({ n }) => STEPS.map((step) => ({ stage: String(n), step })));
const title = (n: number, step: string) => (step === "grammar" ? getStage(n)!.grammar.title : step === "write" ? "Writing" : `Speaking, Teil ${getStage(n)!.speak.teil}`);
export async function generateMetadata({ params }: PageProps<"/learn/[stage]/[step]">): Promise<Metadata> {
  const { stage, step } = await params;
  return { title: title(Number(stage), step) };
}

export default async function StepPage({ params }: PageProps<"/learn/[stage]/[step]">) {
  const { stage, step } = await params;
  const n = Number(stage);
  return (
    <>
      <SkyHead back={{ href: `/learn/${n}`, label: `${stageName(n)}: ${getStage(n)!.title}` }} title={title(n, step)} />
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-8 sm:pt-8"><Gate>{step === "grammar" ? <Grammar n={n} /> : step === "write" ? <Write n={n} /> : <Speak n={n} />}</Gate></div>
    </>
  );
}
