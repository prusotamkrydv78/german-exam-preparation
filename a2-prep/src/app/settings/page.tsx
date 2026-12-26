import type { Metadata } from "next";
import { TOPICS } from "@/data/vocab";
import { TEILE } from "@/data/lesen";
import { CLASS_TOPICS } from "@/data/classWords";
import Settings from "@/components/Settings";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  // every page that can be saved for use without internet
  const urls = [
    "/", "/vocab", "/vocab/review", "/lesen", "/settings", "/privacy", "/credits",
    ...TOPICS.map((t) => `/vocab/${t.id}`),
    ...TEILE.flatMap((t) => [`/lesen/${t.slug}`, ...t.sets.map((s) => `/lesen/${t.slug}/${s.slug}`)]),
    ...(CLASS_TOPICS.length ? ["/class", "/class/meaning", ...CLASS_TOPICS.map((t) => `/class/${t.id}`)] : []),
  ];
  return (
    <Page>
      <PageHead title="Settings" meta="Meaning language, use without internet, and your backup" />
      <Settings urls={urls} />
    </Page>
  );
}
