import type { MetadataRoute } from "next";
import { ALL_STAGES } from "@/data/levels";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/learn", "/vocab", "/exam", "/lesen", "/hoeren", "/schreiben", "/sprechen", "/join", "/try/lesson", "/try/level", "/try/artikel", "/privacy", ...ALL_STAGES.map((s) => `/learn/${s.n}`)].map((p) => ({ url: SITE_URL + p }));
}
