import { sameMeaning, type Word } from "@/data/vocab";

// Pairs that are easy to swap in your head. They must not be learned side by side.
const OPPOSITES = new Set(
  `alt jung|alt neu|älter jünger|männlich weiblich|leben sterben|gesund krank|müde wach|müde fit|glücklich traurig|fröhlich traurig|zufrieden enttäuscht|langweilig interessant|langweilig spannend|fleißig faul|klug dumm|intelligent dumm|laut leise|laut ruhig|toll schrecklich|super furchtbar|lachen weinen|anziehen ausziehen|einziehen ausziehen|weiß schwarz|hell dunkel|groß klein|dick dünn|hübsch hässlich|schön hässlich|lang kurz|eng weit|neu kaputt|sauber schmutzig|aufwachen einschlafen|aufstehen einschlafen|früh spät|immer nie|immer selten|oft selten|morgens abends|abholen bringen|billig teuer|günstig teuer|öffnen schließen|ausmachen anmachen|aufmachen zumachen|bestehen durchfallen|lernen lehren|fragen antworten|wissen vergessen|merken vergessen|schwierig leicht|schwierig einfach|schwer leicht|schwer einfach|richtig falsch|anmelden abmelden|abheben einzahlen|schicken bekommen|verlieren finden|kaufen verkaufen|ausgeben sparen|geöffnet geschlossen|links rechts|nah entfernt|vor hinter|oben unten|draußen drinnen|hier dort|süß salzig|süß sauer|warm kalt|heiß kalt|hungrig satt|gewinnen verlieren|einsteigen aussteigen|abfahren ankommen|landen starten|schnell langsam|abreisen ankommen|nass trocken|zusagen absagen|schenken bekommen|geben nehmen|vormittags nachmittags|morgen gestern|übermorgen vorgestern|früher später|vorher nachher|davor danach|erste letzte|viel wenig|viele wenige|mehr weniger|plus minus|mindestens höchstens|anfangen aufhören|beginnen enden|ziehen drücken|erlauben verbieten|erlaubt verboten|weggehen zurückkommen|hoch niedrig|hoch tief|breit schmal|breit eng|voll leer|reich arm|stark schwach|sicher gefährlich|gleich anders|weich hart|mit ohne|für gegen|weil obwohl|bevor nachdem|ja nein|schon noch|vorne hinten|überall nirgends|irgendwo nirgends|weg zurück|jemand niemand|etwas nichts|alles nichts|bitte danke|gut schlecht|gern leider|Tag Nacht|Sommer Winter|Norden Süden|Osten Westen|Vorteil Nachteil|Anfang Ende|Eingang Ausgang|Frage Antwort|Mann Frau|Junge Mädchen|Sohn Tochter|Vater Mutter|Bruder Schwester|Onkel Tante|Neffe Nichte|Opa Oma|Abfahrt Ankunft|Hinfahrt Rückfahrt|Absage Zusage|Stadt Land|befristet fest|Lohn Gehalt|leihen mieten`
    .split("|")
    .flatMap((pair) => {
      const [a, b] = pair.split(" ");
      return [`${a} ${b}`, `${b} ${a}`];
    }),
);

const core = (w: Word) => w.word.replace(/^sich /, "");

/** Too similar to learn in the same small group: opposites, synonyms, or look-alikes. */
export function clash(a: Word, b: Word): boolean {
  const x = core(a), y = core(b);
  if (OPPOSITES.has(`${x} ${y}`) || sameMeaning(a, b)) return true;
  const s = x.toLowerCase(), t = y.toLowerCase();
  const [short, long] = s.length < t.length ? [s, t] : [t, s];
  if (short.length >= 4 && long.includes(short)) return true; // Name, Vorname
  if (short.length >= 6 && short.slice(0, 5) === long.slice(0, 5)) return true; // Verkehr, Verkäufer …
  return !!a.art && !!b.art && short.length >= 6 && short.slice(-5) === long.slice(-5); // Vorname, Nachname
}

const clashes = (w: Word, group: Word[]) => group.filter((x) => clash(w, x)).length;

/** Split a lesson into groups of about four, keeping similar words apart where possible. */
export function spreadGroups(words: Word[], size = 4): Word[][] {
  const count = Math.max(1, Math.round(words.length / size));
  const cap = Math.ceil(words.length / count);
  const groups: Word[][] = Array.from({ length: count }, () => []);
  // place the most "clashing" words first, while there is still room to separate them
  const hard = new Map(words.map((w) => [w.id, clashes(w, words)]));
  for (const w of [...words].sort((a, b) => hard.get(b.id)! - hard.get(a.id)!)) {
    const open = groups.filter((g) => g.length < cap);
    open.sort((a, b) => clashes(w, a) - clashes(w, b) || a.length - b.length);
    open[0].push(w);
  }
  return groups;
}

/** Take words from several lists in turn (one list = one topic), so each group of four is mixed. */
export function mixFrom(lists: Word[][], n: number): Word[] {
  const left = lists.map((l) => [...l]).filter((l) => l.length);
  const out: Word[] = [];
  for (let i = 0; out.length < n && left.some((l) => l.length); i++) {
    const list = left[i % left.length];
    if (!list.length) continue;
    // look a little ahead for a word that is unlike the ones already chosen
    const at = list.slice(0, 8).findIndex((w) => clashes(w, out) === 0);
    out.push(list.splice(Math.max(at, 0), 1)[0]);
  }
  return out;
}
