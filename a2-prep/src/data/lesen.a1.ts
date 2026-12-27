// Lesen (reading) for "Start Deutsch 1", the Goethe exam for A1: 3 Teile, 15 questions, 25 minutes.
// All texts are original, written in the style of the exam. Not official Goethe material.
import type { Option, Teil } from "./lesen";
import { FORM_2, LESEN_2 } from "./a1.set2";

const RF: Option[] = [{ key: "richtig", text: "Richtig" }, { key: "falsch", text: "Falsch" }];
const ab = (a: string, b: string): Option[] => [{ key: "a", text: a }, { key: "b", text: b }];

export const TEILE_A1: Teil[] = [
  {
    slug: "a1-teil-1", number: 1, name: "Two short letters", german: "Briefe und E-Mails", textType: "Two short e-mails or notes",
    task: "Read two short texts and decide: richtig or falsch?", minutes: 9,
    howItWorks: ["You get two short texts, for example an e-mail and a note.", "There are 5 sentences about them. Each one is richtig (true) or falsch (false)."],
    traps: ["A sentence can use the same words as the text and still be false.", "Small words such as nicht, kein, aber and nur change everything."],
    strategy: ["Read the sentence first, then look for its place in the text.", "Never leave an answer empty: a guess is right half of the time."],
    sets: [{
      slug: "neu-in-hamburg", title: "New in Hamburg", topic: "Friends and school",
      passage: { kind: "notices", groups: [
        { label: "Text 1", items: [{ title: "Von: Rita", body: "Lieber Anil,\nich bin jetzt in Hamburg! Meine Wohnung ist klein, aber schön. Sie hat ein Zimmer, eine Küche und ein Bad. Am Montag beginnt mein Deutschkurs. Der Kurs ist immer am Vormittag, und am Nachmittag arbeite ich im Café. Hast du im Mai Zeit? Dann komm doch zu mir!\nViele Grüße\nRita" }] },
        { label: "Text 2", items: [{ title: "Von: Maya Gurung", body: "Liebe Frau Klein,\nmein Sohn Suman ist krank. Er hat Fieber und kann heute nicht in die Schule kommen. Wir gehen um elf Uhr zum Arzt. Am Donnerstag kommt er wieder. Welche Hausaufgaben muss er machen? Bitte schreiben Sie mir eine E-Mail.\nVielen Dank\nMaya Gurung" }] },
      ] },
      questions: [
        { id: "1", prompt: "Rita hat eine große Wohnung.", options: RF, answer: "falsch", explain: "\"Meine Wohnung ist klein, aber schön.\" Klein is the opposite of groß." },
        { id: "2", prompt: "Rita arbeitet am Nachmittag.", options: RF, answer: "richtig", explain: "\"am Nachmittag arbeite ich im Café\". Her course is in the morning." },
        { id: "3", prompt: "Suman geht heute in die Schule.", options: RF, answer: "falsch", explain: "\"Er hat Fieber und kann heute nicht in die Schule kommen.\" The word nicht makes it false." },
        { id: "4", prompt: "Am Donnerstag ist Suman wieder in der Schule.", options: RF, answer: "richtig", explain: "\"Am Donnerstag kommt er wieder.\"" },
        { id: "5", prompt: "Frau Klein soll Maya Gurung anrufen.", options: RF, answer: "falsch", explain: "\"Bitte schreiben Sie mir eine E-Mail.\" She asks for an e-mail, not a call." },
      ],
      glossary: [{ de: "die Küche", en: "kitchen" }, { de: "beginnen", en: "to begin" }, { de: "der Vormittag", en: "morning (before noon)" }, { de: "das Fieber", en: "fever" }, { de: "die Hausaufgaben", en: "homework" }],
    }, LESEN_2[0]],
  },
  {
    slug: "a1-teil-2", number: 2, name: "Which ad fits?", german: "Anzeigen", textType: "Pairs of short ads",
    task: "Read a situation and choose one of two ads", minutes: 9,
    howItWorks: ["There are 5 situations. For each one you see two ads, a and b.", "Only one of them gives the person what they need."],
    traps: ["Both ads are about the same topic. The difference is a time, a price or a place.", "Look at the day and the hour: is it open then?"],
    strategy: ["Mark what the person needs: what, when, how much?", "Check each ad only for that. You don't have to understand every word."],
    sets: [{
      slug: "wo-finden-sie-das", title: "Where do you find it?", topic: "Travel, home and health",
      passage: { kind: "notices", groups: [
        { label: "1", items: [{ key: "a", title: "Bus und Bahn", body: "Fahrpläne für ganz Deutschland. Kaufen Sie Ihre Fahrkarte hier." }, { key: "b", title: "Hotel am Hafen, Hamburg", body: "Schöne Zimmer ab 60 Euro. Frühstück von 7 bis 10 Uhr." }] },
        { label: "2", items: [{ key: "a", title: "Sprachschule Linde", body: "Deutsch A1: Montag bis Freitag, 9 bis 12 Uhr." }, { key: "b", title: "Sprachschule Rosengarten", body: "Deutsch für Anfänger: Samstag und Sonntag, 10 bis 13 Uhr." }] },
        { label: "3", items: [{ key: "a", title: "Wohnung in der Südstadt", body: "2 Zimmer, Küche, Bad. Miete: 550 Euro im Monat." }, { key: "b", title: "Wohnung am Park", body: "2 Zimmer, Küche, Bad, Balkon. Miete: 850 Euro im Monat." }] },
        { label: "4", items: [{ key: "a", title: "Zahnarzt Dr. Weiß", body: "Montag bis Freitag, 8 bis 12 Uhr." }, { key: "b", title: "Zahnärztin Dr. Sommer", body: "Montag bis Donnerstag, 14 bis 18 Uhr." }] },
        { label: "5", items: [{ key: "a", title: "Radladen Müller", body: "Alte Fahrräder ab 50 Euro. Wir reparieren auch Ihr Rad." }, { key: "b", title: "Fahrrad-Haus", body: "Nur neue Fahrräder! Preise ab 900 Euro." }] },
      ] },
      questions: [
        { id: "1", prompt: "Sie sind in Berlin und möchten heute nach Hamburg fahren. Sie brauchen eine Fahrkarte.", options: ab("Bus und Bahn", "Hotel am Hafen"), answer: "a", explain: "\"Kaufen Sie Ihre Fahrkarte hier.\" The hotel is in Hamburg, but it sells no tickets." },
        { id: "2", prompt: "Sie arbeiten von Montag bis Freitag. Sie möchten Deutsch lernen.", options: ab("Sprachschule Linde", "Sprachschule Rosengarten"), answer: "b", explain: "\"Samstag und Sonntag, 10 bis 13 Uhr\". The other course is on working days." },
        { id: "3", prompt: "Sie suchen eine Wohnung. Sie können 600 Euro im Monat bezahlen.", options: ab("Wohnung in der Südstadt", "Wohnung am Park"), answer: "a", explain: "\"Miete: 550 Euro im Monat\". The other flat costs too much." },
        { id: "4", prompt: "Es ist Mittwoch, 16 Uhr. Sie haben Zahnschmerzen.", options: ab("Dr. Weiß", "Dr. Sommer"), answer: "b", explain: "\"Montag bis Donnerstag, 14 bis 18 Uhr\". Dr. Weiß closes at 12." },
        { id: "5", prompt: "Sie möchten ein Fahrrad kaufen. Es soll billig sein.", options: ab("Radladen Müller", "Fahrrad-Haus"), answer: "a", explain: "\"Alte Fahrräder ab 50 Euro.\" New ones start at 900 euros." },
      ],
      glossary: [{ de: "der Fahrplan", en: "timetable" }, { de: "der Anfänger", en: "beginner" }, { de: "die Miete", en: "rent" }, { de: "reparieren", en: "to repair" }],
    }, LESEN_2[1]],
  },
  {
    slug: "a1-teil-3", number: 3, name: "Signs", german: "Schilder", textType: "Five short signs and notices",
    task: "Read a sign and decide: richtig or falsch?", minutes: 7,
    howItWorks: ["You see 5 short signs, for example on a door or at a station.", "One sentence belongs to each sign. It is richtig or falsch."],
    traps: ["Numbers and dates are often the trap: is the 10th between the 1st and the 14th?", "Look out for heute and morgen."],
    strategy: ["First look where the sign is. That tells you what it is about.", "Then compare the days, times and prices one by one."],
    sets: [{
      slug: "schilder", title: "Doors, shops and stations", topic: "Everyday signs",
      passage: { kind: "notices", groups: [
        { label: "1", items: [{ title: "An der Tür einer Arztpraxis", body: "Die Praxis ist vom 1. bis 14. August geschlossen. Dr. Bauer, Gartenstraße 8, hilft Ihnen gern." }] },
        { label: "2", items: [{ title: "In der Sprachschule", body: "Frau Lang ist krank. Heute ist kein Kurs A1. Der nächste Kurs ist morgen um 9 Uhr in Raum 5." }] },
        { label: "3", items: [{ title: "Im Supermarkt", body: "Nur heute: 1 Kilo Äpfel für 1,50 Euro!" }] },
        { label: "4", items: [{ title: "Am Bahnhof", body: "Der Zug nach Köln fährt heute von Gleis 7 ab, nicht von Gleis 3." }] },
        { label: "5", items: [{ title: "Im Restaurant", body: "Im Restaurant dürfen Sie nicht rauchen. Rauchen können Sie im Garten." }] },
      ] },
      questions: [
        { id: "1", prompt: "Am 10. August können Sie in diese Praxis gehen.", options: RF, answer: "falsch", explain: "\"vom 1. bis 14. August geschlossen\". The 10th is in this time." },
        { id: "2", prompt: "Der Kurs A1 ist heute um 9 Uhr.", options: RF, answer: "falsch", explain: "\"Heute ist kein Kurs A1.\" 9 o'clock is the time for tomorrow." },
        { id: "3", prompt: "Ein Kilo Äpfel kostet heute 1,50 Euro.", options: RF, answer: "richtig", explain: "\"1 Kilo Äpfel für 1,50 Euro\"." },
        { id: "4", prompt: "Sie möchten nach Köln fahren. Sie gehen zu Gleis 7.", options: RF, answer: "richtig", explain: "\"heute von Gleis 7 ab\". Gleis 3 is wrong today." },
        { id: "5", prompt: "Im Garten darf man rauchen.", options: RF, answer: "richtig", explain: "\"Rauchen können Sie im Garten.\" It is only forbidden inside." },
      ],
      glossary: [{ de: "geschlossen", en: "closed" }, { de: "das Gleis", en: "platform" }, { de: "rauchen", en: "to smoke" }, { de: "der Raum", en: "room" }],
    }, LESEN_2[2]],
  },
];

// Schreiben Teil 1: read about a person and complete a form.
export type FormTask = { slug: string; title: string; text: string; form: string; fields: { label: string; value?: string; ok?: string[] }[] };
export const FORMS: FormTask[] = [
  {
    slug: "deutschkurs", title: "A German course for Rita", form: "Sprachschule: Anmeldung",
    text: "Ihre Freundin Rita Thapa möchte einen Deutschkurs machen. Sie ist in Pokhara geboren und kommt aus Nepal. Jetzt wohnt sie in 20095 Hamburg, Seestraße 14. Rita arbeitet am Vormittag als Köchin. Sie kann nur am Abend lernen. Sie spricht noch kein Deutsch.",
    fields: [{ label: "Familienname", value: "Thapa" }, { label: "Vorname", ok: ["Rita"] }, { label: "Geburtsort", ok: ["Pokhara"] }, { label: "Straße, Hausnummer", value: "Seestraße 14" }, { label: "Postleitzahl", ok: ["20095"] }, { label: "Beruf", ok: ["Köchin"] }, { label: "Kurs (Vormittag oder Abend)", ok: ["Abend", "am Abend", "abends"] }],
  },
  {
    slug: "hotel", title: "A hotel for Anil", form: "Hotel am Fluss: Reservierung",
    text: "Ihr Freund Anil Rai macht im August Urlaub in Bremen. Seine Frau und seine zwei Kinder kommen auch mit. Sie kommen am 3. August an und bleiben fünf Nächte. Anil möchte mit Kreditkarte bezahlen. Seine E-Mail-Adresse kennt das Hotel schon.",
    fields: [{ label: "Vorname", value: "Anil" }, { label: "Familienname", ok: ["Rai"] }, { label: "Wie viele Personen?", ok: ["4", "vier", "4 Personen", "vier Personen"] }, { label: "Ankunft", ok: ["3. August", "3.8.", "3.8", "03.08.", "03.08", "am 3. August", "3 August"] }, { label: "Wie viele Nächte?", ok: ["5", "fünf", "5 Nächte", "fünf Nächte"] }, { label: "Bezahlung", ok: ["Kreditkarte", "mit Kreditkarte"] }],
  },
  FORM_2,
];
const tidy = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ").replace(/\.$/, "");
export const formRight = (ok: string[], said: string) => ok.some((x) => tidy(x) === tidy(said));
export const formId = (slug: string) => `a1-formular/${slug}`; // key of the best score
