// Lesen (reading) content for Goethe-Zertifikat A2 practice.
// All texts are original, written in the style of the exam. Not official Goethe material.

import { TEILE_A1 } from "./lesen.a1";

export type Option = { key: string; text: string };
export type Question = {
  id: string;
  prompt: string;
  options: Option[];
  answer: string;
  explain: string; // why the answer is right, and which trap the others are
};
export type Gloss = { de: string; en: string };

export type Passage =
  | { kind: "article"; headline: string; paragraphs: string[] }
  | { kind: "directory"; title: string; floors: { floor: string; items: string[] }[] }
  | { kind: "email"; from: string; subject: string; paragraphs: string[] }
  | { kind: "ads"; ads: { key: string; title: string; body: string }[] }
  | { kind: "notices"; groups: { label: string; items: { key?: string; title: string; body: string }[] }[] }; // A1: letters, pairs of ads, signs

export type PracticeSet = {
  slug: string;
  title: string;
  topic: string;
  passage: Passage;
  questions: Question[];
  glossary: Gloss[];
};

export type Teil = {
  slug: string;
  number: number;
  name: string;
  german: string;
  textType: string;
  task: string;
  minutes: number;
  howItWorks: string[];
  traps: string[];
  strategy: string[];
  sets: PracticeSet[];
};

const abc = (a: string, b: string, c: string): Option[] => [
  { key: "a", text: a },
  { key: "b", text: b },
  { key: "c", text: c },
];

export const LESEN_OVERVIEW = {
  minutes: 30,
  items: 20,
  points: 25,
  facts: [
    { label: "Time", value: "30 minutes" },
    { label: "Parts", value: "4 Teile" },
    { label: "Questions", value: "20 (5 per Teil)" },
    { label: "Score", value: "20 raw → 25 points" },
  ],
  rules: [
    "Write your answers on the answer sheet (Antwortbogen). Only the sheet is scored.",
    "Each correct answer = 1 point. Wrong answers don't cost points, so never leave a blank.",
    "No dictionary, no phone.",
    "Lesen, Hören and Schreiben together must reach at least 45 of 75 points.",
  ],
  bigIdea:
    "The right answer almost never copies the text word for word. It says the same thing in other words. An option that repeats exact words from the text is often a trap.",
};

export const TEILE: Teil[] = [
  {
    slug: "teil-1",
    number: 1,
    name: "Newspaper article",
    german: "Zeitungsartikel",
    textType: "A short newspaper or magazine article, about 200 words",
    task: "5 multiple-choice questions (a, b, c)",
    minutes: 8,
    howItWorks: [
      "The article is often a portrait of a person (their job, their life story) or a short report with quotes.",
      "The 5 questions follow the order of the text: question 1 is near the start, question 5 near the end.",
      "Each question starts a sentence, and you choose the ending that matches the text.",
    ],
    traps: [
      "Time order: \"zuerst\", \"danach\", \"früher\", \"jetzt\". An option can be true, but for a different time.",
      "Something the person wanted but didn't do (\"eigentlich wollte er …, aber …\").",
      "Something the person rejects (\"Ein zweites Restaurant möchte er nicht\").",
      "Words copied from the text but with a different meaning.",
    ],
    strategy: [
      "Read the headline and the first sentence to know the topic.",
      "Read question 1, find the matching part of the text, answer, then move on.",
      "Underline time words and \"aber\": the answer often comes right after them.",
    ],
    sets: [
      {
        slug: "momos-in-berlin",
        title: "From hobby to restaurant",
        topic: "Work & life story",
        passage: {
          kind: "article",
          headline: "Vom Hobby zum eigenen Restaurant",
          paragraphs: [
            "Als Kind hat Anil Gurung oft mit seiner Großmutter in Pokhara gekocht. „Sie hat mir gezeigt, wie man Momos macht. Das war für mich das schönste Spiel“, sagt der 34-Jährige. Nach der Schule wollte er eigentlich Ingenieur werden und hat zwei Jahre in Kathmandu studiert. Aber das Studium hat ihm nicht gefallen.",
            "2014 ist er nach Deutschland gekommen. Zuerst hat er in München in der Küche eines Hotels gearbeitet. Dort hat er viel über die deutsche Küche gelernt. Danach ist er nach Hamburg gegangen und hat eine Ausbildung als Koch gemacht.",
            "Vor drei Jahren hat Anil dann sein eigenes kleines Restaurant in Berlin eröffnet. Es hat nur zwölf Tische, und am Wochenende muss man immer reservieren. Die meisten Gäste sind Deutsche. „Viele haben noch nie nepalesisch gegessen. Ich erkläre ihnen gern die Gerichte“, erzählt er.",
            "Ein zweites Restaurant möchte Anil nicht eröffnen. „Dann habe ich keine Zeit mehr für meine Familie.“ Lieber möchte er Kochkurse anbieten. Ab März gibt es jeden Monat einen Kurs. Dort lernen die Teilnehmer, wie man Momos selbst macht – genau wie damals bei seiner Großmutter.",
          ],
        },
        questions: [
          {
            id: "1",
            prompt: "Als Kind hat Anil …",
            options: abc("in einem Restaurant gearbeitet.", "mit seiner Großmutter gekocht.", "Ingenieur werden wollen."),
            answer: "b",
            explain: "\"Als Kind hat Anil … mit seiner Großmutter gekocht.\" Option c is a time trap: he wanted to be an engineer after school, not as a child.",
          },
          {
            id: "2",
            prompt: "In Kathmandu hat Anil …",
            options: abc("als Koch gearbeitet.", "studiert.", "seine Frau kennengelernt."),
            answer: "b",
            explain: "\"… hat zwei Jahre in Kathmandu studiert.\" He didn't like it, but he did study there.",
          },
          {
            id: "3",
            prompt: "In München …",
            options: abc("hat Anil eine Ausbildung gemacht.", "hat Anil in einer Hotelküche gearbeitet.", "hat Anil sein erstes Restaurant eröffnet."),
            answer: "b",
            explain: "\"Zuerst hat er in München in der Küche eines Hotels gearbeitet.\" The Ausbildung (a) was later, in Hamburg. The restaurant (c) is in Berlin.",
          },
          {
            id: "4",
            prompt: "Das Restaurant in Berlin …",
            options: abc("ist sehr groß.", "hat vor allem deutsche Gäste.", "ist am Wochenende geschlossen."),
            answer: "b",
            explain: "\"Die meisten Gäste sind Deutsche\" = vor allem deutsche Gäste (same meaning, different words). Option c copies \"am Wochenende\", but the text says you must book then, not that it is closed.",
          },
          {
            id: "5",
            prompt: "In Zukunft möchte Anil …",
            options: abc("ein zweites Restaurant eröffnen.", "mehr Zeit im Restaurant verbringen.", "Kochkurse anbieten."),
            answer: "c",
            explain: "\"Lieber möchte er Kochkurse anbieten.\" Option a is the classic trap: the text mentions a second restaurant, but he says he does NOT want one.",
          },
        ],
        glossary: [
          { de: "eigentlich", en: "actually (a plan that changed)" },
          { de: "das Studium", en: "university studies" },
          { de: "die Ausbildung", en: "vocational training" },
          { de: "der Koch", en: "cook, chef" },
          { de: "eröffnen", en: "to open (a business)" },
          { de: "reservieren", en: "to book (a table)" },
          { de: "das Gericht", en: "dish (food)" },
          { de: "anbieten", en: "to offer" },
          { de: "der Teilnehmer", en: "participant" },
          { de: "damals", en: "back then" },
        ],
      },
      {
        slug: "fahrrad-statt-auto",
        title: "Bike instead of car",
        topic: "Work & transport",
        passage: {
          kind: "article",
          headline: "Fahrrad statt Auto",
          paragraphs: [
            "In der Firma „Becker Software“ in Leipzig fahren seit einem Jahr viele Mitarbeiter mit dem Fahrrad zur Arbeit. Die Idee hatte Chefin Maria Becker. „Früher sind fast alle mit dem Auto gekommen. Wir hatten nie genug Parkplätze“, erzählt sie.",
            "Jetzt bekommt jeder Mitarbeiter ein Fahrrad von der Firma. Er muss es nicht kaufen, er bezahlt nur 10 Euro im Monat. Wer mehr als 15 Kilometer fährt, bekommt ein E-Bike. Im Keller gibt es außerdem Duschen und einen Raum für die Fahrräder.",
            "Nicht alle waren am Anfang begeistert. Thomas Wolf, 52, wohnt 20 Kilometer von der Firma entfernt. „Ich habe zuerst gedacht: Das ist viel zu weit. Aber mit dem E-Bike ist es ganz leicht. Ich brauche nur zehn Minuten länger als mit dem Auto.“",
            "Im Winter, wenn es schneit, fahren aber viele wieder mit dem Bus. Das findet Frau Becker in Ordnung. „Niemand muss mit dem Fahrrad fahren. Aber wir haben jetzt weniger Kranke in der Firma. Das ist für uns alle gut.“",
          ],
        },
        questions: [
          {
            id: "1",
            prompt: "Frau Becker hatte die Idee, weil …",
            options: abc("die Mitarbeiter oft krank waren.", "es zu wenig Parkplätze gab.", "die Firma Geld sparen wollte."),
            answer: "b",
            explain: "\"Wir hatten nie genug Parkplätze\" = zu wenig Parkplätze. Option a is a trap: fewer sick people is a result at the end, not the reason.",
          },
          {
            id: "2",
            prompt: "Die Mitarbeiter …",
            options: abc("müssen das Fahrrad kaufen.", "bezahlen jeden Monat einen kleinen Betrag.", "bekommen alle ein E-Bike."),
            answer: "b",
            explain: "\"Er bezahlt nur 10 Euro im Monat\" = a small amount each month. Option c is wrong: only people who ride more than 15 km get an E-Bike.",
          },
          {
            id: "3",
            prompt: "Im Keller kann man …",
            options: abc("Fahrräder reparieren.", "sich waschen.", "Fahrräder kaufen."),
            answer: "b",
            explain: "\"Duschen\" (showers) → you can wash yourself = sich waschen. The text never says repair or buy.",
          },
          {
            id: "4",
            prompt: "Thomas Wolf …",
            options: abc("ist mit dem Fahrrad schneller als mit dem Auto.", "hat zuerst gedacht, der Weg ist zu weit.", "wohnt nicht weit von der Firma."),
            answer: "b",
            explain: "\"Ich habe zuerst gedacht: Das ist viel zu weit.\" Option a is the opposite: he needs 10 minutes longer. He lives 20 km away, so c is wrong.",
          },
          {
            id: "5",
            prompt: "Im Winter …",
            options: abc("müssen alle mit dem Fahrrad fahren.", "nehmen viele den Bus.", "ist die Firma geschlossen."),
            answer: "b",
            explain: "\"Im Winter … fahren viele wieder mit dem Bus\" = nehmen viele den Bus. \"Niemand muss\" means nobody has to, so a is wrong.",
          },
        ],
        glossary: [
          { de: "statt", en: "instead of" },
          { de: "der Mitarbeiter", en: "employee" },
          { de: "der Parkplatz", en: "parking space" },
          { de: "der Keller", en: "basement" },
          { de: "die Dusche", en: "shower" },
          { de: "begeistert", en: "enthusiastic" },
          { de: "entfernt", en: "away (distance)" },
          { de: "niemand", en: "nobody" },
          { de: "in Ordnung", en: "OK, fine" },
        ],
      },
    ],
  },
  {
    slug: "teil-2",
    number: 2,
    name: "Information board",
    german: "Wegweiser / Informationstafel",
    textType: "A floor guide in a department store, town hall or exhibition",
    task: "5 situations: where do you go? (a, b, c)",
    minutes: 7,
    howItWorks: [
      "You see a directory: which floor or hall has which shop or service.",
      "Each question describes a situation in your life (\"Your shoes are broken\").",
      "You choose the floor. One option is usually \"anderer Stock\" (another floor), and it is often correct.",
    ],
    traps: [
      "Object vs. action: \"Schuhe reparieren lassen\" is the repair service, not the shoe department.",
      "A talk, exhibition or book ABOUT a thing is not the thing itself.",
      "Two floors with similar words (computer games in Electronics vs. toys in Toys).",
      "\"anderer Stock\" is right about 40% of the time. Don't avoid it.",
    ],
    strategy: [
      "Ask: what does the person want to DO? Buy, repair, print, give as a gift, find something lost?",
      "Find the service that does that action, then check which floor it's on.",
      "If the floor isn't one of the options a or b, the answer is \"anderer Stock\".",
    ],
    sets: [
      {
        slug: "kaufhaus-sonnenhof",
        title: "Department store",
        topic: "Shopping",
        passage: {
          kind: "directory",
          title: "Kaufhaus Sonnenhof",
          floors: [
            { floor: "4. Stock", items: ["Restaurant mit Dachterrasse", "Kundenservice", "Fundbüro", "Toiletten"] },
            { floor: "3. Stock", items: ["Computer & Drucker", "Handys", "Fernseher", "Musik & Filme", "Computerspiele"] },
            { floor: "2. Stock", items: ["Küche & Geschirr", "Bettwäsche", "Lampen", "Spielwaren"] },
            { floor: "1. Stock", items: ["Damenmode", "Herrenmode", "Kindermode", "Schuhe", "Sportbekleidung"] },
            { floor: "Erdgeschoss", items: ["Kosmetik", "Schmuck & Uhren", "Zeitschriften", "Schlüssel- und Schuhservice", "Blumen"] },
            { floor: "Untergeschoss", items: ["Lebensmittel", "Bäckerei", "Getränke", "Fotoservice: Passbilder, Bilder drucken"] },
          ],
        },
        questions: [
          {
            id: "1",
            prompt: "Sie haben im Kaufhaus Ihre Tasche verloren.",
            options: abc("Erdgeschoss", "1. Stock", "anderer Stock"),
            answer: "c",
            explain: "Lost things → Fundbüro (lost property), on the 4th floor. That's not a or b, so: anderer Stock.",
          },
          {
            id: "2",
            prompt: "Ihre Schuhe sind kaputt. Sie möchten sie reparieren lassen.",
            options: abc("Erdgeschoss", "1. Stock", "anderer Stock"),
            answer: "a",
            explain: "Repair → \"Schlüssel- und Schuhservice\" on the ground floor. The 1st floor sells shoes. That's the object trap.",
          },
          {
            id: "3",
            prompt: "Sie brauchen Fotos für Ihren neuen Reisepass.",
            options: abc("Untergeschoss", "3. Stock", "anderer Stock"),
            answer: "a",
            explain: "Passport photos → \"Fotoservice: Passbilder\" in the basement. The 3rd floor has electronics, which sounds close but isn't a photo service.",
          },
          {
            id: "4",
            prompt: "Ihr Neffe hat Geburtstag. Sie suchen ein Spielzeug für ihn.",
            options: abc("2. Stock", "3. Stock", "anderer Stock"),
            answer: "a",
            explain: "Spielzeug (toy) → \"Spielwaren\" on the 2nd floor. \"Computerspiele\" on the 3rd floor is a word trap.",
          },
          {
            id: "5",
            prompt: "Sie möchten Ihrer Mutter Rosen schenken.",
            options: abc("Untergeschoss", "4. Stock", "anderer Stock"),
            answer: "c",
            explain: "Rosen → Blumen (flowers), on the ground floor. Not a or b, so: anderer Stock. \"Lebensmittel\" in the basement is food, not flowers.",
          },
        ],
        glossary: [
          { de: "der Stock", en: "floor (1. Stock = 1st floor)" },
          { de: "das Erdgeschoss", en: "ground floor" },
          { de: "das Untergeschoss", en: "basement" },
          { de: "das Fundbüro", en: "lost property office" },
          { de: "reparieren lassen", en: "to have something repaired" },
          { de: "das Passbild", en: "passport photo" },
          { de: "die Spielwaren", en: "toys" },
          { de: "der Neffe", en: "nephew" },
          { de: "schenken", en: "to give (a present)" },
          { de: "der Schmuck", en: "jewellery" },
        ],
      },
      {
        slug: "rathaus",
        title: "Town hall",
        topic: "Offices & services",
        passage: {
          kind: "directory",
          title: "Rathaus Neustadt – Wegweiser",
          floors: [
            { floor: "4. Stock", items: ["Ausstellung „100 Jahre Neustadt“", "Konzertsaal"] },
            { floor: "3. Stock", items: ["Volkshochschule: Deutschkurse, Anmeldung", "Musikschule: Unterricht für alle Instrumente"] },
            { floor: "2. Stock", items: ["Standesamt: Heiraten, Geburtsurkunden", "Fundbüro"] },
            { floor: "1. Stock", items: ["Ausländerbehörde: Visum, Aufenthaltstitel", "Jobberatung"] },
            { floor: "Erdgeschoss", items: ["Information", "Bürgerbüro: Personalausweis, Reisepass, Anmeldung der Wohnung", "Café"] },
          ],
        },
        questions: [
          {
            id: "1",
            prompt: "Sie sind in eine neue Wohnung umgezogen und müssen sich anmelden.",
            options: abc("Erdgeschoss", "1. Stock", "anderer Stock"),
            answer: "a",
            explain: "\"Anmeldung der Wohnung\" is in the Bürgerbüro, on the ground floor.",
          },
          {
            id: "2",
            prompt: "Ihr Visum ist bald nicht mehr gültig. Sie brauchen ein neues.",
            options: abc("1. Stock", "Erdgeschoss", "anderer Stock"),
            answer: "a",
            explain: "Visum → Ausländerbehörde, 1st floor. The ground floor does passports, not visas.",
          },
          {
            id: "3",
            prompt: "Sie haben im Bus Ihren Schlüssel verloren.",
            options: abc("2. Stock", "Erdgeschoss", "anderer Stock"),
            answer: "a",
            explain: "Lost → Fundbüro, 2nd floor. \"Information\" (ground floor) sounds helpful but isn't the lost property office.",
          },
          {
            id: "4",
            prompt: "Sie möchten einen Deutschkurs B1 machen.",
            options: abc("1. Stock", "4. Stock", "anderer Stock"),
            answer: "c",
            explain: "Deutschkurse → Volkshochschule, 3rd floor. Not a or b, so: anderer Stock.",
          },
          {
            id: "5",
            prompt: "Sie wollen Gitarre spielen lernen.",
            options: abc("3. Stock", "4. Stock", "anderer Stock"),
            answer: "a",
            explain: "Learn an instrument → Musikschule, 3rd floor. The Konzertsaal on the 4th floor is for listening to music, not learning it.",
          },
        ],
        glossary: [
          { de: "das Rathaus", en: "town hall" },
          { de: "sich anmelden", en: "to register" },
          { de: "die Ausländerbehörde", en: "immigration office" },
          { de: "gültig", en: "valid" },
          { de: "das Standesamt", en: "registry office" },
          { de: "die Volkshochschule", en: "adult education centre" },
          { de: "der Unterricht", en: "lessons" },
          { de: "der Ausweis", en: "ID card" },
        ],
      },
    ],
  },
  {
    slug: "teil-3",
    number: 3,
    name: "Personal email",
    german: "E-Mail",
    textType: "A private email from a friend, about 150–200 words",
    task: "5 multiple-choice questions (a, b, c)",
    minutes: 8,
    howItWorks: [
      "A friend writes about their new life: a move, a job, a course, a plan to visit.",
      "The questions follow the order of the email.",
      "The last question is often about a visit: when, where the guest will sleep, who picks them up.",
    ],
    traps: [
      "A fear that turned out fine: \"Am Anfang hatte ich Angst, aber …\".",
      "A wish vs. reality: \"Eigentlich wollte ich …, aber dafür habe ich keine Zeit.\"",
      "Someone else did it: \"Mein Bruder holt dich ab\", not the writer.",
      "Names and people: whose room, whose parents, whose car?",
    ],
    strategy: [
      "Read the first and last lines: who writes, why, what's planned?",
      "For each question, find the paragraph and read the whole sentence, including \"aber\".",
      "Watch for \"nicht\", \"kein\", \"leider\": they flip the meaning.",
    ],
    sets: [
      {
        slug: "ausbildung-in-freiburg",
        title: "New life in Freiburg",
        topic: "Training & housing",
        passage: {
          kind: "email",
          from: "Rohan",
          subject: "Endlich Zeit für eine lange E-Mail!",
          paragraphs: [
            "Liebe Priya,",
            "wie geht es dir? Ich wohne jetzt schon seit sechs Wochen in Freiburg, aber erst heute habe ich Zeit für eine lange E-Mail.",
            "Meine Ausbildung als Krankenpfleger macht mir viel Spaß. Am Anfang hatte ich Angst, weil mein Deutsch nicht so gut ist. Aber die Kollegen sind sehr nett und helfen mir immer. Nur die Arbeitszeiten sind schwer: Oft muss ich schon um sechs Uhr im Krankenhaus sein.",
            "Ich wohne in einer WG mit zwei Studenten. Mein Zimmer ist klein, aber die Küche ist groß, und wir kochen oft zusammen. Am liebsten essen meine Mitbewohner mein Dal Bhat!",
            "Am Wochenende fahre ich manchmal mit dem Fahrrad in den Schwarzwald. Eigentlich wollte ich auch in einen Fußballverein gehen, aber dafür habe ich leider keine Zeit.",
            "Du hast geschrieben, dass du im Juli nach Deutschland kommst. Super! Du kannst gern bei uns schlafen. Mein Mitbewohner Jonas ist im Juli bei seinen Eltern, dann kannst du sein Zimmer haben.",
            "Schreib mir bald!",
            "Viele Grüße\nRohan",
          ],
        },
        questions: [
          {
            id: "1",
            prompt: "Rohan schreibt erst jetzt eine lange E-Mail, weil …",
            options: abc("er krank war.", "er vorher keine Zeit hatte.", "sein Computer kaputt war."),
            answer: "b",
            explain: "\"… aber erst heute habe ich Zeit für eine lange E-Mail\" → before today he had no time.",
          },
          {
            id: "2",
            prompt: "Bei der Arbeit …",
            options: abc("hat Rohan Probleme mit den Kollegen.", "bekommt Rohan Hilfe von den Kollegen.", "spricht Rohan nur Englisch."),
            answer: "b",
            explain: "\"Die Kollegen … helfen mir immer\" = he gets help from colleagues.",
          },
          {
            id: "3",
            prompt: "Was ist für Rohan jetzt schwierig?",
            options: abc("die deutsche Sprache", "früh mit der Arbeit anfangen", "das Essen in der WG"),
            answer: "b",
            explain: "\"Nur die Arbeitszeiten sind schwer: Oft muss ich schon um sechs Uhr … sein.\" Option a was a fear at the beginning (\"Am Anfang hatte ich Angst\"), and it turned out fine.",
          },
          {
            id: "4",
            prompt: "Am Wochenende …",
            options: abc("spielt Rohan Fußball.", "macht Rohan manchmal Fahrradtouren.", "arbeitet Rohan im Krankenhaus."),
            answer: "b",
            explain: "\"Am Wochenende fahre ich manchmal mit dem Fahrrad in den Schwarzwald.\" Football (a) is a wish: \"Eigentlich wollte ich …, aber … keine Zeit.\"",
          },
          {
            id: "5",
            prompt: "Im Juli kann Priya …",
            options: abc("in Jonas' Zimmer schlafen.", "bei Jonas' Eltern wohnen.", "in einem Hotel schlafen."),
            answer: "a",
            explain: "\"… dann kannst du sein Zimmer haben\" (sein = Jonas'). Jonas is at his parents', not Priya. That's the people trap.",
          },
        ],
        glossary: [
          { de: "erst", en: "only, not until" },
          { de: "der Krankenpfleger", en: "(male) nurse" },
          { de: "Angst haben", en: "to be afraid" },
          { de: "die Arbeitszeit", en: "working hours" },
          { de: "die WG (Wohngemeinschaft)", en: "shared flat" },
          { de: "der Mitbewohner", en: "flatmate" },
          { de: "der Verein", en: "club" },
          { de: "leider", en: "unfortunately" },
        ],
      },
      {
        slug: "besuch-in-kathmandu",
        title: "A visit to Kathmandu",
        topic: "Travel & festivals",
        passage: {
          kind: "email",
          from: "Sita",
          subject: "Dein Besuch im Oktober",
          paragraphs: [
            "Hallo Markus,",
            "vielen Dank für deine Nachricht! Ich freue mich sehr, dass du nächsten Monat nach Kathmandu kommst.",
            "Du hast gefragt, wie das Wetter im Oktober ist. Das ist die beste Zeit für Nepal! Die Regenzeit ist vorbei, und es ist warm, aber nicht zu heiß. Am Abend wird es aber kühl, nimm also eine Jacke mit.",
            "Leider kann ich dich nicht vom Flughafen abholen, denn an diesem Tag habe ich meine Deutschprüfung. Aber mein Bruder Suman hat ein Auto. Er wartet am Ausgang auf dich.",
            "In der ersten Woche ist Dashain, unser größtes Fest. Dann fahren wir alle zu meinen Großeltern in ein kleines Dorf in der Nähe von Gorkha. Du bist natürlich herzlich eingeladen! Dort gibt es kein Hotel, aber meine Großeltern haben ein großes Haus.",
            "Nach dem Fest möchtest du ja wandern. Ich habe schon mit einem Freund gesprochen. Er arbeitet als Bergführer und kann dir die besten Wege zeigen.",
            "Bis bald!\nSita",
          ],
        },
        questions: [
          {
            id: "1",
            prompt: "Im Oktober …",
            options: abc("regnet es in Nepal viel.", "braucht man am Abend eine Jacke.", "ist es in Nepal sehr heiß."),
            answer: "b",
            explain: "\"Am Abend wird es aber kühl, nimm also eine Jacke mit.\" The rainy season is over (a), and it's \"nicht zu heiß\" (c).",
          },
          {
            id: "2",
            prompt: "Wer holt Markus vom Flughafen ab?",
            options: abc("Sita", "Sitas Bruder", "ein Taxi"),
            answer: "b",
            explain: "\"Mein Bruder Suman … wartet am Ausgang auf dich.\" Sita can't come.",
          },
          {
            id: "3",
            prompt: "Warum kann Sita nicht zum Flughafen kommen?",
            options: abc("Sie muss arbeiten.", "Sie hat eine Prüfung.", "Sie hat kein Auto."),
            answer: "b",
            explain: "\"… denn an diesem Tag habe ich meine Deutschprüfung.\" Option c is a trap: the text talks about a car, but it's her brother's.",
          },
          {
            id: "4",
            prompt: "Während Dashain schläft Markus …",
            options: abc("in einem Hotel in Gorkha.", "bei Sitas Großeltern.", "in Kathmandu."),
            answer: "b",
            explain: "\"Dort gibt es kein Hotel, aber meine Großeltern haben ein großes Haus.\" Note \"kein Hotel\" makes a wrong.",
          },
          {
            id: "5",
            prompt: "Sitas Freund …",
            options: abc("kommt mit zum Fest.", "arbeitet in den Bergen.", "hat ein Hotel in Kathmandu."),
            answer: "b",
            explain: "\"Er arbeitet als Bergführer\" (mountain guide) = he works in the mountains. Same meaning, different words.",
          },
        ],
        glossary: [
          { de: "die Regenzeit", en: "rainy season" },
          { de: "vorbei", en: "over, finished" },
          { de: "kühl", en: "cool" },
          { de: "abholen", en: "to pick up" },
          { de: "der Ausgang", en: "exit" },
          { de: "das Dorf", en: "village" },
          { de: "herzlich eingeladen", en: "warmly invited" },
          { de: "der Bergführer", en: "mountain guide" },
        ],
      },
    ],
  },
  {
    slug: "teil-4",
    number: 4,
    name: "Matching ads",
    german: "Anzeigen",
    textType: "6 short adverts (a–f)",
    task: "5 people: which ad fits each person? One person has no ad (x).",
    minutes: 7,
    howItWorks: [
      "You read 5 short situations: what each person needs.",
      "You read 6 ads, labelled a to f.",
      "Match each person to one ad. One person has no matching ad: write x (0). One ad is never used.",
    ],
    traps: [
      "Every need must match: price, place, age, time. One mismatch = wrong ad.",
      "New vs. used, children vs. \"nur für Erwachsene\", alone vs. in a group.",
      "A book ABOUT music is not a music lesson.",
      "The x person always looks almost matched. That's on purpose.",
    ],
    strategy: [
      "Underline 2–3 key needs in each situation (who? what? when? how much?).",
      "Check each ad against ALL the needs, not just the topic.",
      "Do the easy matches first, then decide the hard ones.",
    ],
    sets: [
      {
        slug: "musik",
        title: "Music",
        topic: "Free time",
        passage: {
          kind: "ads",
          ads: [
            { key: "a", title: "Gitarrenunterricht", body: "Für Anfänger. Einzelunterricht bei Ihnen zu Hause. 25 € pro Stunde. Tel. 0176 554433" },
            { key: "b", title: "Klavier zu verkaufen", body: "Gebraucht, aber in gutem Zustand. Nur Abholung. 400 € VB." },
            { key: "c", title: "Musikschule Allegro", body: "Kurse für Kinder ab 6 Jahren: Geige, Klavier, Flöte. Samstags von 9 bis 12 Uhr." },
            { key: "d", title: "Konzert im Stadtpark", body: "Die Band „Nordwind“ spielt Pop und Rock. Sonntag, 18 Uhr. Eintritt frei!" },
            { key: "e", title: "Chor „Singfreude“", body: "Wir suchen neue Mitglieder! Probe jeden Dienstag um 19 Uhr. Keine Noten nötig. Nur für Erwachsene." },
            { key: "f", title: "Buchhandlung Notenschlüssel", body: "Bücher über berühmte Musiker, Noten und CDs. Mo–Sa 10–19 Uhr." },
          ],
        },
        questions: [
          { id: "1", prompt: "Ihre Tochter ist acht und möchte Klavier spielen lernen.", options: [], answer: "c", explain: "c: courses for children from 6, including Klavier. Ad b sells a piano but gives no lessons." },
          { id: "2", prompt: "Sie möchten am Wochenende Live-Musik hören, aber kein Geld ausgeben.", options: [], answer: "d", explain: "d: concert on Sunday (weekend), \"Eintritt frei\" = free entry = no money." },
          { id: "3", prompt: "Sie singen gern und suchen eine Gruppe für den Abend.", options: [], answer: "e", explain: "e: a choir (Chor) = singing group, rehearsal at 19 Uhr = evening." },
          { id: "4", prompt: "Sie möchten Gitarre lernen, aber nicht allein, sondern mit anderen zusammen.", options: [], answer: "x", explain: "x: ad a teaches guitar, but it's Einzelunterricht (one-to-one). The person wants a group. Almost matched = trap." },
          { id: "5", prompt: "Sie suchen ein günstiges Instrument für Ihre Wohnung.", options: [], answer: "b", explain: "b: a used piano, VB = price can be negotiated. Ad f (books about musicians) is the never-used distractor." },
        ],
        glossary: [
          { de: "der Einzelunterricht", en: "one-to-one lessons" },
          { de: "der Anfänger", en: "beginner" },
          { de: "gebraucht", en: "used, second-hand" },
          { de: "der Zustand", en: "condition" },
          { de: "die Abholung", en: "collection (you pick it up)" },
          { de: "VB (Verhandlungsbasis)", en: "or nearest offer" },
          { de: "der Eintritt", en: "entry, admission" },
          { de: "der Chor", en: "choir" },
          { de: "die Probe", en: "rehearsal" },
          { de: "nötig", en: "necessary" },
        ],
      },
      {
        slug: "wohnen",
        title: "Home & moving",
        topic: "Housing",
        passage: {
          kind: "ads",
          ads: [
            { key: "a", title: "WG-Zimmer frei", body: "Möbliert, 15 m², 350 € warm, ab 1. März. Nur für Studentinnen." },
            { key: "b", title: "2-Zimmer-Wohnung", body: "55 m², Balkon, 650 € + Nebenkosten. Haustiere erlaubt." },
            { key: "c", title: "Umzugshilfe", body: "Zwei starke Studenten helfen beim Umzug. 15 € pro Stunde, auch am Wochenende." },
            { key: "d", title: "Möbelhaus Wohnwelt", body: "Neue Sofas und Betten jetzt 30 % billiger! Lieferung kostenlos." },
            { key: "e", title: "Kühlschrank zu verschenken", body: "Alt, funktioniert aber noch. Nur abholen!" },
            { key: "f", title: "Reparaturservice Schnell", body: "Waschmaschine, Kühlschrank, Herd: Wir kommen noch am selben Tag." },
          ],
        },
        questions: [
          { id: "1", prompt: "Ihr Bruder studiert und sucht ein günstiges Zimmer.", options: [], answer: "x", explain: "x: ad a is a cheap room, but \"nur für Studentinnen\" = only for female students. Your brother is male." },
          { id: "2", prompt: "Sie haben einen Hund und suchen eine Wohnung.", options: [], answer: "b", explain: "b: \"Haustiere erlaubt\" = pets allowed." },
          { id: "3", prompt: "Sie ziehen am Samstag um und brauchen Hilfe.", options: [], answer: "c", explain: "c: help with moving, \"auch am Wochenende\" covers Saturday." },
          { id: "4", prompt: "Ihre Waschmaschine ist kaputt.", options: [], answer: "f", explain: "f: repair service for washing machines. Ad d sells furniture, not repairs." },
          { id: "5", prompt: "Sie brauchen einen Kühlschrank, haben aber kein Geld.", options: [], answer: "e", explain: "e: \"zu verschenken\" = given away for free. Ad d is the never-used distractor." },
        ],
        glossary: [
          { de: "möbliert", en: "furnished" },
          { de: "warm (Miete)", en: "rent including heating/bills" },
          { de: "die Studentin", en: "female student" },
          { de: "die Nebenkosten", en: "extra costs (bills)" },
          { de: "das Haustier", en: "pet" },
          { de: "erlaubt", en: "allowed" },
          { de: "der Umzug", en: "house move" },
          { de: "verschenken", en: "to give away for free" },
          { de: "die Lieferung", en: "delivery" },
        ],
      },
    ],
  },
];

export const AD_OPTIONS = ["a", "b", "c", "d", "e", "f", "x"];

const ALL = [...TEILE, ...TEILE_A1];
export function getTeil(slug: string) {
  return ALL.find((t) => t.slug === slug);
}
export function getSet(teilSlug: string, setSlug: string) {
  const teil = getTeil(teilSlug);
  const set = teil?.sets.find((s) => s.slug === setSlug);
  return teil && set ? { teil, set } : undefined;
}
