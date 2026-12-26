import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PostPage } from "@/components/Community";
import { Page } from "@/components/ui";

export const metadata: Metadata = { title: "Community" };

export default function P() {
  return (
    <Page>
      <Link href="/community" className="-ml-1 mb-2 inline-flex h-8 items-center gap-1 text-sm text-muted transition-colors hover:text-ink"><ChevronLeft size={16} strokeWidth={1.5} aria-hidden />Community</Link>
      <Suspense><PostPage /></Suspense>
    </Page>
  );
}
