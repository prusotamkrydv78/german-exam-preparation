import type { Metadata } from "next";
import { Suspense } from "react";
import { Auth } from "@/components/Account";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Create your account" };

export default function P() {
  return (
    <Page>
      <PageHead title="Create your account" meta="Free. Your progress is saved and follows you to any device" />
      <Suspense><Auth mode="join" /></Suspense>
    </Page>
  );
}
