// Lists every text that needs a recording, as JSON: { "w/<id>": "der Name", "s/<id>": "…" }
// With --core only the core words (what the public edition ships).
process.env.NEXT_PUBLIC_EDITION = "full"; // the class words too
import { join } from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const src = pathToFileURL(join(import.meta.dirname, "../src/")).href;
registerHooks({
  resolve(s, ctx, next) {
    if (s.startsWith("@/")) s = src + s.slice(2);
    if (/^(\.|file:)/.test(s) && !/\.(m?ts|m?js|json)$/.test(s)) s += ".ts";
    return next(s, ctx);
  },
});
const { ALL_WORDS } = await import(src + "data/allWords.ts");
const { label } = await import(src + "data/vocab.ts");
const { CORE } = await import(src + "data/core.generated.ts");

const say = (s) => s.replace(/\(.*?\)/g, "").replace(/\s*\.\.\.\s*|…/g, ", ").replace(/ \/ /g, ", ").replace(/\*/g, "")
  .replace(/(\d+)\.(\d\d) Uhr/g, "$1 Uhr $2").replace(/\s+/g, " ").trim();
const out = {};
for (const w of ALL_WORDS) if (!process.argv.includes("--core") || CORE[w.id]) out["w/" + w.id] = say(label(w));
for (const [id, c] of Object.entries(CORE)) out["s/" + id] = say(c[1]);
process.stdout.write(JSON.stringify(out));
