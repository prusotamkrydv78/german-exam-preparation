// Compares articles, plurals and Perfekt forms in the word list with Wikidata (open data).
// Writes content-src/auto-check.csv: words that differ or are missing there, for a person to judge.
// Run: npm run check-forms   (needs internet, about a minute)
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "..");
const V = await import(pathToFileURL(join(root, "src/data/vocab.generated.ts")).href);
const { plural } = await import(pathToFileURL(join(root, "src/lib/forms.ts")).href);
const all = V.TOPICS.flatMap((t) => t.words);
const nouns = all.filter((w) => ["der", "die", "das"].includes(w.art) && !w.word.includes(" "));
const verbs = all.filter((w) => /^(hat|ist) /.test(w.extra) && !w.word.replace(/^sich /, "").includes(" "));

async function sparql(query) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch("https://query.wikidata.org/sparql", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/sparql-results+json", "user-agent": "vocab-form-check/1.0" },
      body: new URLSearchParams({ query }),
    });
    if (r.ok) return (await r.json()).results.bindings;
    await new Promise((ok) => setTimeout(ok, 5000 * (i + 1)));
  }
  throw new Error("Wikidata did not answer");
}
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));
const add = (m, k, v) => m.set(k, (m.get(k) ?? new Set()).add(v));

const GENDER = { Q499327: "der", Q1775415: "die", Q1775461: "das" };
const genders = new Map(), plurals = new Map(), parts = new Map();
for (const c of chunk(nouns, 150)) {
  const values = c.map((w) => `"${w.word}"@de`).join(" ");
  const rows = await sparql(`SELECT ?l ?g ?f WHERE { VALUES ?l { ${values} } ?x wikibase:lemma ?l; dct:language wd:Q188; wikibase:lexicalCategory wd:Q1084. OPTIONAL { ?x wdt:P5185 ?g } OPTIONAL { ?x ontolex:lexicalForm ?o. ?o wikibase:grammaticalFeature wd:Q146786, wd:Q131105; ontolex:representation ?f } }`);
  for (const r of rows) {
    add(genders, r.l.value, r.g ? GENDER[r.g.value.split("/").pop()] : undefined);
    if (r.f) add(plurals, r.l.value, r.f.value);
  }
}
for (const c of chunk(verbs, 150)) {
  const values = c.map((w) => `"${w.word.replace(/^sich /, "")}"@de`).join(" ");
  const rows = await sparql(`SELECT ?l ?f WHERE { VALUES ?l { ${values} } ?x wikibase:lemma ?l; dct:language wd:Q188; ontolex:lexicalForm ?o. ?o wikibase:grammaticalFeature wd:Q12717679; ontolex:representation ?f }`);
  for (const r of rows) add(parts, r.l.value, r.f.value);
}

const out = [];
const tally = { agree: 0, differ: 0, missing: 0 };
const judge = (w, what, ours, theirs) => {
  const list = [...(theirs ?? [])].filter(Boolean);
  if (!list.length) { tally.missing++; out.push([w.id, w.word, what, ours, "", "not in Wikidata"]); }
  else if (list.includes(ours)) tally.agree++;
  else { tally.differ++; out.push([w.id, w.word, what, ours, list.join(" / "), "differs"]); }
};
for (const w of nouns) {
  judge(w, "article", w.art, genders.get(w.word));
  const pl = plural(w);
  if (pl) judge(w, "plural", pl.replace(/^die /, ""), plurals.get(w.word));
}
for (const w of verbs) judge(w, "Perfekt", w.extra.replace(/^(hat|ist) (sich )?/, "").split(/[,/(]/)[0].trim(), parts.get(w.word.replace(/^sich /, "")));
out.sort((a, b) => a[5].localeCompare(b[5]));
writeFileSync(join(root, "content-src/auto-check.csv"), "\ufeffid,word,what,our_form,wikidata,result\n" + out.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n") + "\n");
console.log(tally);
for (const r of out.filter((r) => r[5] === "differs")) console.log(r.slice(0, 5).join(" | "));
