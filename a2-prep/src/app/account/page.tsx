import type { Metadata } from "next";
import { AccountPage } from "@/components/Account";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Account" };

export default function P() {
  return (
    <Page>
      <PageHead title="Account" back={{ href: "/profile", label: "Your profile" }} />
      <AccountPage />
    </Page>
  );
}
