// Meaning categories for the class words: learn words that belong together.
import type { Word } from "./vocab";
import { CLASS_TOPICS } from "@/data/classWords";

export type Category = { id: string; title: string; icon: string; hint: string; words: string };

// words are matched by their headword (without article/sich), across all Kapitel
const CATS: Category[] = [
  { id: "good-feelings", title: "Happy feelings", icon: "😊", hint: "How you feel when things go well",
    words: "aufgeregt stolz Freude Liebe Gefühl Laune riesig fantastisch aufregend lächeln hoffen" },
  { id: "bad-feelings", title: "Bad feelings & trouble", icon: "😠", hint: "Annoyed, sad, problems",
    words: "nervös genervt traurig unglücklich ärgern ärgerlich Ärger sauer schlimm unangenehm langweilen streiten fremd stören" },
  { id: "talk", title: "Talking to people", icon: "💬", hint: "Thanking, asking, messages",
    words: "gratulieren bedanken unterhalten bitten ausrichten hinterlassen Rückmeldung Absage beruhigen beraten vorstellen melden" },
  { id: "mind", title: "Thinking & deciding", icon: "🧠", hint: "Things your head does",
    words: "entscheiden erinnern Ahnung Gedanke erkennen wissen erwarten konzentrieren erleben wahr Gegenteil Zukunft" },
  { id: "office", title: "Offices & documents", icon: "🏛️", hint: "Amt, forms, applications",
    words: "Amt Behörde Antrag ausfüllen beantragen abgeben Bescheid Unterlagen Visum gültig verlängern Gesetz Verwaltung Grenze ausdrucken Zeile Blatt" },
  { id: "money", title: "Money & bank", icon: "💶", hint: "Paying, spending, bank",
    words: "Betrag Geldbörse Kredit abheben ausgeben leihen Währung kostenlos preiswert Lohn Gehalt" },
  { id: "travel", title: "Train & travel", icon: "🚆", hint: "At the station, on the train",
    words: "Fahrplan Schalter Wagen Gang Rückfahrt Bahndurchsage einfach zurückkommen beeilen Gepäck Verkehr Verkehrsmittel Lastwagen Lkw Führerschein Fahrer Stadtplan Norden Karte" },
  { id: "jobs", title: "Jobs & people at work", icon: "👷", hint: "Who does what",
    words: "Angestellte Aushilfe Trainer Übersetzer Maler Fahrer Leiter selbstständig bewerben Tätigkeit unterrichten" },
  { id: "workplace", title: "The workplace", icon: "🏭", hint: "Company, contracts, teamwork",
    words: "Betrieb Fabrik Arbeitstag Teilzeit befristet fest Zusammenarbeit beruflich erfolgreich Chance virtuell erreichbar Sicherheit Risiko eröffnen Gebäude" },
  { id: "jobs-to-do", title: "Doing jobs & tasks", icon: "🧹", hint: "Everyday action verbs",
    words: "aufräumen leeren pflegen kümmern prüfen erledigen bedienen schmücken austauschen nutzen klappen verändern anbieten ausruhen" },
  { id: "describe", title: "Describing words", icon: "🎨", hint: "Adjectives to describe things",
    words: "bunt deutlich genau möglich unwichtig unnötig problemlos öffentlich weltweit häufig schwanger" },
  { id: "small", title: "Small but important", icon: "🔗", hint: "Short words that glue sentences",
    words: "außerdem niemand nirgends neben nebeneinander einige nun hin und zurück" },
  { id: "life", title: "Life & the world", icon: "🌍", hint: "Big ideas and things around you",
    words: "Umwelt Freiheit Sieg Feuerwerk Platz Ruhe Schritt Zutat Schulranzen Verwendung zunehmen fallen stehen bestehen" },
];

const head = (w: Word) => w.word.replace(/^sich /, "");

export type CategoryGroup = Category & { list: Word[] };

export function categoriesFor(words: Word[]): CategoryGroup[] {
  const used = new Set<string>();
  const groups = CATS.map((c) => {
    const keys = new Set(c.words.split(" "));
    const list = words.filter((w) => !used.has(w.id) && (keys.has(head(w)) || (w.word.includes(" ") && c.words.includes(w.word))) && used.add(w.id));
    return { ...c, list };
  });
  const rest = words.filter((w) => !used.has(w.id));
  if (rest.length) groups.push({ id: "more", title: "More words", icon: "📦", hint: "Everything else", words: "", list: rest });
  return groups.filter((g) => g.list.length > 0);
}

export const ALL_CLASS_WORDS = CLASS_TOPICS.flatMap((t) => t.words);
