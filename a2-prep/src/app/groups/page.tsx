import type { Metadata } from "next";
import { Suspense } from "react";
import { GroupsPage } from "@/components/Groups";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Groups" };

export default function P() {
  return (
    <Page>
      <PageHead title="Groups" meta="Learn together, at your own speed" />
      <Suspense><GroupsPage /></Suspense>
    </Page>
  );
}
