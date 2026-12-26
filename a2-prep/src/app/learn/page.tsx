import type { Metadata } from "next";
import { StageList } from "@/components/Learn";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Learn" };

export default function P() {
  return (
    <Page>
      <PageHead title="Learn" meta="20 stages from your first question to the exam. You can open any stage" />
      <StageList />
    </Page>
  );
}
