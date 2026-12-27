import type { Metadata } from "next";
import { TOPICS } from "@/data/vocab";
import { STAGES, STEPS } from "@/data/course";
import { TEILE } from "@/data/lesen";
import { HOEREN, hoerenId } from "@/data/hoeren";
import { CLASS_TOPICS } from "@/data/classWords";
import Settings from "@/components/Settings";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  // every page that can be saved for use without internet
  const urls = [
    "/", "/learn", "/vocab", "/vocab/review", "/lesen", "/hoeren", "/schreiben", "/sprechen", "/sprechen/teil-3", "/exam", "/exam/1", "/settings", "/privacy", "/credits",
    ...STAGES.flatMap((_, i) => [`/learn/${i + 1}`, ...STEPS.map((s) => `/learn/${i + 1}/${s}`)]),
    ...TOPICS.map((t) => `/vocab/${t.id}`),
    ...TEILE.flatMap((t) => [`/lesen/${t.slug}`, ...t.sets.map((s) => `/lesen/${t.slug}/${s.slug}`)]),
    ...HOEREN.flatMap((t) => t.sets.map((s) => `/${hoerenId(t.slug, s.slug)}`)),
    ...(CLASS_TOPICS.length ? ["/class", "/class/meaning", ...CLASS_TOPICS.map((t) => `/class/${t.id}`)] : []),
  ];
  return (
    <Page>
      <PageHead title="Settings" meta="Meaning language, use without internet, and your backup" />
      <Settings urls={urls} />
    </Page>
  );
}
