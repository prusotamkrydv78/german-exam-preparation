import type { Metadata } from "next";
import { STAGES, STEPS } from "@/data/course";
import { Grammar, Speak, Write } from "@/components/Learn";
import { Page, PageHead } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => STAGES.flatMap((_, i) => STEPS.map((step) => ({ stage: String(i + 1), step })));
const title = (n: number, step: string) => (step === "grammar" ? STAGES[n - 1].grammar.title : step === "write" ? "Writing" : `Speaking, Teil ${STAGES[n - 1].speak.teil}`);
export async function generateMetadata({ params }: PageProps<"/learn/[stage]/[step]">): Promise<Metadata> {
  const { stage, step } = await params;
  return { title: title(Number(stage), step) };
}

export default async function StepPage({ params }: PageProps<"/learn/[stage]/[step]">) {
  const { stage, step } = await params;
  const n = Number(stage);
  return (
    <Page>
      <PageHead back={{ href: `/learn/${n}`, label: `Stage ${n}: ${STAGES[n - 1].title}` }} title={title(n, step)} />
      {step === "grammar" ? <Grammar n={n} /> : step === "write" ? <Write n={n} /> : <Speak n={n} />}
    </Page>
  );
}
