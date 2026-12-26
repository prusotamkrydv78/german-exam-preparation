import type { Metadata } from "next";
import Review from "@/components/Review";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  return (
    <Page>
      <PageHead title="Review" meta="Words from every topic and Kapitel you have started" />
      <Review />
    </Page>
  );
}
