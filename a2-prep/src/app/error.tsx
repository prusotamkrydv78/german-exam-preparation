"use client";

import { Page, PageHead, btn } from "@/components/ui";

export default function Problem({ reset }: { error: Error; reset: () => void }) {
  return (
    <Page>
      <PageHead title="This page did not open" meta="Your progress is saved. Try again, or reload the page if it happens a second time." />
      <p lang="ne" className="mb-6 leading-relaxed">यो पृष्ठ खुलेन। तपाईंको प्रगति सेभ छ। फेरि प्रयास गर्नुहोस्।</p>
      <button onClick={reset} className={btn.primary}>Try again</button>
    </Page>
  );
}
