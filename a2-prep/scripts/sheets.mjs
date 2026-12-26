// The checking sheets for people.
//   npm run sheet                      writes content-src/sheets/german-teacher.csv and nepali-reviewer.csv
//   npm run import-checks -- file.csv "Name"   reads a filled sheet back: "yes" becomes a check, corrections are listed
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "..");
const load = (f) => import(pathToFileURL(join(root, f)).href);
const { TOPICS } = await load("src/data/vocab.generated.ts");
const { CORE } = await load("src/data/core.generated.ts");
const words = TOPICS.flatMap((t) => t.words.map((w) => ({ ...w, topic: t.title }))).filter((w) => CORE[w.id]);
const hash = (w) => createHash("sha1").update([w.art, w.word, w.extra, w.en, CORE[w.id][0], CORE[w.id][1]].join("|")).digest("hex").slice(0, 8);
const cell = (s) => { const t = String(s ?? ""); return `"${(/^[=+@-]/.test(t) ? " " + t : t).replace(/"/g, '""')}"`; };
const csv = (rows) => "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";

function parse(text) {
  const rows = [[]];
  let cur = "", quoted = false;
  const sep = text.split("\n")[0].includes(";") && !text.split("\n")[0].includes(",") ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') quoted = false; else cur += c; }
    else if (c === '"') quoted = true;
    else if (c === sep) { rows.at(-1).push(cur); cur = ""; }
    else if (c === "\n") { rows.at(-1).push(cur.replace(/\r$/, "")); cur = ""; rows.push([]); }
    else cur += c;
  }
  rows.at(-1).push(cur);
  return rows.filter((r) => r.length > 1);
}

const [mode, file, name = ""] = process.argv.slice(2);
const checksFile = join(root, "content-src/checks.csv");
if (mode === "export") {
  const dir = join(root, "content-src/sheets");
  mkdirSync(dir, { recursive: true });
  const base = (w) => [w.id, hash(w), w.topic, `${w.art === "pl" ? "die (pl)" : w.art} ${w.word}`.trim()];
  writeFileSync(join(dir, "german-teacher.csv"), csv([
    ["id", "hash", "topic", "German", "plural or Perfekt", "English", "sentence", "ok? (yes / no)", "correction"],
    ...words.map((w) => [...base(w), w.extra, w.en, CORE[w.id][1].replace(/\*/g, ""), "", ""]),
  ]));
  writeFileSync(join(dir, "nepali-reviewer.csv"), csv([
    ["id", "hash", "topic", "German", "English", "sentence", "Nepali", "ok? (yes / no)", "correction"],
    ...words.map((w) => [...base(w), w.en, CORE[w.id][1].replace(/\*/g, ""), CORE[w.id][0], "", ""]),
  ]));
  console.log(`2 sheets with ${words.length} words in content-src/sheets/`);
} else if (mode === "import" && file) {
  const [head, ...rows] = parse(readFileSync(file, "utf8").replace(/^\ufeff/, ""));
  const nepali = head.includes("Nepali");
  const ok = head.findIndex((h) => h.startsWith("ok?")), fix = head.indexOf("correction");
  if (ok < 0 || fix < 0) { console.error("This is not one of the checking sheets"); process.exit(1); }
  const byId = new Map(words.map((w) => [w.id, w]));
  const old = new Map((existsSync(checksFile) ? readFileSync(checksFile, "utf8") : "").split(/\r?\n/).slice(1).filter(Boolean).map((l) => [l.split(",")[0], l.split(",")]));
  let added = 0, stale = 0;
  const fixes = [];
  for (const r of rows) {
    const w = byId.get(r[0]);
    if (!w) continue;
    if (r[fix]?.trim()) fixes.push(`${w.id}: ${r[fix].trim()}`);
    if (!/^y(es)?$/i.test(r[ok]?.trim() ?? "") || r[fix]?.trim()) continue;
    if (r[1] !== hash(w)) { stale++; continue; } // the text changed after the sheet was made
    const before = old.get(w.id);
    const e = before && before[1] === hash(w) ? before : [w.id, hash(w), "", "", "", ""];
    e[nepali ? 3 : 2] = "yes";
    e[4] = [...new Set([...e[4].split(" + "), name.replace(/,/g, " ")].filter(Boolean))].join(" + ");
    e[5] = new Date().toISOString().slice(0, 10);
    old.set(w.id, e);
    added++;
  }
  writeFileSync(checksFile, "id,hash,german_ok,nepali_ok,checked_by,date\n" + [...old.values()].map((e) => e.join(",") + "\n").join(""));
  console.log(`${added} ${nepali ? "Nepali" : "German"} checks saved, ${stale} skipped because the text changed since`);
  if (fixes.length) console.log(`\nCorrections to make by hand in content-src/ or vocab-src/, then check again:\n${fixes.join("\n")}`);
  console.log("\nNow run: npm run content");
} else console.error("Use: npm run sheet   or   npm run import-checks -- file.csv \"Name\"");
