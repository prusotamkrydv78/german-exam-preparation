// Hören (listening) practice for Goethe-Zertifikat A2.
// All texts are original, written in the style of the exam. Not official Goethe material.
// The recordings are made from these lines by scripts/make-dialogues.py: record again after a change.
import type { Gloss, Question } from "./lesen";
import { HOEREN_A1 } from "./hoeren.a1";

export type Line = ["m" | "w" | "b" | "l", string]; // a man, a woman, Frau Berger or Lena speaks
export type Track = { id: string; lines: Line[] };
export type Pic = { key: string; icon: string; label: string };
export type HoerenQuestion = Question & { track: string; pics?: Pic[] };
export type HoerenSet = {
  slug: string;
  title: string;
  topic: string;
  intro?: string; // the question all items of the part share
  example?: { prompt: string; answer: string };
  pics?: Pic[]; // one set of pictures for all questions (Teil 2)
  tracks: Track[];
  questions: HoerenQuestion[];
  glossary: Gloss[];
};
export type HoerenTeil = { slug: string; number: number; name: string; task: string; plays: 1 | 2; tips: string[]; sets: HoerenSet[] };

const abc = (a: string, b: string, c: string) => [{ key: "a", text: a }, { key: "b", text: b }, { key: "c", text: c }];
const pics = (...p: [string, string][]): Pic[] => p.map(([icon, label], i) => ({ key: "abcdefghi"[i], icon, label }));
const JA_NEIN = [{ key: "ja", text: "Ja" }, { key: "nein", text: "Nein" }];

export const HOEREN: HoerenTeil[] = [
  {
    slug: "teil-1", number: 1, name: "Announcements and messages", task: "5 short recordings, one question each (a, b, c)", plays: 2,
    tips: [
      "All three options are often mentioned. Ask yourself which one answers this question.",
      "\"nicht … sondern\", \"aber\" and \"leider\" change the plan. The answer usually comes after them.",
      "Use the second playing only to check your answer.",
    ],
    sets: [{
      slug: "unterwegs", title: "Station, phone and radio", topic: "Everyday messages",
      tracks: [
        { id: "1", lines: [["w", "Achtung an Gleis vier. Der Regionalzug nach Leipzig fährt heute nicht von Gleis vier ab. Bitte gehen Sie zu Gleis sieben. Der Zug hat außerdem zehn Minuten Verspätung. An Gleis vier hält jetzt der Zug nach Dresden."]] },
        { id: "2", lines: [["m", "Hallo Tobias, hier ist Jonas. Wir wollen heute Abend ja zusammen kochen. Das Gemüse habe ich gestern schon gekauft, und Getränke habe ich auch zu Hause. Aber ich habe kein Brot mehr. Kannst du bitte noch zum Bäcker gehen? Er hat bis achtzehn Uhr offen. Bis später!"]] },
        { id: "3", lines: [["m", "Guten Tag, Frau Lorenz, hier spricht Becker von der Firma Haustechnik. Ich wollte heute Nachmittag Ihre Waschmaschine reparieren. Leider ist unser Auto kaputt, und ich kann heute nicht kommen. Am Donnerstag um neun Uhr habe ich Zeit. Passt Ihnen das? Am Freitag bin ich leider nicht da. Rufen Sie mich bitte zurück. Auf Wiederhören."]] },
        { id: "4", lines: [["m", "Und nun das Wetter für morgen. Im Norden ist es den ganzen Tag windig, und es regnet immer wieder. Im Osten bleibt es trocken, aber es ist bewölkt. Richtig schön wird es nur im Süden. Dort scheint die Sonne, und es wird bis zu fünfundzwanzig Grad warm."]] },
        { id: "5", lines: [["m", "Hier ist Radio Stadtwelle. Am Samstag gibt es im Stadtpark ein großes Konzert. Karten kann man nicht mehr kaufen, sie sind alle weg. Aber wir haben noch zwei Karten für Sie! Schreiben Sie uns bis Freitag eine E-Mail mit Ihrem Lieblingslied. Bitte rufen Sie uns nicht an."]] },
      ],
      questions: [
        { id: "1", track: "1", prompt: "Wo fährt der Zug nach Leipzig ab?", options: abc("Von Gleis 4.", "Von Gleis 7.", "Von Gleis 10."), answer: "b", explain: "\"Bitte gehen Sie zu Gleis sieben.\" Gleis 4 was the old platform, and ten is only the delay in minutes." },
        { id: "2", track: "2", prompt: "Was soll Tobias mitbringen?", options: abc("Gemüse.", "Getränke.", "Brot."), answer: "c", explain: "\"Aber ich habe kein Brot mehr.\" He has bought the vegetables already, and the drinks are at home." },
        { id: "3", track: "3", prompt: "Wann möchte Herr Becker kommen?", options: abc("Heute Nachmittag.", "Am Donnerstag.", "Am Freitag."), answer: "b", explain: "\"Am Donnerstag um neun Uhr habe ich Zeit.\" Today was the old plan, and on Friday he is not there." },
        { id: "4", track: "4", prompt: "Wie wird das Wetter morgen im Osten?", options: abc("Es regnet.", "Es ist sonnig.", "Es gibt Wolken."), answer: "c", explain: "\"Im Osten bleibt es trocken, aber es ist bewölkt.\" Rain is for the north and sun for the south." },
        { id: "5", track: "5", prompt: "Was sollen die Hörer tun?", options: abc("Eine E-Mail schreiben.", "Karten kaufen.", "Im Radio anrufen."), answer: "a", explain: "\"Schreiben Sie uns bis Freitag eine E-Mail\". The tickets are sold out, and the station does not want calls." },
      ],
      glossary: [{ de: "das Gleis", en: "platform" }, { de: "die Verspätung", en: "delay" }, { de: "bewölkt", en: "cloudy" }, { de: "offen haben", en: "to be open" }, { de: "zurückrufen", en: "to call back" }],
    }],
  },
  {
    slug: "teil-2", number: 2, name: "One long conversation", task: "Match 5 days to pictures. Three pictures are left over", plays: 1,
    tips: [
      "You hear it only once. Before it starts, say in German what each picture shows.",
      "The first idea is often wrong: \"Das wollte ich eigentlich, aber …\". Wait for the final plan.",
      "The days come in order. If you miss one, let it go and listen for the next day.",
    ],
    sets: [{
      slug: "urlaub-zu-hause", title: "A week off at home", topic: "Free time",
      intro: "Was macht Lukas in seinem Urlaub?",
      example: { prompt: "Montag", answer: "e" },
      pics: pics(["Clapperboard", "Kino"], ["Bike", "Radtour"], ["Truck", "Umzug"], ["Waves", "Schwimmbad"], ["BrushCleaning", "Wohnung aufräumen"], ["CookingPot", "Kochen"], ["Cake", "Geburtstag"], ["Palette", "Museum"], ["Goal", "Fußball"]),
      tracks: [{ id: "1", lines: [
        ["w", "Hallo Lukas! Du hast nächste Woche Urlaub, oder? Fährst du weg?"],
        ["m", "Nein, ich bleibe zu Hause. Aber ich habe für jeden Tag einen Plan. Am Montag räume ich zuerst meine Wohnung auf."],
        ["w", "Und am Dienstag? Gehst du ins Schwimmbad?"],
        ["m", "Das wollte ich eigentlich, aber das Schwimmbad ist im Moment geschlossen. Also gehe ich am Dienstag ins Museum. Da gibt es eine neue Ausstellung."],
        ["w", "Schön! Am Mittwoch können wir doch zusammen ins Kino gehen."],
        ["m", "Am Mittwoch kann ich leider nicht. Meine Oma wird achtzig, und wir feiern alle zusammen ihren Geburtstag."],
        ["w", "Ach, wie nett. Und was machst du am Donnerstag?"],
        ["m", "Am Donnerstag soll die Sonne scheinen. Da fahre ich mit dem Fahrrad am Fluss entlang, den ganzen Tag."],
        ["w", "Super. Und am Freitag spielst du Fußball, wie immer?"],
        ["m", "Nein, diese Woche nicht. Unser Trainer ist krank. Am Freitag koche ich für meine Freunde. Willst du auch kommen?"],
        ["w", "Ja, gern! Und am Samstag schläfst du dann lange?"],
        ["m", "Leider nein. Am Samstag muss ich früh aufstehen. Meine Schwester zieht um, und ich helfe ihr mit den Möbeln."],
        ["w", "Na, dann viel Spaß im Urlaub!"],
      ] }],
      questions: [
        { id: "6", track: "1", prompt: "Dienstag", options: [], answer: "h", explain: "\"Also gehe ich am Dienstag ins Museum.\" The swimming pool was the first plan, but it is closed." },
        { id: "7", track: "1", prompt: "Mittwoch", options: [], answer: "g", explain: "\"wir feiern alle zusammen ihren Geburtstag\". The cinema is only her idea, and he can't come." },
        { id: "8", track: "1", prompt: "Donnerstag", options: [], answer: "b", explain: "\"Da fahre ich mit dem Fahrrad am Fluss entlang\"." },
        { id: "9", track: "1", prompt: "Freitag", options: [], answer: "f", explain: "\"Am Freitag koche ich für meine Freunde.\" There is no football this week, because the trainer is ill." },
        { id: "10", track: "1", prompt: "Samstag", options: [], answer: "c", explain: "\"Meine Schwester zieht um, und ich helfe ihr mit den Möbeln.\"" },
      ],
      glossary: [{ de: "aufräumen", en: "to tidy up" }, { de: "geschlossen", en: "closed" }, { de: "die Ausstellung", en: "exhibition" }, { de: "umziehen", en: "to move house" }],
    }],
  },
  {
    slug: "teil-3", number: 3, name: "Short dialogues with pictures", task: "5 dialogues, one question each with three pictures", plays: 1,
    tips: [
      "You hear each dialogue only once, so read the question and look at the pictures first.",
      "All three pictures are mentioned. Cross out the ones that are too expensive, already done or not true.",
      "Look at the time in the question: today, yesterday or tomorrow?",
    ],
    sets: [{
      slug: "kurze-gespraeche", title: "Shop, work and home", topic: "Everyday life",
      tracks: [
        { id: "1", lines: [
          ["m", "Guten Tag, ich suche ein Geschenk für meine Tochter. Was kostet diese Uhr?"], ["w", "Neunzig Euro."],
          ["m", "Oh, das ist mir zu teuer. Und dieses Buch?"], ["w", "Fünfzehn Euro. Das lesen im Moment alle."],
          ["m", "Ach so, das hat sie schon. Aber sie hört so gern Musik. Dann nehme ich die Kopfhörer hier."], ["w", "Sehr gern."] ] },
        { id: "2", lines: [
          ["m", "Guten Morgen, Nadine! Bist du heute wieder mit dem Fahrrad gekommen?"], ["w", "Nein, das steht zu Hause. Ich wollte den Bus nehmen, aber der war schon weg."],
          ["m", "Und dann?"], ["w", "Dann bin ich zu Fuß gegangen. Das waren nur zwanzig Minuten."] ] },
        { id: "3", lines: [
          ["w", "Hausverwaltung Schulz, guten Tag."], ["m", "Guten Tag, hier ist Weber aus dem dritten Stock. In meiner Wohnung ist es so kalt."],
          ["w", "Ist die Heizung kaputt?"], ["m", "Nein, die Heizung ist an. Aber die Balkontür geht nicht mehr zu."],
          ["w", "Gut, ich schicke Ihnen jemanden. Und die Lampe im Flur?"], ["m", "Die ist schon repariert, danke."] ] },
        { id: "4", lines: [
          ["m", "Der Film fängt um acht an. Treffen wir uns direkt vor dem Kino?"], ["w", "Da sind immer so viele Leute. Wollen wir vorher noch ins Café gehen?"],
          ["m", "Dafür habe ich leider keine Zeit, ich arbeite bis sieben. Aber du kommst doch mit dem Zug. Ich hole dich am Bahnhof ab."], ["w", "Gute Idee. Dann bis Viertel vor acht!"] ] },
        { id: "5", lines: [
          ["w", "Hallo Herr Keller, kommen Sie heute Abend nicht zum Kurs?"], ["m", "Nein, leider nicht."],
          ["w", "Müssen Sie wieder so lange arbeiten?"], ["m", "Nein, heute habe ich frei."],
          ["w", "Sind Sie krank?"], ["m", "Nein, mir geht es gut. Aber mein Auto ist in der Werkstatt, und am Abend fährt hier kein Bus."] ] },
      ],
      questions: [
        { id: "11", track: "1", prompt: "Was kauft der Mann?", options: [], pics: pics(["Watch", "Uhr"], ["Book", "Buch"], ["Headphones", "Kopfhörer"]), answer: "c", explain: "\"Dann nehme ich die Kopfhörer hier.\" The watch is too expensive, and she has the book already." },
        { id: "12", track: "2", prompt: "Wie ist die Frau heute zur Arbeit gekommen?", options: [], pics: pics(["Footprints", "zu Fuß"], ["Bike", "Fahrrad"], ["Bus", "Bus"]), answer: "a", explain: "\"Dann bin ich zu Fuß gegangen.\" She wanted to take the bus, but it had left." },
        { id: "13", track: "3", prompt: "Was ist kaputt?", options: [], pics: pics(["Heater", "Heizung"], ["DoorOpen", "Tür"], ["Lamp", "Lampe"]), answer: "b", explain: "\"Aber die Balkontür geht nicht mehr zu.\" The heating works, and the lamp has been repaired." },
        { id: "14", track: "4", prompt: "Wo treffen sich die beiden?", options: [], pics: pics(["Clapperboard", "Kino"], ["Coffee", "Café"], ["TrainFront", "Bahnhof"]), answer: "c", explain: "\"Ich hole dich am Bahnhof ab.\" The cinema is too crowded, and there is no time for a café." },
        { id: "15", track: "5", prompt: "Warum kommt der Mann nicht zum Kurs?", options: [], pics: pics(["Car", "Auto"], ["Thermometer", "krank"], ["Briefcase", "Arbeit"]), answer: "a", explain: "\"Aber mein Auto ist in der Werkstatt\". He is not ill, and he has the day off." },
      ],
      glossary: [{ de: "der Kopfhörer", en: "headphones" }, { de: "die Hausverwaltung", en: "property management" }, { de: "zugehen", en: "to close" }, { de: "die Werkstatt", en: "garage, workshop" }, { de: "frei haben", en: "to have the day off" }],
    }],
  },
  {
    slug: "teil-4", number: 4, name: "Radio interview", task: "5 statements: Ja or Nein", plays: 2,
    tips: [
      "The statements follow the order of the interview.",
      "A wish is not a fact: \"ich möchte gern\", \"später\" and \"noch nicht\" usually mean Nein.",
      "Watch who does it, and small words such as nie, immer and nur.",
    ],
    sets: [{
      slug: "kochschule", title: "A cooking school in Bremen", topic: "People and work",
      tracks: [{ id: "1", lines: [
        ["m", "Guten Morgen, liebe Hörerinnen und Hörer. Heute ist Sunita Gurung bei uns. Frau Gurung, Sie kommen aus Nepal und haben in Bremen eine Kochschule. Wie lange leben Sie schon hier?"],
        ["w", "Seit zwölf Jahren. Am Anfang war es nicht leicht. Ich kannte hier niemanden, und das Wetter war immer grau."],
        ["m", "Haben Sie in Nepal schon als Köchin gearbeitet?"],
        ["w", "Nein, nie. Ich habe in Kathmandu in einem Büro gearbeitet. Bei uns zu Hause hat immer mein Vater gekocht. Er hat mir alles gezeigt."],
        ["m", "Und wie hat das dann mit der Kochschule angefangen?"],
        ["w", "Meine Nachbarin wollte nepalesisch kochen lernen. Also haben wir zusammen gekocht. Dann sind ihre Freundinnen gekommen, und nach einem Jahr war meine Küche zu klein."],
        ["m", "Wie viele Kurse geben Sie heute?"],
        ["w", "Drei pro Woche, von Montag bis Freitag, immer am Abend. Samstag und Sonntag sind nur für meine Familie. Das ist mir wichtig, denn ich habe zwei kleine Kinder."],
        ["m", "Haben Sie noch einen großen Wunsch?"],
        ["w", "Ja! Ich möchte gern ein Kochbuch schreiben. Angefangen habe ich noch nicht, aber ich habe schon viele Ideen."],
        ["m", "Dann viel Erfolg, und vielen Dank für das Gespräch."],
      ] }],
      questions: [
        { id: "16", track: "1", prompt: "Der Anfang in Deutschland war für Frau Gurung schwierig.", options: JA_NEIN, answer: "ja", explain: "\"Am Anfang war es nicht leicht.\" Nicht leicht means the same as schwierig." },
        { id: "17", track: "1", prompt: "In Nepal war sie Köchin.", options: JA_NEIN, answer: "nein", explain: "\"Ich habe in Kathmandu in einem Büro gearbeitet.\"" },
        { id: "18", track: "1", prompt: "Sie hat von ihrem Vater kochen gelernt.", options: JA_NEIN, answer: "ja", explain: "\"Er hat mir alles gezeigt.\" Er is her father, who always cooked at home." },
        { id: "19", track: "1", prompt: "Sie gibt auch am Wochenende Kurse.", options: JA_NEIN, answer: "nein", explain: "\"Samstag und Sonntag sind nur für meine Familie.\"" },
        { id: "20", track: "1", prompt: "Sie hat schon ein Kochbuch geschrieben.", options: JA_NEIN, answer: "nein", explain: "\"Angefangen habe ich noch nicht\". The book is only a wish." },
      ],
      glossary: [{ de: "die Kochschule", en: "cooking school" }, { de: "niemand", en: "nobody" }, { de: "zeigen", en: "to show" }, { de: "der Wunsch", en: "wish" }],
    }],
  },
];

const ALL = [...HOEREN, ...HOEREN_A1];
export const hoerenId = (teil: string, set: string) => `hoeren/${teil}/${set}`; // key of the best score
export const trackKey = (teil: string, set: string, track: string) => `h/${set}-${teil.slice(-1)}-${track}`;
export const HOEREN_DIALOGUES: Record<string, Line[]> = Object.fromEntries(ALL.flatMap((t) => t.sets.flatMap((s) => s.tracks.map((x) => [trackKey(t.slug, s.slug, x.id), x.lines]))));
export const getHoeren = (teil: string, set: string) => {
  const t = ALL.find((x) => x.slug === teil), s = t?.sets.find((x) => x.slug === set);
  return t && s ? { teil: t, set: s } : undefined;
};
