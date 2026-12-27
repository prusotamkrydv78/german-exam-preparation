import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHead, btn } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Page>
      <PageHead title="This page does not exist" meta="The address may have a typing mistake, or the page has moved. Your progress is safe." />
      <p lang="ne" className="mb-6 leading-relaxed">यो पृष्ठ भेटिएन। तपाईंको प्रगति सुरक्षित छ।</p>
      <Link href="/" className={btn.primary}>Go to the start page</Link>
    </Page>
  );
}
