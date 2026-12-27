// Hören (listening) for "Start Deutsch 1", the Goethe exam for A1: 3 Teile, 15 questions, about 20 minutes.
// All texts are original, written in the style of the exam. Not official Goethe material.
// The recordings are made from these lines by scripts/make-dialogues.py: record again after a change.
import type { HoerenTeil, Pic } from "./hoeren";
import { HOEREN_2 } from "./a1.set2";

const abc = (a: string, b: string, c: string) => [{ key: "a", text: a }, { key: "b", text: b }, { key: "c", text: c }];
const pics = (...p: [string, string][]): Pic[] => p.map(([icon, label], i) => ({ key: "abc"[i], icon, label }));
const RF = [{ key: "richtig", text: "Richtig" }, { key: "falsch", text: "Falsch" }];

export const HOEREN_A1: HoerenTeil[] = [
  {
    slug: "a1-teil-1", number: 1, name: "Short conversations", task: "6 short dialogues, one question each (a, b, c)", plays: 2,
    tips: ["Read the question and the three answers before you press play.", "You often hear more than one answer. The last one is usually the right one.", "Use the second playing to check."],
    sets: [{
      slug: "a1-im-alltag", title: "Shop, doctor and street", topic: "Everyday life",
      tracks: [
        { id: "1", lines: [["m", "Entschuldigung, was kostet dieser Pullover?"], ["w", "Der blaue Pullover kostet dreißig Euro. Der rote kostet heute nur zwanzig Euro."], ["m", "Gut, dann nehme ich den roten."]] },
        { id: "2", lines: [["m", "Praxis Doktor Weiß, guten Tag."], ["w", "Guten Tag, hier ist Berger. Ich brauche einen Termin."], ["m", "Können Sie am Dienstag um zehn Uhr kommen?"], ["w", "Nein, am Dienstag arbeite ich. Geht es am Mittwoch?"], ["m", "Ja, am Mittwoch um elf Uhr."]] },
        { id: "3", lines: [["w", "Fahren Sie mit dem Auto zur Arbeit?"], ["m", "Nein, mein Auto ist kaputt."], ["w", "Dann fahren Sie mit dem Bus?"], ["m", "Nein, der Bus ist immer so voll. Ich fahre mit dem Fahrrad."]] },
        { id: "4", lines: [["m", "Möchten Sie einen Kaffee?"], ["w", "Nein, danke. Kaffee trinke ich nur am Morgen."], ["m", "Ich habe auch Milch und Wasser."], ["w", "Dann nehme ich ein Wasser, bitte."]] },
        { id: "5", lines: [["w", "Entschuldigung, wo ist hier die Apotheke? Neben der Bank?"], ["m", "Nein. Gehen Sie bis zur Ampel, dann links. Die Apotheke ist neben der Post."], ["w", "Vielen Dank!"]] },
        { id: "6", lines: [["w", "Tom, spielst du am Samstag Fußball?"], ["m", "Nein, am Samstag hat mein Bruder Geburtstag. Wir machen eine Party."], ["w", "Schön! Und am Sonntag? Ich gehe schwimmen."], ["m", "Am Sonntag schlafe ich lange."]] },
      ],
      questions: [
        { id: "1", track: "1", prompt: "Was kostet der rote Pullover?", options: abc("13 Euro.", "20 Euro.", "30 Euro."), answer: "b", explain: "\"Der rote kostet heute nur zwanzig Euro.\" Thirty euros is the price of the blue one." },
        { id: "2", track: "2", prompt: "Wann hat Frau Berger einen Termin?", options: abc("Am Dienstag um 10 Uhr.", "Am Mittwoch um 10 Uhr.", "Am Mittwoch um 11 Uhr."), answer: "c", explain: "\"Ja, am Mittwoch um elf Uhr.\" On Tuesday she works." },
        { id: "3", track: "3", prompt: "Wie fährt der Mann zur Arbeit?", options: [], pics: pics(["Car", "Auto"], ["Bus", "Bus"], ["Bike", "Fahrrad"]), answer: "c", explain: "\"Ich fahre mit dem Fahrrad.\" The car is broken and the bus is too full." },
        { id: "4", track: "4", prompt: "Was trinkt die Frau?", options: [], pics: pics(["Coffee", "Kaffee"], ["GlassWater", "Wasser"], ["Milk", "Milch"]), answer: "b", explain: "\"Dann nehme ich ein Wasser, bitte.\"" },
        { id: "5", track: "5", prompt: "Wo ist die Apotheke?", options: abc("Neben der Post.", "Neben der Bank.", "Neben dem Bahnhof."), answer: "a", explain: "\"Die Apotheke ist neben der Post.\" The bank was only her question, and he says nein." },
        { id: "6", track: "6", prompt: "Was macht Tom am Samstag?", options: [], pics: pics(["Goal", "Fußball"], ["Waves", "schwimmen"], ["Cake", "Geburtstag"]), answer: "c", explain: "\"am Samstag hat mein Bruder Geburtstag\". Swimming is what she does on Sunday." },
      ],
      glossary: [{ de: "der Pullover", en: "jumper" }, { de: "der Termin", en: "appointment" }, { de: "kaputt", en: "broken" }, { de: "voll", en: "full" }, { de: "die Ampel", en: "traffic lights" }],
    }, HOEREN_2[0]],
  },
  {
    slug: "a1-teil-2", number: 2, name: "Announcements", task: "4 announcements: richtig or falsch", plays: 1,
    tips: ["You hear these only once, so read the sentence first.", "Listen for the one fact in the sentence: a time, a place or a price.", "If you miss it, guess and go on."],
    sets: [{
      slug: "a1-durchsagen", title: "Supermarket, station and museum", topic: "Public places",
      tracks: [
        { id: "7", lines: [["w", "Liebe Kundinnen und Kunden! Heute sind unsere Bananen sehr billig. Ein Kilo kostet nur einen Euro. Sie finden das Obst neben der Kasse."]] },
        { id: "8", lines: [["m", "Achtung an Gleis zwei. Der Zug nach München hat zwanzig Minuten Verspätung. Er kommt um elf Uhr zehn."]] },
        { id: "9", lines: [["m", "Meine Damen und Herren, unser Museum schließt in zehn Minuten. Bitte gehen Sie jetzt zum Ausgang. Morgen öffnen wir wieder um neun Uhr."]] },
        { id: "10", lines: [["m", "Frau Kaya aus Berlin, bitte kommen Sie zur Information. Ihre Tochter wartet hier auf Sie."]] },
      ],
      questions: [
        { id: "7", track: "7", prompt: "Die Bananen sind heute billig.", options: RF, answer: "richtig", explain: "\"Heute sind unsere Bananen sehr billig.\"" },
        { id: "8", track: "8", prompt: "Der Zug nach München ist pünktlich.", options: RF, answer: "falsch", explain: "\"Der Zug nach München hat zwanzig Minuten Verspätung.\" Verspätung means that it is late." },
        { id: "9", track: "9", prompt: "Morgen ist das Museum geschlossen.", options: RF, answer: "falsch", explain: "\"Morgen öffnen wir wieder um neun Uhr.\" It only closes now, for the evening." },
        { id: "10", track: "10", prompt: "Frau Kaya soll zur Information kommen.", options: RF, answer: "richtig", explain: "\"bitte kommen Sie zur Information\"." },
      ],
      glossary: [{ de: "die Kasse", en: "checkout" }, { de: "die Verspätung", en: "delay" }, { de: "der Ausgang", en: "exit" }, { de: "schließen", en: "to close" }],
    }, HOEREN_2[1]],
  },
  {
    slug: "a1-teil-3", number: 3, name: "Phone messages", task: "5 messages, one question each (a, b, c)", plays: 2,
    tips: ["The question tells you what to listen for: Wann? Was? Warum?", "\"nicht am Montag, sondern am Donnerstag\": the part after sondern is right.", "Write numbers down while you listen."],
    sets: [{
      slug: "a1-nachrichten", title: "Five messages", topic: "On the phone",
      tracks: [
        { id: "11", lines: [["m", "Hallo Nina, hier ist Paul. Der Film beginnt um acht Uhr. Wir treffen uns um halb acht vor dem Kino. Bis später!"]] },
        { id: "12", lines: [["m", "Guten Tag, Frau Rai. Hier ist die Praxis Doktor Weber. Ihr Termin ist nicht am Montag, sondern am Donnerstag um neun Uhr. Auf Wiederhören."]] },
        { id: "13", lines: [["m", "Hallo Maya, ich bin im Supermarkt. Brot und Milch habe ich schon. Haben wir noch Eier? Bitte ruf mich an!"]] },
        { id: "14", lines: [["m", "Guten Morgen, Frau Berger. Hier ist Suman. Ich komme heute später zum Kurs. Ich bin nicht krank, aber mein Bus kommt nicht."]] },
        { id: "15", lines: [["m", "Guten Tag, hier ist das Möbelhaus Lang. Ihr neuer Tisch ist da. Bitte rufen Sie uns an. Unsere Nummer ist vier, sieben, zwei, eins, acht."]] },
      ],
      questions: [
        { id: "11", track: "11", prompt: "Wann treffen sich Nina und Paul?", options: abc("Um sieben Uhr.", "Um halb acht.", "Um acht Uhr."), answer: "b", explain: "\"Wir treffen uns um halb acht vor dem Kino.\" The film starts at eight. Halb acht is 7:30." },
        { id: "12", track: "12", prompt: "Wann ist der Termin?", options: abc("Am Montag.", "Am Dienstag.", "Am Donnerstag."), answer: "c", explain: "\"nicht am Montag, sondern am Donnerstag um neun Uhr\"." },
        { id: "13", track: "13", prompt: "Was soll Maya tun?", options: abc("Brot kaufen.", "Anrufen.", "In den Supermarkt kommen."), answer: "b", explain: "\"Bitte ruf mich an!\" He is in the supermarket himself and has the bread." },
        { id: "14", track: "14", prompt: "Warum kommt Suman später?", options: abc("Sein Bus kommt nicht.", "Er ist krank.", "Er muss arbeiten."), answer: "a", explain: "\"Ich bin nicht krank, aber mein Bus kommt nicht.\"" },
        { id: "15", track: "15", prompt: "Wie ist die Telefonnummer?", options: abc("4 7 2 1 8", "4 7 2 8 1", "7 4 2 1 8"), answer: "a", explain: "\"Unsere Nummer ist vier, sieben, zwei, eins, acht.\"" },
      ],
      glossary: [{ de: "halb acht", en: "half past seven" }, { de: "die Praxis", en: "doctor's surgery" }, { de: "das Ei, die Eier", en: "egg, eggs" }, { de: "anrufen", en: "to call" }, { de: "das Möbelhaus", en: "furniture shop" }],
    }, HOEREN_2[2]],
  },
];
