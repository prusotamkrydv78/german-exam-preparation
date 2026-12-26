import type { Metadata } from "next";
import { Suspense } from "react";
import { Auth } from "@/components/Account";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "New password" };

export default function P() {
  return (
    <Page>
      <PageHead title="New password" meta="Use the recovery code you saved when you joined" back={{ href: "/login", label: "Log in" }} />
      <Suspense><Auth mode="recover" /></Suspense>
    </Page>
  );
}
