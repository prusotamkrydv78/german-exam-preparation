import type { Metadata } from "next";
import { TOPICS } from "@/data/vocab";
import { STEPS } from "@/data/course";
import { ALL_STAGES, LEVELS } from "@/data/levels";
import { FORMS } from "@/data/lesen.a1";
import { hoerenId } from "@/data/hoeren";
import { CLASS_TOPICS } from "@/data/classWords";
import Settings from "@/components/Settings";
import { Page, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  // every page that can be saved for use without internet
  const urls = [
    "/", "/learn", "/vocab", "/vocab/review", "/lesen", "/hoeren", "/schreiben", "/sprechen", "/sprechen/teil-3", "/exam", "/exam/1", "/exam/a1", "/settings", "/privacy", "/credits",
    ...ALL_STAGES.flatMap(({ n }) => [`/learn/${n}`, ...STEPS.map((s) => `/learn/${n}/${s}`)]),
    ...FORMS.map((f) => `/schreiben/${f.slug}`),
    ...TOPICS.map((t) => `/vocab/${t.id}`),
    ...LEVELS.flatMap((l) => l.lesen).flatMap((t) => [`/lesen/${t.slug}`, ...t.sets.map((s) => `/lesen/${t.slug}/${s.slug}`)]),
    ...LEVELS.flatMap((l) => l.hoeren).flatMap((t) => t.sets.map((s) => `/${hoerenId(t.slug, s.slug)}`)),
    ...(CLASS_TOPICS.length ? ["/class", "/class/meaning", ...CLASS_TOPICS.map((t) => `/class/${t.id}`)] : []),
  ];
  return (
    <Page>
      <PageHead title="Settings" meta="Meaning language, use without internet, and your backup" />
      <Settings urls={urls} />
    </Page>
  );
}
