"use client";

import { ALL_WORDS } from "@/data/allWords";
import { short, type Word } from "@/data/vocab";
import { createStore } from "./store";

// The dictionary: the words of our own course first, then 100 000 words from Wiktionary (public/dict, made by scripts/build-dict.py).
export type Verb = { pr: string[]; pt: string[]; k2: string[]; k1: string[]; im: string[]; pp: string; p1: string; ax: string };
export type Entry = {
  p: string; // noun, verb …
  s: [meaning: string, labels: string[], example?: [de: string, en: string]][];
  i?: string; // how it is spoken
  n?: string; // "with dative"
  a?: string[]; // der, die, das, pl
  d?: string[][]; // singular and plural: Nominativ, Akkusativ, Dativ, Genitiv
  pl?: string;
  v?: Verb;
  c?: [comparative: string, superlative: string];
  t?: string; // teuer: teur-
};
export type Row = { word: string; art: string; en: string; form?: string; course?: Word };
type Part = (string | number | string[])[][];

const ROOT = "/dict/v1/";
const files = new Map<string, Promise<unknown>>();
function load<T>(path: string): Promise<T> {
  let f = files.get(path);
  if (!f) {
    f = fetch(ROOT + path).then((r) => { if (r.status === 404) return []; if (!r.ok) throw new Error(path); return r.json(); });
    f.catch(() => files.delete(path)); // no internet: the next search tries again
    files.set(path, f);
  }
  return f as Promise<T>;
}
export const norm = (s: string) => s.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
async function part<T>(kind: "s" | "e" | "x", key: string): Promise<T> {
  const { deep } = await load<{ deep: Record<string, string[]> }>("parts.json");
  let n = key[0];
  while (deep[kind].includes(n) && key.length > n.length) n = key.slice(0, n.length + 1);
  return load<T>(`${kind}/${n.replace(/ /g, "_")}_.json`);
}

const bare = (w: Word) => w.word.replace(/\(.*?\)/g, "").replace(/^sich /, "").trim();
const COURSE = ALL_WORDS.map((w) => ({ w, de: norm(bare(w)), en: short(w.en).toLowerCase().split(/[,/]/).map((x) => norm(x).replace(/^(to|a|an|the) /, "")) }));
export const courseWords = (word: string) => COURSE.filter((x) => bare(x.w) === word).map((x) => x.w);
const fromCourse = (w: Word): Row => ({ word: bare(w), art: w.art === "pl" ? "die" : w.art, en: short(w.en), course: w });

const LEAD = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|ich|du|er|sie|es|wir|ihr|sich) (?=.)/;
const unique = (rows: Row[]) => rows.filter((r, i) => rows.findIndex((x) => x.word === r.word) === i);

/** German words for what was typed: the word itself, the word it is a form of, then words that start like it. */
async function german(typed: string): Promise<{ exact: Row[]; more: Row[] }> {
  const q = norm(typed), rows = await part<Part>("s", q);
  const row = (r: Part[number]): Row => ({ word: r[0] as string, art: (r[1] as string).replace("pl", "die"), en: r[2] as string, course: courseWords(r[0] as string)[0] });
  const same = rows.filter((r) => norm(r[0] as string) === q);
  const words = same.filter((r) => r[1] !== "f").map(row);
  const forms = (await Promise.all(same.filter((r) => r[1] === "f").flatMap((r) => (r.slice(2) as string[]).map(async (lemma) => {
    const hit = (await part<Part>("s", norm(lemma))).find((x) => x[0] === lemma && x[1] !== "f");
    return hit ? [{ ...row(hit), form: r[0] as string }] : [];
  })))).flat();
  // "Essen" is the food, "essen" is to eat. What is written exactly like this comes first, course words before rare ones.
  const place = (r: Row) => ((r.form ?? r.word) === typed ? 0 : 2) + (r.course ? 0 : 1);
  const small = GRAMMAR[typed] ? typed : GRAMMAR[typed.toLowerCase()] ? typed.toLowerCase() : "";
  const exact = [...(small ? [{ word: small, art: "", en: GRAMMAR[small].split(":")[0] }] : []), ...COURSE.filter((x) => x.de === q).map((x) => fromCourse(x.w)), ...words, ...forms].sort((a, b) => Number(b.word === small) - Number(a.word === small) || place(a) - place(b));
  const course = q.length > 1 ? COURSE.filter((x) => x.de.startsWith(q) && x.de !== q).map((x) => fromCourse(x.w)) : [];
  const more = rows.filter((r) => r[1] !== "f" && !r[4] && norm(r[0] as string).startsWith(q) && norm(r[0] as string) !== q).sort((a, b) => (a[3] as number) - (b[3] as number)).slice(0, 14).map(row);
  return { exact: unique(exact), more: unique([...course.slice(0, 5), ...more]) };
}

async function english(typed: string): Promise<{ exact: Row[]; more: Row[] }> {
  const q = norm(typed).replace(/^(to|a|an|the) (?=.)/, ""), rows = await part<[string, string[], number][]>("x", q);
  const row = (key: string) => (x: string): Row => { const m = /^((?:der|die|das|pl)(?:\/(?:der|die|das|pl))*) (.+)$/.exec(x); return { word: m ? m[2] : x, art: m ? m[1].replace("pl", "die") : "", en: key, course: courseWords(m ? m[2] : x)[0] }; };
  const hit = rows.find((r) => r[0] === q);
  // "table" is a Tisch, a Tabelle or a Tafel: each word shows its own meanings, and where "table" is the main one comes first
  const full = await Promise.all((hit?.[1] ?? []).map(row(q)).map(async (r) => {
    const own = (await part<Part>("s", norm(r.word)).catch((): Part => [])).find((x) => x[0] === r.word && x[1] !== "f");
    return own ? { ...r, en: own[2] as string } : r;
  }));
  const main = (r: Row) => Number(new RegExp(`\\b${q}\\b`).test(norm(r.en)));
  return {
    exact: unique([...COURSE.filter((x) => x.en.includes(q)).map((x) => fromCourse(x.w)), ...full.sort((a, b) => main(b) - main(a))]),
    more: q.length < 3 ? [] : unique(rows.filter((r) => r[0].startsWith(q) && r[0] !== q).sort((a, b) => a[2] - b[2]).slice(0, 8).map((r) => row(r[0])(r[1][0]))),
  };
}

export type Found = { german: Row[]; english: Row[]; first: "german" | "english" };
export async function search(typed: string): Promise<Found> {
  const text = typed.trim().replace(/\s+/g, " ").replace(/[.,!?;:„“”"]+$|^[„“”"]+/g, "");
  if (!norm(text)) return { german: [], english: [], first: "german" };
  let de = await german(text);
  if (!de.exact.length) {
    // ich gehe, der Tisch; schoen for schön; schönen for schön
    const tries = [text.replace(LEAD, ""), text.replace(/^(\w)/, (c) => c.toLowerCase()).replace(LEAD, "")].filter((x) => x !== text && norm(x) !== norm(text));
    const ending = /^(.{3,}?)(e|en|em|er|es)$/.exec(text.toLowerCase());
    for (const t of tries) { const r = await german(t); if (r.exact.length) { de = r; break; } }
    if (!de.exact.length && ending) {
      const r = (await german(ending[1])).exact.filter((x) => !x.art);
      if (r.length) de = { ...de, exact: r.map((x) => ({ ...x, form: text })) };
    }
  }
  // schoen for schön: also when somebody wrote an entry for the old spelling
  const dots = text.replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/ue/g, "ü");
  if (dots !== text && !de.exact[0]?.course) { const r = await german(dots); if (r.exact.length) de = { exact: unique([...r.exact, ...de.exact]), more: r.more }; }
  const en = await english(text);
  // the typed word is German if it is found there and not only in English
  const first = de.exact.length && (!en.exact.length || de.exact[0].course || GRAMMAR[de.exact[0].word] || /[äöüß]|^[A-ZÄÖÜ]/.test(text)) ? "german" : en.exact.length ? "english" : "german";
  return { german: [...de.exact, ...de.more.filter((m) => !de.exact.some((x) => x.word === m.word))].slice(0, 14), english: [...en.exact, ...en.more].slice(0, 12), first };
}
export const entries = async (word: string): Promise<Entry[]> => (await part<[string, Entry[]][]>("e", norm(word))).find((x) => x[0] === word)?.[1] ?? [];

/** Small words that do grammar work: one line says more than a list of meanings. */
export const GRAMMAR: Record<string, string> = {
  der: "“the” for masculine words: der Mann. Also “the” for feminine words in the dative: mit der Frau.",
  die: "“the” for feminine words and for every plural: die Frau, die Kinder.",
  das: "“the” for neuter words: das Kind. Alone it means “that”: Das ist gut.",
  den: "“the” for masculine words in the accusative: Ich sehe den Mann. Also for plurals in the dative: mit den Kindern.",
  dem: "“the” for masculine and neuter words in the dative: mit dem Bus, mit dem Kind.",
  des: "“the” in the genitive, “of the”: das Auto des Mannes.",
  ein: "“a” for masculine and neuter words: ein Mann, ein Kind.",
  eine: "“a” for feminine words: eine Frau.",
  einen: "“a” for masculine words in the accusative: Ich habe einen Bruder.",
  einem: "“a” for masculine and neuter words in the dative: mit einem Freund.",
  einer: "“a” for feminine words in the dative: mit einer Freundin.",
  sie: "“she” with a verb like kommt: Sie kommt. “They” with a verb like kommen: Sie kommen.",
  Sie: "The polite “you”, for one person or many. Always with a capital letter: Kommen Sie aus Nepal?",
};

/* ---------- Conjugation ---------- */
export const PERSONS = ["ich", "du", "er, sie, es", "wir", "ihr", "sie, Sie"];
const AUX = {
  haben: { pr: ["habe", "hast", "hat", "haben", "habt", "haben"], pt: ["hatte", "hattest", "hatte", "hatten", "hattet", "hatten"] },
  sein: { pr: ["bin", "bist", "ist", "sind", "seid", "sind"], pt: ["war", "warst", "war", "waren", "wart", "waren"] },
  werden: { pr: ["werde", "wirst", "wird", "werden", "werdet", "werden"], pt: ["würde", "würdest", "würde", "würden", "würdet", "würden"] },
};
export type Tense = { name: string; en: string; rows: [person: string, form: string][] };
/** All tenses of a verb. helper: haben or sein, as our course teaches it. */
export function tenses(word: string, v: Verb, helper = v.ax.split(" / ")[0] || "haben"): Tense[] {
  const aux = AUX[helper as "haben" | "sein"] ?? AUX.haben, pp = v.pp.split(" / ")[0];
  const only = (f: string[]) => f.map((x) => x && x !== "-"); // es regnet: some verbs do not have every person
  const six = (f: string[]): Tense["rows"] => PERSONS.map((p, i): [string, string] => [p, f[i]]).filter((_, i) => only(f)[i]);
  const with_ = (h: string[], end: string) => six(h.map((x, i) => (only(v.pr)[i] ? `${x} ${end}` : "")));
  const [du, ihr] = v.im.map((x) => (x === "-" ? "" : x));
  const wir = v.pr[3];
  const list: Tense[] = [
    { name: "Präsens", en: "now: I go", rows: six(v.pr) },
    { name: "Perfekt", en: "past, when you speak: I went", rows: pp ? with_(aux.pr, pp) : [] },
    { name: "Präteritum", en: "past, mostly in writing: I went", rows: six(v.pt) },
    { name: "Futur", en: "future: I will go", rows: with_(AUX.werden.pr, word) },
    { name: "Imperativ", en: "telling someone: go!", rows: du ? [["du", `${du}!`], ["ihr", `${ihr}!`], ...(wir ? [["Sie", `${wir.replace(/^(\S+)/, word === "sein" ? "seien Sie" : "$1 Sie")}!`] as [string, string]] : [])] : [] },
    { name: "Konjunktiv II", en: "polite or not real: I would go", rows: six(v.k2) },
    { name: "würde", en: "the same, the easy way: I would go", rows: with_(AUX.werden.pt, word) },
    { name: "Plusquamperfekt", en: "before another past: I had gone", rows: pp ? with_(aux.pt, pp) : [] },
    { name: "Konjunktiv I", en: "in the news: he says he goes", rows: six(v.k1) },
  ];
  return list.filter((t) => t.rows.length);
}
/** The endings of an adjective: after der, after ein, without an article. Columns: der, die, das, plural. */
export const adjective = (t: string) => [
  { name: "after der, die, das", rows: [["Nominativ", "e", "e", "e", "en"], ["Akkusativ", "en", "e", "e", "en"], ["Dativ", "en", "en", "en", "en"], ["Genitiv", "en", "en", "en", "en"]] },
  { name: "after ein, eine, kein", rows: [["Nominativ", "er", "e", "es", "en"], ["Akkusativ", "en", "e", "es", "en"], ["Dativ", "en", "en", "en", "en"], ["Genitiv", "en", "en", "en", "en"]] },
  { name: "without an article", rows: [["Nominativ", "er", "e", "es", "e"], ["Akkusativ", "en", "e", "es", "e"], ["Dativ", "em", "er", "em", "en"], ["Genitiv", "en", "er", "en", "er"]] },
].map((x) => ({ ...x, rows: x.rows.map(([k, ...e]) => [k, ...e.map((y) => t + y)]) }));

/* ---------- Opening it from anywhere, and the last words ---------- */
const OPEN = "a2prep:dict";
export const openDict = () => window.dispatchEvent(new Event(OPEN));
export const onOpenDict = (f: () => void) => { window.addEventListener(OPEN, f); return () => window.removeEventListener(OPEN, f); };
export const recent = createStore<string[]>("a2prep:dict-recent", [], (raw) => { const x = JSON.parse(raw); return Array.isArray(x) ? x.filter((w) => typeof w === "string") : []; });
export const remember = (w: string) => recent.set([w, ...recent.get().filter((x) => x !== w)].slice(0, 8));
