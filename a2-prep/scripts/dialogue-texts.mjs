// Lists the spoken lines of every dialogue as JSON: { "h/<file>": [["w", "Hallo"], …] }
import { join } from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const src = pathToFileURL(join(import.meta.dirname, "../src/")).href;
registerHooks({ resolve(s, c, n) {
  if (s.startsWith("@/")) s = src + s.slice(2);
  if (/^(\.|file:)/.test(s) && !/\.(m?ts|m?js|json)$/.test(s)) s += ".ts";
  return n(s, c);
} });
const { HOEREN, trackKey } = await import(src + "data/hoeren.ts");
const out = {};
for (const t of HOEREN) for (const s of t.sets) for (const x of s.tracks) out[trackKey(t.slug, s.slug, x.id)] = x.lines;
process.stdout.write(JSON.stringify(out));
