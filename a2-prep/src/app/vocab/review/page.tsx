import type { Metadata } from "next";
import Review from "@/components/vocab/Review";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Review due words" };

export default function ReviewPage() {
  return (
    <Container size="sm">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Review" }]}
        eyebrow="Daily"
        title="Review"
        description="Words from every topic that are due today. Do this first, every day."
      />
      <Review />
    </Container>
  );
}
