import type { Metadata } from "next";
import { CommunityPage } from "@/components/Community";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Community" };

export default function P() {
  return (
    <Page>
      <PageHead title="Community" meta="Correct texts and answer questions" />
      <CommunityPage />
    </Page>
  );
}
