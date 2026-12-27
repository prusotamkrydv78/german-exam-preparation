// Speaking: one spoken sample answer for each stage, and a calendar task like Sprechen Teil 3.
// The recordings are made from these lines by scripts/make-dialogues.py: record again after a change.
import type { Line } from "./hoeren";
import { A1_STAGES } from "./a1";
import { ALL_STAGES, inLevel, levelOf } from "./levels";

const talk = (...x: string[]): Line[] => x.map((t) => ["m", t]);
const both = (...x: string[]): Line[] => x.map((t, i) => [i % 2 ? "m" : "w", t]);

/** One per A2 stage, in the order of the stages. The man gives the sample answers. The A1 ones are in a1.ts. */
export const SAMPLES: Line[][] = [
  both("Wie heißt du?", "Ich heiße Anil, und das ist mein Vorname.", "Wo wohnst du?", "Ich wohne in Kathmandu, aber ich komme aus Pokhara.", "Was machst du beruflich?", "Ich arbeite in einem Hotel.", "Welche Sprachen sprichst du?", "Ich spreche Nepali und Englisch, und jetzt lerne ich Deutsch."),
  talk("Meine Familie ist groß. Wir sind sechs Personen.", "Meine Eltern wohnen in Pokhara, und meine Schwester wohnt bei mir in Kathmandu.", "Am Wochenende kochen wir oft zusammen.", "Meine Großeltern sehe ich leider nur im Herbst, weil sie weit weg wohnen."),
  talk("Ich stehe um sechs Uhr auf und trinke zuerst einen Tee.", "Am Vormittag arbeite ich im Büro.", "Mittags esse ich mit meinen Kollegen in der Kantine.", "Am Abend lerne ich Deutsch, und danach sehe ich manchmal fern."),
  talk("Ich wohne in einer kleinen Wohnung im zweiten Stock.", "Sie hat zwei Zimmer, eine Küche und ein Bad.", "Am liebsten bin ich auf dem Balkon, denn dort ist es am Abend schön warm.", "Leider ist die Straße sehr laut. Das gefällt mir nicht."),
  both("Wo kaufst du Kleidung?", "Meistens auf dem Markt, weil es dort billig ist.", "Wie oft gehst du in den Supermarkt?", "Zweimal pro Woche, am Mittwoch und am Samstag.", "Wofür gibst du viel Geld aus?", "Für Bücher und für mein Handy.", "Welches Geschenk hast du zuletzt gekauft?", "Ich habe meiner Mutter eine Tasche gekauft."),
  both("Was isst du zum Frühstück?", "Ich esse Brot mit Ei und trinke Tee.", "Was ist dein Lieblingsessen?", "Ich esse am liebsten Reis mit Linsen und Gemüse.", "Wie oft gehst du ins Restaurant?", "Nicht oft, vielleicht einmal im Monat.", "Kochst du gern?", "Ja, sehr gern, aber ich habe wenig Zeit."),
  talk("Am Samstag habe ich lange geschlafen.", "Am Nachmittag habe ich mit meinem Bruder Fußball gespielt.", "Danach sind wir zu meinen Eltern gegangen und haben zusammen gegessen. Es gab Reis und Gemüse.", "Das Wochenende war sehr schön, aber leider zu kurz."),
  both("Wollen wir am Samstag mit dem Zug zum See fahren?", "Der Zug ist teuer. Fahren wir lieber mit dem Bus?", "Gut, einverstanden. Der Bus fährt um acht Uhr.", "Das ist mir zu früh. Geht es auch um zehn?", "Ja, das passt. Treffen wir uns am Bahnhof?", "Gute Idee. Ich bringe Obst und Wasser mit. Bringst du Brot mit?"),
  talk("Meine Stadt heißt Pokhara. Sie liegt in Nepal, zwischen einem See und hohen Bergen.", "Man kann dort viele Tempel besuchen und mit dem Boot fahren.", "Die Leute fahren meistens mit dem Bus oder mit dem Motorrad.", "Am besten gefällt mir der See am Morgen, weil es dann sehr ruhig ist."),
  both("Wie oft machst du Sport?", "Dreimal pro Woche. Ich gehe morgens laufen.", "Wann warst du das letzte Mal beim Arzt?", "Im Oktober. Ich hatte Fieber und Husten.", "Wie lange schläfst du?", "Ungefähr sieben Stunden, am Sonntag länger.", "Isst du gesund?", "Meistens ja. Ich esse viel Gemüse, aber auch gern Schokolade."),
  talk("Ich arbeite als Koch in einem Restaurant in Kathmandu.", "Ich beginne um zehn Uhr und arbeite bis zum Abend.", "Mir gefällt die Arbeit, weil die Kollegen nett sind.", "Später möchte ich in Deutschland eine Ausbildung machen. Deshalb lerne ich Deutsch."),
  both("Wie lange bist du zur Schule gegangen?", "Zwölf Jahre. Die Schule war in meinem Dorf.", "Was war dein Lieblingsfach?", "Mathematik, denn der Lehrer war sehr gut.", "Machst du gern Hausaufgaben?", "Nicht immer, aber sie helfen mir.", "Wann hast du deine Prüfung?", "Ende Januar. Ich hoffe, dass ich sie bestehe."),
  both("Wollen wir zusammen schwimmen gehen?", "Schwimmen kann ich nicht so gut. Ich spiele lieber Badminton.", "Gern. Hast du am Montag Zeit?", "Am Montag kann ich leider nicht, da arbeite ich. Und am Mittwoch um sechs?", "Mittwoch passt gut. Wo spielen wir?", "In der Sporthalle neben der Schule. Ich frage auch meinen Bruder."),
  talk("Ich möchte über meine beste Freundin sprechen. Sie heißt Gita.", "Sie ist groß und hat lange schwarze Haare. Oft trägt sie eine rote Jacke.", "Gita ist immer freundlich und sehr lustig.", "Wir gehen zusammen spazieren und lernen für die Prüfung."),
  both("Was macht dich glücklich?", "Ich bin glücklich, wenn ich meine Familie sehe.", "Wovor hast du Angst?", "Ich habe ein bisschen Angst vor Prüfungen.", "Wofür interessierst du dich?", "Ich interessiere mich für Musik und für Fotos.", "Wie oft triffst du deine Freunde?", "Fast jeden Samstag. Wir trinken zusammen Tee."),
  talk("Letztes Jahr bin ich nach Chitwan gefahren.", "Ich war dort mit drei Freunden aus dem Deutschkurs.", "Wir haben Elefanten und viele Vögel gesehen.", "Am schönsten war der Abend am Fluss. Ich möchte gern noch einmal dorthin fahren."),
  both("Wohin gehen wir am Sonntag?", "Wenn die Sonne scheint, können wir im Park grillen.", "Schön! Und wenn es regnet?", "Dann gehen wir ins Museum oder ins Kino.", "Einverstanden. Wann treffen wir uns?", "Um elf Uhr. Ich kaufe Getränke, und du bringst etwas zu essen mit, ja?"),
  talk("Ich benutze mein Handy jeden Tag, ungefähr drei Stunden.", "Meistens schreibe ich Nachrichten oder höre Musik.", "Ich habe auch eine App zum Deutschlernen.", "Ein Tag ohne Handy ist schwierig für mich, aber manchmal ist das gut."),
  both("Was schenken wir Maya zum Geburtstag?", "Vielleicht ein Buch. Sie liest gern.", "Ein Buch hat sie letztes Jahr bekommen. Wie wäre es mit einem Rucksack?", "Gute Idee! Wie viel Geld wollen wir ausgeben?", "Vielleicht zwanzig Euro. Wer kauft ihn?", "Ich kann am Mittwoch einkaufen. Schreibst du die Karte?"),
  both("Hast du am Mittwoch Zeit? Wir können zusammen lernen.", "Am Mittwoch habe ich leider einen Termin. Geht es am Donnerstag?", "Ja, ab vier Uhr. Kommst du zu mir?", "Lieber in die Bibliothek, da ist es ruhig.", "Gut. Wollen wir zuerst das Sprechen üben?", "In der Bibliothek dürfen wir nicht laut sprechen. Üben wir dort das Schreiben, und danach sprechen wir im Park."),
];

// Teil 3: you see only your own calendar. Your partner (a recording) has another one.
export type Slot = { hour: number; mine?: string; no?: string };
export const CALENDAR = {
  task: "You and Jonas want to buy a present together on Saturday. It takes one hour. Find a time when you are both free.",
  day: "Samstag",
  start: "Hallo! Wir wollen ja am Samstag zusammen das Geschenk kaufen. Wann hast du Zeit?",
  // mine: your own plan. no: why Jonas can't, and his own idea, a time when you have a plan
  slots: [
    { hour: 9, mine: "Arzt" },
    { hour: 10, mine: "Deutschkurs" },
    { hour: 11, no: "Um elf Uhr kann ich leider nicht, da arbeite ich noch. Hast du um zwölf Uhr Zeit?" },
    { hour: 12, mine: "Mittagessen mit Oma" },
    { hour: 13, no: "Um dreizehn Uhr esse ich mit meiner Schwester. Wie ist es um vierzehn Uhr?" },
    { hour: 14, mine: "Wäsche waschen" },
    { hour: 15, no: "Das geht leider nicht, um fünfzehn Uhr spiele ich Fußball. Kannst du um sechzehn Uhr?" },
    { hour: 16, mine: "Friseur" },
    { hour: 17 },
    { hour: 18, no: "Um achtzehn Uhr gehe ich ins Kino. Passt es dir um neunzehn Uhr?" },
    { hour: 19, mine: "Geburtstag von Rita" },
  ] as Slot[],
  ask: "Schade. Wann kannst du denn?",
  yes: "Ja, um siebzehn Uhr passt es mir gut. Wo treffen wir uns?",
  end: "Einverstanden! Dann bis Samstag.",
};
export const sampleOf = (n: number): Line[] => (levelOf(n).id === "a1" ? A1_STAGES[inLevel(n) - 1].sound : SAMPLES[n - 1]);
export const sampleKey = (stage: number) => `sp/${stage}`;
export const calKey = (part: string | number) => `sp/k-${part}`;
export const SPRECHEN_DIALOGUES: Record<string, Line[]> = {
  ...Object.fromEntries(ALL_STAGES.map(({ n }) => [sampleKey(n), sampleOf(n)])),
  ...Object.fromEntries((["start", "ask", "yes", "end"] as const).map((k) => [calKey(k), talk(CALENDAR[k])])),
  ...Object.fromEntries(CALENDAR.slots.flatMap((s) => (s.no ? [[calKey(s.hour), talk(s.no)]] : []))),
};
