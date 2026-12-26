import type { Metadata } from "next";
import { NewPost } from "@/components/Community";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Ask a question" };

export default function P() {
  return (
    <Page>
      <PageHead title="Ask a question" back={{ href: "/community", label: "Community" }} />
      <NewPost />
    </Page>
  );
}
