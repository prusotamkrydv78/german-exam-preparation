import type { Metadata } from "next";
import { Admin } from "@/components/Account";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Reports" };

export default function P() {
  return (
    <Page>
      <PageHead title="Reports" back={{ href: "/account", label: "Account" }} />
      <Admin />
    </Page>
  );
}
