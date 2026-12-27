// The second A1 set of every part. The A1 practice exam uses these texts, so that nothing in it is known from set 1.
// All texts are original, written in the style of the exam. Not official Goethe material.
import type { Stage } from "./course";
import type { HoerenSet, Pic } from "./hoeren";
import type { FormTask } from "./lesen.a1";
import type { Option, PracticeSet } from "./lesen";

const RF: Option[] = [{ key: "richtig", text: "Richtig" }, { key: "falsch", text: "Falsch" }];
const ab = (a: string, b: string): Option[] => [{ key: "a", text: a }, { key: "b", text: b }];
const abc = (a: string, b: string, c: string): Option[] => [...ab(a, b), { key: "c", text: c }];
const pics = (...p: [string, string][]): Pic[] => p.map(([icon, label], i) => ({ key: "abc"[i], icon, label }));

export const LESEN_2: PracticeSet[] = [
  {
    slug: "umzug-und-hotel", title: "A new flat and a hotel", topic: "Friends and travel",
    passage: { kind: "notices", groups: [
      { label: "Text 1", items: [{ title: "Von: Jonas", body: "Hallo Maya,\nam Samstag ziehen wir um! Unsere neue Wohnung ist im dritten Stock. Kannst du uns helfen? Wir beginnen um neun Uhr. Mein Bruder hat ein großes Auto. Am Mittag koche ich für alle. Bitte antworte mir bis Donnerstag.\nViele Grüße\nJonas" }] },
      { label: "Text 2", items: [{ title: "Von: Hotel Seeblick", body: "Sehr geehrter Herr Rai,\nvielen Dank für Ihre E-Mail. Vom 3. bis 5. Juli haben wir leider kein Einzelzimmer frei. Aber wir haben noch ein Doppelzimmer für 80 Euro. Das Frühstück kostet nichts extra. Möchten Sie das Zimmer nehmen? Dann rufen Sie uns bitte heute noch an.\nMit freundlichen Grüßen\nEva Sommer" }] },
    ] },
    questions: [
      { id: "1", prompt: "Jonas hat eine neue Wohnung.", options: RF, answer: "richtig", explain: "\"Unsere neue Wohnung ist im dritten Stock.\"" },
      { id: "2", prompt: "Alle essen am Mittag im Restaurant.", options: RF, answer: "falsch", explain: "\"Am Mittag koche ich für alle.\" Jonas cooks himself." },
      { id: "3", prompt: "Maya soll bis Donnerstag antworten.", options: RF, answer: "richtig", explain: "\"Bitte antworte mir bis Donnerstag.\" Saturday is the day of the move." },
      { id: "4", prompt: "Herr Rai kann ein Einzelzimmer bekommen.", options: RF, answer: "falsch", explain: "\"haben wir leider kein Einzelzimmer frei\". There is only a double room." },
      { id: "5", prompt: "Herr Rai muss das Frühstück extra bezahlen.", options: RF, answer: "falsch", explain: "\"Das Frühstück kostet nichts extra.\"" },
    ],
    glossary: [{ de: "umziehen", en: "to move to a new home" }, { de: "der Stock", en: "floor (of a building)" }, { de: "das Einzelzimmer", en: "single room" }, { de: "das Doppelzimmer", en: "double room" }],
  },
  {
    slug: "essen-arbeit-reise", title: "Food, work and a trip", topic: "Everyday life",
    passage: { kind: "notices", groups: [
      { label: "1", items: [{ key: "a", title: "Restaurant Lotus", body: "Montag bis Samstag, 11 bis 22 Uhr. Jeden Tag frischer Fisch." }, { key: "b", title: "Gasthaus Krone", body: "Dienstag bis Sonntag, 12 bis 21 Uhr. Große Teller, kleine Preise." }] },
      { label: "2", items: [{ key: "a", title: "Schwimmbad Nord", body: "Schwimmkurs für Kinder ab 5 Jahren. Jeden Dienstag um 15 Uhr." }, { key: "b", title: "Sportverein West", body: "Schwimmkurs für Erwachsene. Jeden Donnerstag um 19 Uhr." }] },
      { label: "3", items: [{ key: "a", title: "Café Rosa", body: "Wir suchen Hilfe für die Küche. Arbeitszeit: 7 bis 11 Uhr." }, { key: "b", title: "Kino Stern", body: "Wir suchen Hilfe für die Kasse. Arbeitszeit: 18 bis 22 Uhr." }] },
      { label: "4", items: [{ key: "a", title: "Stadtbus Reisen", body: "Jeden Tag von Berlin nach Wien. Fahrkarte: 29 Euro." }, { key: "b", title: "Sonnenflug", body: "In einer Stunde von Berlin nach Wien. Ticket: 119 Euro." }] },
      { label: "5", items: [{ key: "a", title: "Möbel-Markt", body: "Tische und Stühle, alles sehr billig! Preise ab 10 Euro." }, { key: "b", title: "Von privat", body: "Tisch, alt, aber noch gut. Er kostet nichts. Bitte selbst abholen!" }] },
    ] },
    questions: [
      { id: "1", prompt: "Es ist Sonntag, 13 Uhr. Sie möchten im Restaurant essen.", options: ab("Restaurant Lotus", "Gasthaus Krone"), answer: "b", explain: "\"Dienstag bis Sonntag, 12 bis 21 Uhr\". Restaurant Lotus is closed on Sunday." },
      { id: "2", prompt: "Ihre Tochter ist sechs Jahre alt. Sie soll schwimmen lernen.", options: ab("Schwimmbad Nord", "Sportverein West"), answer: "a", explain: "\"Schwimmkurs für Kinder ab 5 Jahren\". Erwachsene are adults." },
      { id: "3", prompt: "Sie suchen Arbeit. Sie haben nur am Abend Zeit.", options: ab("Café Rosa", "Kino Stern"), answer: "b", explain: "\"Arbeitszeit: 18 bis 22 Uhr\". The café needs help in the morning." },
      { id: "4", prompt: "Sie möchten nach Wien reisen. Sie haben nur 50 Euro.", options: ab("Stadtbus Reisen", "Sonnenflug"), answer: "a", explain: "\"Fahrkarte: 29 Euro\". The flight is quick, but it costs too much." },
      { id: "5", prompt: "Sie brauchen einen Tisch. Sie möchten kein Geld bezahlen.", options: ab("Möbel-Markt", "Von privat"), answer: "b", explain: "\"Er kostet nichts.\" Very cheap is not the same as free." },
    ],
    glossary: [{ de: "Erwachsene", en: "adults" }, { de: "die Arbeitszeit", en: "working hours" }, { de: "abholen", en: "to pick up" }, { de: "das Gasthaus", en: "inn, restaurant" }],
  },
  {
    slug: "schilder-in-der-stadt", title: "Bank, bus stop and cinema", topic: "Everyday signs",
    passage: { kind: "notices", groups: [
      { label: "1", items: [{ title: "An der Tür einer Bank", body: "Montag bis Freitag von 9 bis 16 Uhr geöffnet. Am Samstag geschlossen." }] },
      { label: "2", items: [{ title: "An der Haltestelle Markt", body: "Der Bus 12 hält heute nicht hier. Bitte gehen Sie zur Haltestelle Rathaus." }] },
      { label: "3", items: [{ title: "Im Kino", body: "Kinder unter 6 Jahren bezahlen nichts. Kinder bis 12 Jahre: 5 Euro." }] },
      { label: "4", items: [{ title: "Im Park", body: "Hier bitte nicht Fußball spielen! Der Sportplatz ist hinter der Schule." }] },
      { label: "5", items: [{ title: "In einem Haus", body: "Der Aufzug ist kaputt. Bitte nehmen Sie die Treppe." }] },
    ] },
    questions: [
      { id: "1", prompt: "Am Samstag um 10 Uhr ist die Bank offen.", options: RF, answer: "falsch", explain: "\"Am Samstag geschlossen.\" 10 Uhr is only right from Monday to Friday." },
      { id: "2", prompt: "Sie möchten heute mit dem Bus 12 fahren. Sie gehen zur Haltestelle Rathaus.", options: RF, answer: "richtig", explain: "\"Bitte gehen Sie zur Haltestelle Rathaus.\"" },
      { id: "3", prompt: "Ihr Sohn ist vier Jahre alt. Sie müssen 5 Euro für ihn bezahlen.", options: RF, answer: "falsch", explain: "\"Kinder unter 6 Jahren bezahlen nichts.\" The 5 euros are for older children." },
      { id: "4", prompt: "Sie dürfen im Park Fußball spielen.", options: RF, answer: "falsch", explain: "\"Hier bitte nicht Fußball spielen!\" The sports field is behind the school." },
      { id: "5", prompt: "Sie müssen heute die Treppe nehmen.", options: RF, answer: "richtig", explain: "\"Der Aufzug ist kaputt.\"" },
    ],
    glossary: [{ de: "der Aufzug", en: "lift" }, { de: "die Treppe", en: "stairs" }, { de: "der Sportplatz", en: "sports field" }, { de: "halten", en: "to stop" }],
  },
];

export const HOEREN_2: HoerenSet[] = [
  {
    slug: "a1-unterwegs", title: "Station, restaurant and family", topic: "Everyday life",
    tracks: [
      { id: "1", lines: [["m", "Entschuldigung, wie spät ist es?"], ["w", "Es ist Viertel nach neun."], ["m", "Oh, schon? Mein Zug fährt um halb zehn!"]] },
      { id: "2", lines: [["w", "Guten Tag, was möchten Sie essen?"], ["m", "Haben Sie Fisch?"], ["w", "Nein, heute nicht. Wir haben Suppe und Pizza."], ["m", "Dann nehme ich die Suppe."]] },
      { id: "3", lines: [["m", "Anna, wo ist denn dein Handy? In der Tasche?"], ["w", "Nein, in der Tasche ist es nicht."], ["m", "Auf dem Tisch ist es auch nicht. Ah, da ist es ja! Es ist unter dem Stuhl."]] },
      { id: "4", lines: [["m", "Frau Kaya, sind Sie Ärztin?"], ["w", "Nein, aber meine Schwester ist Ärztin."], ["m", "Und was machen Sie? Arbeiten Sie noch als Köchin?"], ["w", "Ja, ich arbeite in einem Hotel."]] },
      { id: "5", lines: [["w", "Paul, warst du am Sonntag im Park?"], ["m", "Nein, am Samstag war ich im Park. Am Sonntag war ich mit den Kindern im Zoo."], ["w", "Das ist aber schön!"]] },
      { id: "6", lines: [["w", "Oma hat morgen Geburtstag. Kaufen wir Blumen?"], ["m", "Blumen hat sie schon. Und Bücher hat sie auch."], ["w", "Dann backen wir einen Kuchen!"], ["m", "Gute Idee, wir backen einen Kuchen."]] },
    ],
    questions: [
      { id: "1", track: "1", prompt: "Wann fährt der Zug?", options: abc("Um 9:00 Uhr.", "Um 9:15 Uhr.", "Um 9:30 Uhr."), answer: "c", explain: "\"Mein Zug fährt um halb zehn!\" Halb zehn is 9:30. A quarter past nine is the time now." },
      { id: "2", track: "2", prompt: "Was isst der Mann?", options: [], pics: pics(["Soup", "Suppe"], ["Pizza", "Pizza"], ["Fish", "Fisch"]), answer: "a", explain: "\"Dann nehme ich die Suppe.\" There is no fish today." },
      { id: "3", track: "3", prompt: "Wo ist Annas Handy?", options: abc("Unter dem Stuhl.", "Auf dem Tisch.", "In der Tasche."), answer: "a", explain: "\"Es ist unter dem Stuhl.\"" },
      { id: "4", track: "4", prompt: "Was ist Frau Kaya von Beruf?", options: abc("Ärztin.", "Köchin.", "Lehrerin."), answer: "b", explain: "\"Arbeiten Sie noch als Köchin?\" She says yes. Her sister is the doctor." },
      { id: "5", track: "5", prompt: "Wo war Paul am Sonntag?", options: abc("Zu Hause.", "Im Zoo.", "Im Park."), answer: "b", explain: "\"Am Sonntag war ich mit den Kindern im Zoo.\" The park was on Saturday." },
      { id: "6", track: "6", prompt: "Was bekommt Oma?", options: [], pics: pics(["Flower2", "Blumen"], ["Book", "Buch"], ["Cake", "Kuchen"]), answer: "c", explain: "\"Gute Idee, wir backen einen Kuchen.\" She has flowers and books already." },
    ],
    glossary: [{ de: "wie spät", en: "what time" }, { de: "halb zehn", en: "half past nine" }, { de: "das Handy", en: "mobile phone" }, { de: "backen", en: "to bake" }],
  },
  {
    slug: "a1-ansagen", title: "Shop, airport and car park", topic: "Public places",
    tracks: [
      { id: "7", lines: [["m", "Liebe Kunden, es ist gleich zwanzig Uhr. Unser Supermarkt schließt in fünf Minuten. Bitte gehen Sie jetzt zur Kasse."]] },
      { id: "8", lines: [["w", "Eine Information für alle Gäste nach Köln. Der Bus nach Köln fährt heute nicht. Bitte nehmen Sie den Zug."]] },
      { id: "9", lines: [["m", "Achtung bitte! Das Flugzeug nach Wien startet heute von Ausgang zwölf. Bitte gehen Sie nicht zu Ausgang zehn, sondern zu Ausgang zwölf."]] },
      { id: "10", lines: [["m", "Meine Damen und Herren, auf dem Parkplatz steht ein rotes Auto. Ein Fenster ist offen, und es regnet. Ist das Ihr Auto? Dann kommen Sie bitte zur Information."]] },
    ],
    questions: [
      { id: "7", track: "7", prompt: "Die Kunden sollen jetzt bezahlen.", options: RF, answer: "richtig", explain: "\"Bitte gehen Sie jetzt zur Kasse.\" You pay at the Kasse." },
      { id: "8", track: "8", prompt: "Heute fährt ein Bus nach Köln.", options: RF, answer: "falsch", explain: "\"Der Bus nach Köln fährt heute nicht.\"" },
      { id: "9", track: "9", prompt: "Sie möchten nach Wien fliegen. Sie gehen zu Ausgang 10.", options: RF, answer: "falsch", explain: "\"Das Flugzeug nach Wien startet heute von Ausgang zwölf.\"" },
      { id: "10", track: "10", prompt: "An dem roten Auto ist ein Fenster offen.", options: RF, answer: "richtig", explain: "\"Ein Fenster ist offen, und es regnet.\"" },
    ],
    glossary: [{ de: "gleich", en: "in a moment" }, { de: "das Flugzeug", en: "plane" }, { de: "der Ausgang", en: "exit, gate" }, { de: "der Parkplatz", en: "car park" }],
  },
  {
    slug: "a1-anrufe", title: "Five more messages", topic: "On the phone",
    tracks: [
      { id: "11", lines: [["m", "Hallo Lena, hier ist Tom. Ich kann heute leider nicht kommen. Mein Sohn ist krank. Hast du am Freitag Zeit? Tschüss!"]] },
      { id: "12", lines: [["m", "Guten Tag, Herr Rai. Hier ist die Werkstatt Klein. Ihr Fahrrad ist fertig. Es kostet vierzig Euro. Wir haben bis achtzehn Uhr geöffnet."]] },
      { id: "13", lines: [["m", "Hallo Maya, hier ist Anil. Ich sitze schon im Zug und komme um drei Uhr an. Bitte hol mich am Bahnhof ab. Bis gleich!"]] },
      { id: "14", lines: [["w", "Guten Tag, hier ist die Sprachschule. Ihr Deutschkurs beginnt nicht am Montag, sondern am Mittwoch. Der Kurs ist in Raum sieben. Auf Wiederhören."]] },
      { id: "15", lines: [["m", "Hallo Nina, hier ist Paul. Heute Abend essen wir bei mir. Ich koche Reis mit Gemüse. Wasser habe ich auch. Bring bitte Saft mit!"]] },
    ],
    questions: [
      { id: "11", track: "11", prompt: "Warum kommt Tom heute nicht?", options: abc("Er ist krank.", "Sein Sohn ist krank.", "Er muss arbeiten."), answer: "b", explain: "\"Mein Sohn ist krank.\"" },
      { id: "12", track: "12", prompt: "Wie viel muss Herr Rai bezahlen?", options: abc("14 Euro.", "18 Euro.", "40 Euro."), answer: "c", explain: "\"Es kostet vierzig Euro.\" Eighteen is the hour when they close." },
      { id: "13", track: "13", prompt: "Wo soll Maya Anil abholen?", options: abc("Am Bahnhof.", "Am Flughafen.", "Zu Hause."), answer: "a", explain: "\"Bitte hol mich am Bahnhof ab.\"" },
      { id: "14", track: "14", prompt: "Wann beginnt der Deutschkurs?", options: abc("Am Montag.", "Am Mittwoch.", "Um sieben Uhr."), answer: "b", explain: "\"Ihr Deutschkurs beginnt nicht am Montag, sondern am Mittwoch.\" Seven is the room." },
      { id: "15", track: "15", prompt: "Was soll Nina mitbringen?", options: abc("Gemüse.", "Wasser.", "Saft."), answer: "c", explain: "\"Bring bitte Saft mit!\" He has water and cooks the vegetables." },
    ],
    glossary: [{ de: "die Werkstatt", en: "workshop, garage" }, { de: "fertig", en: "ready" }, { de: "abholen", en: "to pick up" }, { de: "mitbringen", en: "to bring along" }],
  },
];

export const FORM_2: FormTask = {
  slug: "bibliothek", title: "A library card for Suman", form: "Stadtbibliothek: Anmeldung",
  text: "Ihr Freund Suman Gurung möchte eine Karte für die Stadtbibliothek. Er ist 24 Jahre alt und kommt aus Nepal. Jetzt wohnt er in 50667 Köln, Parkstraße 3. Suman ist Student. Die Karte kostet zehn Euro im Jahr. Suman hat keine Kreditkarte, er bezahlt bar.",
  fields: [{ label: "Vorname", value: "Suman" }, { label: "Familienname", ok: ["Gurung"] }, { label: "Alter", ok: ["24", "24 Jahre", "24 Jahre alt", "vierundzwanzig"] }, { label: "Straße, Hausnummer", value: "Parkstraße 3" }, { label: "Wohnort", ok: ["Köln", "50667 Köln", "in Köln"] }, { label: "Beruf", ok: ["Student"] }, { label: "Bezahlung (bar oder Kreditkarte)", ok: ["bar"] }],
};

/** Schreiben Teil 2 of the practice exam. It is not in the course. */
export const LETTER: Stage["write"] = {
  kind: "E-Mail", len: [25, 35], to: "the tourist office in Dresden", task: "You want to visit Dresden in August.",
  points: ["Say why you are writing and when you are coming", "Ask for addresses of hotels", "Ask what you can see in the city"],
  sample: "Sehr geehrte Damen und Herren,\nich möchte im August drei Tage nach Dresden kommen. Können Sie mir bitte Adressen von Hotels schicken? Und was kann man in der Stadt sehen?\nVielen Dank und mit freundlichen Grüßen\nMaya Rai",
};
