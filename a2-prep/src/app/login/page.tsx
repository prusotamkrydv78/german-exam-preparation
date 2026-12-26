import type { Metadata } from "next";
import { Suspense } from "react";
import { Auth } from "@/components/Account";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Log in" };

export default function P() {
  return (
    <Page>
      <PageHead title="Log in" />
      <Suspense><Auth mode="login" /></Suspense>
    </Page>
  );
}
