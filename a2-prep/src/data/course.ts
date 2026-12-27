// The step-by-step course: 20 stages. All tasks and texts are our own, in the style of A2.
// q: a sentence with ___ and the options; the first option is the right one.
export type Quiz = { s: string; o: string[] };
export type Stage = {
  title: string;
  can: string;
  grammar: { title: string; text: string; ex: [string, string][]; q: Quiz[] };
  write: { kind: "SMS" | "E-Mail"; to: string; task: string; points: string[]; sample: string; len?: [number, number] }; // len: words, when it is not the usual length
  speak: { teil: 1 | 2 | 3; task: string; cards: string[]; say: string[] };
  read?: string;
};
const q = (s: string, ...o: string[]): Quiz => ({ s, o });

export const STAGES: Stage[] = [
  {
    title: "Getting to know people", can: "Introduce yourself and ask simple questions",
    grammar: { title: "Verb in second place", text: "In a normal sentence the verb is always the second part. If you start with a time or a place, the person moves behind the verb. In a yes/no question the verb comes first.",
      ex: [["Ich lerne seit einem Jahr Deutsch.", "I have been learning German for a year."], ["Heute lerne ich zu Hause.", "Today I am studying at home."], ["Lernst du auch Deutsch?", "Are you learning German too?"]],
      q: [q("Morgen ___ nach Pokhara.", "fahre ich", "ich fahre"), q("___ du aus Nepal?", "Kommst", "Kommen", "Kommt"), q("Am Abend ___ Musik.", "hören wir", "wir hören")] },
    write: { kind: "SMS", to: "Lena, a new student in your course", task: "You met Lena yesterday. Write to her.", points: ["Say who you are", "Say why you are learning German", "Suggest a day to study together"], sample: "Hallo Lena, hier ist Anil aus dem Deutschkurs. Ich lerne Deutsch, weil ich in Berlin arbeiten möchte. Wollen wir am Samstag zusammen lernen? Liebe Grüße, Anil" },
    speak: { teil: 1, task: "Ask your partner one question for each card and answer theirs", cards: ["Name?", "Wohnort?", "Beruf?", "Sprachen?"], say: ["Wie heißt du?", "Wo wohnst du?", "Was machst du beruflich?", "Welche Sprachen sprichst du?"] },
  },
  {
    title: "Family and friends", can: "Talk about the people in your life",
    grammar: { title: "mein, dein, sein, ihr", text: "The owner decides the word: sein for him, ihr for her. The thing you own decides the ending: -e before die-words and plurals.",
      ex: [["Das ist mein Bruder und das ist meine Schwester.", "This is my brother and this is my sister."], ["Maya wohnt bei ihren Eltern.", "Maya lives with her parents."], ["Er liebt seine Großmutter.", "He loves his grandmother."]],
      q: [q("Sita ruft ___ Mutter an.", "ihre", "seine", "ihren"), q("Das ist Ram und das ist ___ Vater.", "sein", "ihr", "seine"), q("Ich besuche ___ Großeltern.", "meine", "mein", "meinem")] },
    write: { kind: "SMS", to: "your friend Jonas", task: "Your cousin is visiting you this weekend. Write to Jonas.", points: ["Say who is visiting", "Say what your cousin is like", "Invite Jonas to meet you both"], sample: "Hi Jonas, am Wochenende besucht mich meine Cousine Rita. Sie ist sehr lustig und spricht gut Deutsch. Möchtest du am Sonntag mit uns Kaffee trinken? Viele Grüße, Suman" },
    speak: { teil: 2, task: "Tell your partner about your family", cards: ["Wie groß ist die Familie?", "Wo wohnen alle?", "Was machen Sie zusammen?", "Wen sehen Sie oft?"], say: ["Meine Familie ist groß.", "Wir sind fünf Personen.", "Am Wochenende kochen wir zusammen."] },
    read: "teil-1/momos-in-berlin",
  },
  {
    title: "A normal day", can: "Describe your daily routine",
    grammar: { title: "Verbs that split", text: "Verbs like aufstehen, anrufen and einkaufen split in a normal sentence. The small first part goes to the very end. After a modal verb they stay together.",
      ex: [["Ich stehe um sechs Uhr auf.", "I get up at six."], ["Wir kaufen am Samstag ein.", "We go shopping on Saturday."], ["Ich muss früh aufstehen.", "I have to get up early."]],
      q: [q("Ich rufe dich später ___.", "an", "auf", "ein"), q("Wann ___ du auf?", "stehst", "aufstehst", "stehen"), q("Heute muss ich noch ___.", "einkaufen", "kaufe ein", "kaufen ein")] },
    write: { kind: "SMS", to: "your friend Mia", task: "You wanted to meet Mia at 5 pm but you will be late.", points: ["Say sorry", "Say why you are late", "Suggest a new time"], sample: "Liebe Mia, es tut mir leid, ich komme heute später. Ich muss noch einkaufen und für meine Mutter kochen. Können wir uns um 18.30 Uhr treffen? Bis später, Asha" },
    speak: { teil: 2, task: "Tell your partner about a normal day", cards: ["Wann stehen Sie auf?", "Was machen Sie am Vormittag?", "Wo essen Sie?", "Was machen Sie am Abend?"], say: ["Ich stehe um sechs Uhr auf.", "Danach frühstücke ich.", "Am Abend sehe ich fern."] },
  },
  {
    title: "My home", can: "Describe where you live",
    grammar: { title: "Where is it? Where does it go?", text: "After in, an, auf, unter, neben and similar words: use the dative when you ask wo? (a place) and the accusative when you ask wohin? (a movement).",
      ex: [["Das Buch liegt auf dem Tisch.", "The book is on the table. (wo?)"], ["Ich lege das Buch auf den Tisch.", "I put the book on the table. (wohin?)"], ["Wir gehen in die Küche.", "We go into the kitchen."]],
      q: [q("Die Lampe steht neben ___ Bett.", "dem", "das", "den"), q("Ich stelle den Stuhl in ___ Küche.", "die", "der", "dem"), q("Das Bild hängt an ___ Wand.", "der", "die", "den")] },
    write: { kind: "E-Mail", to: "Frau Weber, who rents out a flat", task: "You saw an advert for a flat. Write to Frau Weber.", points: ["Say why you are writing", "Ask about the rent and the rooms", "Ask when you can see the flat"], sample: "Sehr geehrte Frau Weber,\nich habe Ihre Anzeige gelesen und interessiere mich für die Wohnung. Wie hoch ist die Miete und wie viele Zimmer hat die Wohnung? Wann kann ich sie sehen? Ich habe am Freitag Zeit.\nMit freundlichen Grüßen\nBikash Rai" },
    speak: { teil: 2, task: "Tell your partner about your home", cards: ["Haus oder Wohnung?", "Wie viele Zimmer?", "Was ist Ihr Lieblingsplatz?", "Was gefällt Ihnen nicht?"], say: ["Ich wohne in einer kleinen Wohnung.", "Am liebsten bin ich in der Küche.", "Leider ist es sehr laut."] },
    read: "teil-4/wohnen",
  },
  {
    title: "Shopping", can: "Buy things and ask about prices",
    grammar: { title: "den, einen, keinen", text: "The thing you buy, see or need is in the accusative. Only der-words change: der becomes den, ein becomes einen.",
      ex: [["Ich brauche einen Mantel.", "I need a coat."], ["Ich nehme den blauen Pullover.", "I'll take the blue sweater."], ["Wir haben keine Milch.", "We have no milk."]],
      q: [q("Ich suche ___ Rock.", "einen", "ein", "eine"), q("Hast du ___ Jacke gesehen?", "die", "den", "der"), q("Er hat ___ Computer.", "keinen", "kein", "keine")] },
    write: { kind: "SMS", to: "your flatmate Tim", task: "Tim is at the supermarket. You are cooking tonight.", points: ["Say what you are cooking", "Ask him to buy two things", "Say when dinner is ready"], sample: "Hallo Tim, ich koche heute Reis mit Gemüse. Kannst du bitte Tomaten und einen Liter Milch kaufen? Das Essen ist um 19 Uhr fertig. Danke und bis später! Nima" },
    speak: { teil: 1, task: "Ask your partner one question for each card and answer theirs", cards: ["Kleidung?", "Supermarkt?", "Geld?", "Geschenk?"], say: ["Wo kaufst du Kleidung?", "Wie oft gehst du in den Supermarkt?", "Wofür gibst du viel Geld aus?"] },
    read: "teil-2/kaufhaus-sonnenhof",
  },
  {
    title: "Food and eating out", can: "Order food and say what you like",
    grammar: { title: "Polite wishes", text: "Ich möchte, ich hätte gern and könnten Sie are the polite ways to ask for something. The second verb goes to the end.",
      ex: [["Ich hätte gern einen Tee.", "I would like a tea."], ["Könnten Sie mir bitte die Karte bringen?", "Could you please bring me the menu?"], ["Ich möchte bezahlen.", "I would like to pay."]],
      q: [q("Ich ___ gern eine Suppe.", "hätte", "habe", "wäre"), q("___ Sie mir bitte helfen?", "Könnten", "Konnten", "Möchten"), q("Wir möchten einen Tisch ___.", "reservieren", "reserviert", "reservieren zu")] },
    write: { kind: "E-Mail", to: "the restaurant “Zum Markt”", task: "You want to celebrate your birthday there.", points: ["Say when and for how many people", "Ask about food without meat", "Ask for an answer"], sample: "Sehr geehrte Damen und Herren,\nam 12. März möchte ich bei Ihnen meinen Geburtstag feiern. Wir sind zehn Personen und kommen um 19 Uhr. Haben Sie auch Essen ohne Fleisch? Bitte antworten Sie mir bis Freitag.\nMit freundlichen Grüßen\nPuja Karki" },
    speak: { teil: 1, task: "Ask your partner one question for each card and answer theirs", cards: ["Frühstück?", "Lieblingsessen?", "Restaurant?", "Kochen?"], say: ["Was isst du zum Frühstück?", "Was ist dein Lieblingsessen?", "Kochst du gern?"] },
  },
  {
    title: "What did you do?", can: "Talk about the past",
    grammar: { title: "Perfekt with haben", text: "For most verbs: haben in second place, the past form at the very end. Regular verbs: ge…t. Many common verbs: ge…en. Verbs with be-, ver-, er- and -ieren have no ge-.",
      ex: [["Ich habe gestern gearbeitet.", "I worked yesterday."], ["Hast du das Buch gelesen?", "Have you read the book?"], ["Wir haben viel fotografiert.", "We took a lot of photos."]],
      q: [q("Ich habe einen Brief ___.", "geschrieben", "geschreibt", "schreiben"), q("Was ___ du gestern gemacht?", "hast", "bist", "habt"), q("Sie hat ihre Oma ___.", "besucht", "gebesucht", "besuchen")] },
    write: { kind: "SMS", to: "your friend Paul", task: "Paul asks about your weekend.", points: ["Say what you did on Saturday", "Say how it was", "Ask about his weekend"], sample: "Hallo Paul, am Samstag habe ich mit meinem Bruder Fußball gespielt. Danach haben wir Pizza gegessen. Es war super! Was hast du am Wochenende gemacht? Viele Grüße, Dipesh" },
    speak: { teil: 2, task: "Tell your partner about your last weekend", cards: ["Was haben Sie gemacht?", "Mit wem?", "Was haben Sie gegessen?", "Wie war es?"], say: ["Am Samstag habe ich lange geschlafen.", "Danach haben wir gekocht.", "Es war sehr schön."] },
  },
  {
    title: "On the move", can: "Travel by bus and train",
    grammar: { title: "Perfekt with sein", text: "Verbs of going from A to B and of change use sein: fahren, gehen, kommen, fliegen, aufstehen, einschlafen. Also bleiben and sein.",
      ex: [["Ich bin mit dem Bus gefahren.", "I went by bus."], ["Der Zug ist zu spät gekommen.", "The train came late."], ["Wir sind zu Hause geblieben.", "We stayed at home."]],
      q: [q("Wir ___ nach Pokhara geflogen.", "sind", "haben", "seid"), q("Er ist zu Fuß ___.", "gegangen", "gegeht", "gehen"), q("Ich ___ ein Ticket gekauft.", "habe", "bin", "ist")] },
    write: { kind: "SMS", to: "your colleague Sara", task: "Your bus did not come this morning.", points: ["Say what happened", "Say when you will arrive", "Ask Sara for help with something"], sample: "Liebe Sara, mein Bus ist heute nicht gekommen. Ich nehme jetzt ein Taxi und bin um 9.30 Uhr im Büro. Kannst du bitte dem Chef Bescheid sagen? Vielen Dank! Kiran" },
    speak: { teil: 3, task: "You both want to go to the lake on Saturday. Plan the trip together", cards: ["Bus, Zug oder Fahrrad?", "Wann?", "Wo treffen?", "Was mitnehmen?"], say: ["Wollen wir mit dem Bus fahren?", "Das ist eine gute Idee.", "Nein, das ist zu früh. Wie ist es um zehn?"] },
    read: "teil-1/fahrrad-statt-auto",
  },
  {
    title: "In the city", can: "Find your way and ask for directions",
    grammar: { title: "Words with dative", text: "After mit, bei, von, zu, nach, aus and seit always use the dative: dem, der, dem, plural den. zu dem becomes zum, zu der becomes zur.",
      ex: [["Ich fahre mit dem Zug.", "I go by train."], ["Wie komme ich zum Bahnhof?", "How do I get to the station?"], ["Sie wohnt seit einem Jahr hier.", "She has lived here for a year."]],
      q: [q("Ich gehe ___ Post.", "zur", "zum", "zu die"), q("Er kommt aus ___ Schweiz.", "der", "die", "dem"), q("Wir fahren mit ___ Auto.", "dem", "das", "den")] },
    write: { kind: "SMS", to: "your friend Eva", task: "Eva is visiting you for the first time.", points: ["Say which bus she should take", "Explain the way from the bus stop", "Say what you will do together"], sample: "Hallo Eva, nimm am Bahnhof den Bus 12 und steig am Rathaus aus. Dann gehst du geradeaus und an der Bank links. Mein Haus ist neben der Apotheke. Wir essen zusammen. Bis morgen! Ramesh" },
    speak: { teil: 2, task: "Tell your partner about your town", cards: ["Wo liegt die Stadt?", "Was kann man sehen?", "Wie fahren die Leute?", "Was gefällt Ihnen?"], say: ["Meine Stadt liegt in den Bergen.", "Man kann viele Tempel sehen.", "Mir gefällt der Markt."] },
    read: "teil-2/rathaus",
  },
  {
    title: "Health", can: "Say what hurts and make an appointment",
    grammar: { title: "können, müssen, sollen, dürfen", text: "The modal verb is in second place, the other verb goes to the end. sollen is what someone else told you to do. nicht dürfen means it is not allowed.",
      ex: [["Ich muss im Bett bleiben.", "I have to stay in bed."], ["Der Arzt sagt, ich soll viel trinken.", "The doctor says I should drink a lot."], ["Hier darf man nicht rauchen.", "You are not allowed to smoke here."]],
      q: [q("Du bist krank. Du ___ zum Arzt gehen.", "musst", "darfst", "müsst"), q("Im Krankenhaus ___ man nicht laut sein.", "darf", "muss", "will"), q("Ich kann heute nicht ___.", "kommen", "komme", "gekommen")] },
    write: { kind: "E-Mail", to: "your teacher, Herr Klein", task: "You are ill and can't come to class.", points: ["Say what is wrong", "Say how long you will be away", "Ask about the homework"], sample: "Sehr geehrter Herr Klein,\nich kann leider nicht zum Kurs kommen, weil ich krank bin. Ich habe Fieber und muss bis Donnerstag im Bett bleiben. Können Sie mir bitte die Hausaufgaben schicken?\nMit freundlichen Grüßen\nSabina Gurung" },
    speak: { teil: 1, task: "Ask your partner one question for each card and answer theirs", cards: ["Sport?", "Arzt?", "Schlafen?", "Gesund essen?"], say: ["Wie oft machst du Sport?", "Wann warst du das letzte Mal beim Arzt?", "Wie lange schläfst du?"] },
  },
  {
    title: "Work", can: "Talk about your job and give reasons",
    grammar: { title: "weil: the verb goes last", text: "After weil (because) the verb goes to the very end. denn means the same, but the order stays normal.",
      ex: [["Ich lerne Deutsch, weil ich in Deutschland arbeiten will.", "I am learning German because I want to work in Germany."], ["Sie bleibt zu Hause, denn sie ist krank.", "She stays at home because she is ill."]],
      q: [q("Er ist müde, weil er viel ___.", "arbeitet", "arbeiten", "er arbeitet"), q("Ich komme nicht, ___ ich habe keine Zeit.", "denn", "weil", "dass"), q("Ich kaufe das Rad, weil es billig ___.", "ist", "sein", "war es")] },
    write: { kind: "E-Mail", to: "Frau Berger, the head of a hotel", task: "You read that the hotel needs help in the summer.", points: ["Say why you are writing", "Say what you have done before", "Ask about the working hours"], sample: "Sehr geehrte Frau Berger,\nich habe Ihre Anzeige gelesen und möchte im Sommer bei Ihnen arbeiten. Ich habe schon ein Jahr in einem Restaurant gearbeitet und spreche Englisch und Deutsch. Wie sind die Arbeitszeiten?\nMit freundlichen Grüßen\nPrakash Thapa" },
    speak: { teil: 2, task: "Tell your partner about your work or studies", cards: ["Was machen Sie?", "Wo?", "Was gefällt Ihnen?", "Was möchten Sie später machen?"], say: ["Ich arbeite als Koch.", "Mir gefällt die Arbeit, weil die Kollegen nett sind.", "Später möchte ich eine Ausbildung machen."] },
    read: "teil-3/ausbildung-in-freiburg",
  },
  {
    title: "School and learning", can: "Say what you think and hope",
    grammar: { title: "dass: the verb goes last", text: "After ich denke, ich glaube, ich hoffe and ich weiß you can add dass. The verb goes to the end, just like with weil.",
      ex: [["Ich hoffe, dass ich die Prüfung bestehe.", "I hope that I pass the exam."], ["Sie sagt, dass der Kurs gut ist.", "She says that the course is good."]],
      q: [q("Ich glaube, dass er morgen ___.", "kommt", "kommen", "kommt er"), q("Ich weiß, ___ du viel lernst.", "dass", "das", "weil"), q("Er hofft, dass er Arbeit ___.", "findet", "finden", "findet er")] },
    write: { kind: "E-Mail", to: "a language school in Germany", task: "You want to take a German course there.", points: ["Say which course you are looking for", "Ask when it starts and what it costs", "Ask about a room"], sample: "Sehr geehrte Damen und Herren,\nich möchte im Sommer einen Deutschkurs machen. Ich habe schon A2 gelernt und suche einen B1-Kurs. Wann beginnt der Kurs und wie viel kostet er? Können Sie mir auch ein Zimmer anbieten?\nMit freundlichen Grüßen\nAnita Shrestha" },
    speak: { teil: 1, task: "Ask your partner one question for each card and answer theirs", cards: ["Schule?", "Lieblingsfach?", "Hausaufgaben?", "Prüfung?"], say: ["Wie lange bist du zur Schule gegangen?", "Was war dein Lieblingsfach?", "Wann hast du deine Prüfung?"] },
  },
  {
    title: "Free time and sport", can: "Compare things and say what you prefer",
    grammar: { title: "schneller als, so gut wie", text: "Add -er to compare and use als. Short words often change a, o, u to ä, ö, ü. For the same: so … wie. Learn these three: gut, besser, am besten; gern, lieber, am liebsten; viel, mehr, am meisten.",
      ex: [["Der Zug ist schneller als der Bus.", "The train is faster than the bus."], ["Ich spiele lieber Volleyball.", "I prefer playing volleyball."], ["Er ist so alt wie ich.", "He is as old as I am."]],
      q: [q("Mein Bruder ist größer ___ ich.", "als", "wie", "dass"), q("Ich trinke gern Kaffee, aber ___ Tee.", "lieber", "gerner", "besser gern"), q("Heute ist es so kalt ___ gestern.", "wie", "als", "dass")] },
    write: { kind: "SMS", to: "your friend Nina", task: "Nina wants to go running with you, but you want to do something else.", points: ["Thank her", "Say what you would rather do and why", "Suggest a time and a place"], sample: "Hallo Nina, danke für deine Nachricht! Ich möchte lieber schwimmen, weil es so warm ist. Treffen wir uns am Sonntag um 10 Uhr vor dem Schwimmbad? Liebe Grüße, Roshan" },
    speak: { teil: 3, task: "You both want to do sport together once a week. Find a day and a time", cards: ["Welcher Sport?", "Welcher Tag?", "Wo?", "Wer noch?"], say: ["Ich spiele lieber Badminton.", "Am Montag kann ich leider nicht.", "Dann machen wir es so."] },
    read: "teil-4/musik",
  },
  {
    title: "Clothes and looks", can: "Describe people and things",
    grammar: { title: "Endings: ein blauer Mantel", text: "Before a noun the adjective needs an ending. After ein: der-word -er, die-word -e, das-word -es. In the accusative only der-words change: einen blauen Mantel. After der, die, das: -e, but den blauen.",
      ex: [["Das ist ein schöner Rock.", "That is a nice skirt."], ["Sie trägt eine rote Bluse.", "She is wearing a red blouse."], ["Ich suche einen warmen Mantel.", "I am looking for a warm coat."]],
      q: [q("Er hat ein ___ Hemd.", "weißes", "weiße", "weißer"), q("Ich möchte einen ___ Pullover.", "grünen", "grüner", "grüne"), q("Das ist eine ___ Tasche.", "kleine", "kleiner", "kleines")] },
    write: { kind: "E-Mail", to: "the lost property office of the railway", task: "You left your bag on the train.", points: ["Say when and where you lost it", "Describe the bag and what is in it", "Say how they can reach you"], sample: "Sehr geehrte Damen und Herren,\ngestern um 15 Uhr habe ich im Zug von Köln nach Bonn meine Tasche vergessen. Es ist eine kleine schwarze Tasche mit einem blauen Pullover und einem Buch. Haben Sie sie gefunden? Bitte schreiben Sie mir eine E-Mail.\nMit freundlichen Grüßen\nSunita Lama" },
    speak: { teil: 2, task: "Describe a person you like", cards: ["Wer ist die Person?", "Wie sieht sie aus?", "Wie ist sie?", "Was machen Sie zusammen?"], say: ["Meine beste Freundin heißt Gita.", "Sie hat lange schwarze Haare.", "Sie ist immer freundlich."] },
  },
  {
    title: "Feelings", can: "Say how you feel and what interests you",
    grammar: { title: "sich freuen, sich treffen", text: "Some verbs need an extra word for the same person: ich … mich, du … dich, er/sie … sich, wir … uns, ihr … euch, sie/Sie … sich.",
      ex: [["Ich freue mich auf das Wochenende.", "I am looking forward to the weekend."], ["Wir treffen uns um acht.", "We are meeting at eight."], ["Er interessiert sich für Musik.", "He is interested in music."]],
      q: [q("Ich interessiere ___ für Sport.", "mich", "mir", "sich"), q("Freust du ___ auf die Ferien?", "dich", "dir", "sich"), q("Wir haben ___ gestern getroffen.", "uns", "sich", "euch")] },
    write: { kind: "SMS", to: "your friend Lukas", task: "Lukas has passed an important exam.", points: ["Congratulate him", "Say how you feel about it", "Suggest how to celebrate"], sample: "Lieber Lukas, herzlichen Glückwunsch zur Prüfung! Ich freue mich sehr für dich, denn du hast so viel gelernt. Wollen wir am Freitag zusammen feiern? Ich lade dich zum Essen ein. Dein Hari" },
    speak: { teil: 1, task: "Ask your partner one question for each card and answer theirs", cards: ["Glücklich?", "Angst?", "Hobby?", "Freunde?"], say: ["Was macht dich glücklich?", "Hast du manchmal Angst?", "Wofür interessierst du dich?"] },
  },
  {
    title: "Travel and holidays", can: "Plan a trip and write from it",
    grammar: { title: "nach, in, an, auf", text: "Cities and most countries: nach. Countries with an article: in die Schweiz. Sea and lake: ans Meer, an den See. Mountains: in die Berge. People: zu or bei.",
      ex: [["Wir fliegen nach Deutschland.", "We are flying to Germany."], ["Im Sommer fahren wir ans Meer.", "In summer we go to the sea."], ["Ich fahre zu meiner Tante.", "I am going to my aunt's."]],
      q: [q("Er fährt ___ Österreich.", "nach", "in", "zu"), q("Wir fahren in ___ Berge.", "die", "den", "der"), q("Ich bin im Urlaub ___ meinen Eltern.", "bei", "zu", "nach")] },
    write: { kind: "E-Mail", to: "your friend Clara", task: "You are on holiday in Pokhara.", points: ["Say where you are and how the weather is", "Say what you have done", "Invite Clara to come with you next time"], sample: "Liebe Clara,\nviele Grüße aus Pokhara! Das Wetter ist wunderbar, es ist sonnig und warm. Gestern sind wir auf einen Berg gestiegen und haben viele Fotos gemacht. Kommst du nächstes Jahr mit? Das wäre toll.\nLiebe Grüße\nMaya" },
    speak: { teil: 2, task: "Tell your partner about a trip", cards: ["Wohin?", "Mit wem?", "Was haben Sie gesehen?", "Was war besonders schön?"], say: ["Letztes Jahr bin ich nach Chitwan gefahren.", "Wir haben Elefanten gesehen.", "Am schönsten war der Abend am Fluss."] },
    read: "teil-3/besuch-in-kathmandu",
  },
  {
    title: "Weather and nature", can: "Say what happens if and when",
    grammar: { title: "wenn: if and when", text: "After wenn the verb goes to the end. If the wenn-part comes first, the next part starts with its verb.",
      ex: [["Wenn es regnet, bleibe ich zu Hause.", "When it rains, I stay at home."], ["Ich rufe dich an, wenn ich Zeit habe.", "I'll call you when I have time."]],
      q: [q("Wenn die Sonne scheint, ___ in den Park.", "gehen wir", "wir gehen", "gehen"), q("Wenn ich müde ___, trinke ich Tee.", "bin", "bin ich", "sein"), q("Ich komme, ___ ich fertig bin.", "wenn", "dass", "denn")] },
    write: { kind: "SMS", to: "your walking group", task: "You planned a walk for tomorrow, but the weather will be bad.", points: ["Say what the weather will be like", "Suggest another day", "Say what people should bring"], sample: "Hallo zusammen, morgen regnet es leider den ganzen Tag. Wollen wir lieber am Sonntag wandern? Dann scheint die Sonne. Bitte bringt Wasser und gute Schuhe mit. Wer kommt mit? Viele Grüße, Tenzin" },
    speak: { teil: 3, task: "You want to spend Sunday outside with friends. Make a plan for good and for bad weather", cards: ["Wohin?", "Wann?", "Essen und Trinken?", "Bei Regen?"], say: ["Wenn die Sonne scheint, können wir grillen.", "Und wenn es regnet?", "Dann gehen wir ins Kino."] },
  },
  {
    title: "Phone, internet, media", can: "Talk about how you use media",
    grammar: { title: "Polite questions: ob, wann, wo", text: "Können Sie mir sagen … makes a question polite. After it the verb goes to the end. For yes/no questions use ob.",
      ex: [["Können Sie mir sagen, wann der Kurs beginnt?", "Can you tell me when the course begins?"], ["Ich weiß nicht, ob er kommt.", "I don't know if he is coming."]],
      q: [q("Weißt du, wo mein Handy ___?", "ist", "ist es", "sein"), q("Können Sie mir sagen, ___ es hier WLAN gibt?", "ob", "dass", "wenn"), q("Ich weiß nicht, wann der Film ___.", "beginnt", "beginnen", "beginnt er")] },
    write: { kind: "E-Mail", to: "an online shop", task: "You bought a phone online, but it does not work.", points: ["Say what you bought and when", "Describe the problem", "Say what you want"], sample: "Sehr geehrte Damen und Herren,\nam 3. Mai habe ich bei Ihnen ein Handy gekauft. Leider ist es kaputt: Ich kann es nicht anmachen. Kann ich ein neues Handy bekommen oder mein Geld zurückhaben? Ich freue mich auf Ihre Antwort.\nMit freundlichen Grüßen\nSagar Basnet" },
    speak: { teil: 2, task: "Tell your partner how you use your phone", cards: ["Wie oft?", "Wofür?", "Welche Apps?", "Ein Tag ohne Handy?"], say: ["Ich benutze mein Handy jeden Tag.", "Meistens schreibe ich Nachrichten.", "Einen Tag ohne Handy finde ich gut."] },
  },
  {
    title: "Parties and invitations", can: "Invite people, say yes or no",
    grammar: { title: "mir, dir, ihm, ihr", text: "The person who gets something is in the dative: mir, dir, ihm, ihr, uns, euch, ihnen/Ihnen. Some verbs always use it: helfen, danken, gefallen, gehören, schmecken.",
      ex: [["Ich schenke ihr ein Buch.", "I am giving her a book."], ["Das Kleid gefällt mir.", "I like the dress."], ["Kannst du uns helfen?", "Can you help us?"]],
      q: [q("Ich danke ___ für die Einladung.", "dir", "dich", "du"), q("Mein Bruder hat Geburtstag. Ich schenke ___ eine Uhr.", "ihm", "ihn", "er"), q("Schmeckt ___ das Essen?", "Ihnen", "Sie", "Ihr")] },
    write: { kind: "E-Mail", to: "your German teacher, Frau Sommer", task: "She has invited you to a summer party, but you can't come.", points: ["Thank her", "Say why you can't come", "Suggest another meeting"], sample: "Liebe Frau Sommer,\nvielen Dank für die Einladung zum Sommerfest. Leider kann ich nicht kommen, weil meine Schwester an diesem Tag heiratet. Vielleicht können wir uns nächste Woche treffen? Ich wünsche Ihnen ein schönes Fest.\nViele Grüße\nRabin Magar" },
    speak: { teil: 3, task: "A friend from your course has a birthday. Plan a present together", cards: ["Welches Geschenk?", "Wie viel Geld?", "Wer kauft es?", "Wann?"], say: ["Was schenken wir ihr?", "Ein Buch ist langweilig. Wie wäre es mit Blumen?", "Ich kann am Mittwoch einkaufen."] },
  },
  {
    title: "Ready for the exam", can: "Put it all together",
    grammar: { title: "um … zu and deshalb", text: "um … zu tells the goal: the verb stays in its basic form at the end. deshalb means that is why: the verb comes right after it.",
      ex: [["Ich lerne viel, um die Prüfung zu bestehen.", "I study a lot in order to pass the exam."], ["Ich bin müde, deshalb gehe ich ins Bett.", "I am tired, so I am going to bed."]],
      q: [q("Er fährt nach Berlin, um dort ___.", "zu arbeiten", "arbeiten", "arbeitet"), q("Es regnet, deshalb ___ zu Hause.", "bleiben wir", "wir bleiben", "bleiben"), q("Ich spare Geld, ___ ein Fahrrad zu kaufen.", "um", "für", "dass")] },
    write: { kind: "E-Mail", to: "the exam centre", task: "You have registered for an exam and have a question.", points: ["Say who you are and which exam you are taking", "Ask when and where it begins", "Ask what you have to bring"], sample: "Sehr geehrte Damen und Herren,\nmein Name ist Laxmi Tamang und ich habe mich für die Prüfung A2 angemeldet. Können Sie mir bitte sagen, wann und wo die Prüfung beginnt? Was muss ich mitbringen? Vielen Dank für Ihre Hilfe.\nMit freundlichen Grüßen\nLaxmi Tamang" },
    speak: { teil: 3, task: "You want to study together before the exam. Find a time and make a plan", cards: ["Wann?", "Wo?", "Was üben?", "Wer bringt was mit?"], say: ["Hast du am Mittwoch Zeit?", "Da habe ich leider einen Termin.", "Wollen wir zuerst das Sprechen üben?"] },
  },
];

export const STEPS = ["grammar", "write", "speak"] as const;
export type StepName = (typeof STEPS)[number];
