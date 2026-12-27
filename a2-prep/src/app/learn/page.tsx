import type { Metadata } from "next";
import { StageList } from "@/components/Learn";
import { ByLevel } from "@/components/Level";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Learn" };

export default function P() {
  return (
    <Page>
      <PageHead title="Learn" meta={<ByLevel a1="12 stages from your first hello to the A1 exam. You can open any stage" a2="20 stages from your first question to the A2 exam. You can open any stage" />} />
      <StageList />
    </Page>
  );
}
