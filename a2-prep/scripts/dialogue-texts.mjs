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
const { HOEREN_DIALOGUES } = await import(src + "data/hoeren.ts");
const { SPRECHEN_DIALOGUES } = await import(src + "data/sprechen.ts");
const { LESSON_DIALOGUES } = await import(src + "data/lessons.ts");
process.stdout.write(JSON.stringify({ ...HOEREN_DIALOGUES, ...SPRECHEN_DIALOGUES, ...LESSON_DIALOGUES }));
