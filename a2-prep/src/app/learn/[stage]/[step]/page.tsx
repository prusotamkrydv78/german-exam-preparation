import type { Metadata } from "next";
import { STEPS } from "@/data/course";
import { ALL_STAGES, getStage, stageName } from "@/data/levels";
import { Grammar, Speak, Write } from "@/components/Learn";
import { Page, PageHead } from "@/components/ui";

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
    <Page>
      <PageHead back={{ href: `/learn/${n}`, label: `${stageName(n)}: ${getStage(n)!.title}` }} title={title(n, step)} />
      {step === "grammar" ? <Grammar n={n} /> : step === "write" ? <Write n={n} /> : <Speak n={n} />}
    </Page>
  );
}
