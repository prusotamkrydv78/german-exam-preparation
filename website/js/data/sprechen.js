const SPRECHEN = {
  teil1: [
    { card: "Familienname", sie: "Wie ist Ihr Familienname?", du: "Wie heißt du mit Familiennamen?", hint: "Mein Familienname ist … Ich buchstabiere: …" },
    { card: "Geburtstag", sie: "Wann haben Sie Geburtstag?", du: "Wann hast du Geburtstag?", hint: "Ich habe am … Geburtstag." },
    { card: "Alter", sie: "Wie alt sind Sie?", du: "Wie alt bist du?", hint: "Ich bin … Jahre alt." },
    { card: "Wohnort", sie: "Wo wohnen Sie?", du: "Wo wohnst du?", hint: "Ich wohne in … Das ist in der Nähe von Kathmandu." },
    { card: "Land", sie: "Woher kommen Sie?", du: "Woher kommst du?", hint: "Ich komme aus Nepal." },
    { card: "Beruf", sie: "Was sind Sie von Beruf?", du: "Was machst du beruflich?", hint: "Ich bin … / Ich arbeite als …" },
    { card: "Studium", sie: "Was haben Sie studiert?", du: "Was studierst du?", hint: "Ich habe … studiert. / Ich möchte eine Ausbildung machen." },
    { card: "Eltern", sie: "Was machen Ihre Eltern?", du: "Wo wohnen deine Eltern?", hint: "Mein Vater ist … Meine Mutter …" },
    { card: "Hobby", sie: "Was ist Ihr Hobby?", du: "Was machst du in deiner Freizeit?", hint: "In meiner Freizeit … ich gern, weil …" },
    { card: "Musik", sie: "Welche Musik hören Sie gern?", du: "Spielst du ein Instrument?", hint: "Ich höre gern nepalesische Musik." },
    { card: "Sprachen", sie: "Welche Sprachen sprechen Sie?", du: "Welche Sprachen sprichst du?", hint: "Nepali, Englisch und ein bisschen Deutsch." },
    { card: "Sport", sie: "Welchen Sport machen Sie?", du: "Treibst du Sport?", hint: "Ich spiele gern Fußball." },
    { card: "Wohnung", sie: "Wie wohnen Sie?", du: "Wie groß ist deine Wohnung?", hint: "Ich wohne mit meiner Familie in einem Haus." },
    { card: "Essen", sie: "Was essen Sie gern?", du: "Was ist dein Lieblingsessen?", hint: "Mein Lieblingsessen ist Momo." },
    { card: "Reisen", sie: "Wohin reisen Sie gern?", du: "Wohin möchtest du reisen?", hint: "Ich möchte nach Deutschland reisen." },
    { card: "Arbeit", sie: "Wo arbeiten Sie?", du: "Arbeitest du?", hint: "Ich arbeite in einem Büro. / Ich bin Student." }
  ],
  teil2: [
    { q: "Was machen Sie mit Ihrer Familie?", p: ["Wochenende?", "Urlaub?", "Essen?", "Feste?"], model: "Ich möchte über meine Familie sprechen. Ich wohne mit meinen Eltern und meiner Schwester zusammen. Am Wochenende essen wir oft zusammen. Meine Mutter kocht Dal Bhat, das finde ich lecker. Im Urlaub fahren wir manchmal nach Pokhara, weil es dort sehr schön ist. Das wichtigste Fest für uns ist Dashain. Letztes Jahr haben wir mit der ganzen Familie gefeiert." },
    { q: "Was machen Sie, wenn Sie am Abend ausgehen?", p: ["Wohin?", "Mit wem?", "Wie oft?", "Wie lange?"], model: "Ich gehe ungefähr einmal pro Woche aus. Meistens gehe ich mit meinen Freunden in ein Café oder wir essen Momos. Manchmal gehen wir ins Kino. Ich bleibe meistens bis zehn Uhr, weil ich am Morgen früh aufstehen muss. Letzten Freitag haben wir einen Film gesehen. Das hat mir gut gefallen." },
    { q: "Wie wohnen Sie?", p: ["Wo?", "Wie viele Zimmer?", "Was gefällt Ihnen?", "Was gefällt Ihnen nicht?"] },
    { q: "Wo kaufen Sie ein?", p: ["Wo?", "Wie oft?", "Was?", "Letzter Einkauf?"] },
    { q: "Was essen Sie gern?", p: ["Lieblingsessen?", "Wer kocht?", "Restaurant?", "Nepalesisches Essen?"] },
    { q: "Was machen Sie für Ihre Gesundheit?", p: ["Sport?", "Essen?", "Schlafen?", "Wann waren Sie krank?"] },
    { q: "Was machen Sie mit Ihrem Geld?", p: ["Wofür?", "Sparen?", "Online kaufen?", "Teure Sachen?"] },
    { q: "Warum lernen Sie Deutsch?", p: ["Warum?", "Wie lange?", "Wie?", "Pläne?"] },
    { q: "Welche Feste feiern Sie?", p: ["Welches Fest?", "Wann?", "Was machen Sie?", "Letztes Jahr?"] },
    { q: "Was machen Sie am Wochenende?", p: ["Samstag?", "Sonntag?", "Mit wem?", "Letztes Wochenende?"] },
    { q: "Wie ist Ihr Wohnort?", p: ["Wo?", "Was gibt es dort?", "Was gefällt Ihnen?", "Was nicht?"] },
    { q: "Wohin reisen Sie gern?", p: ["Wohin?", "Mit wem?", "Wie (Verkehrsmittel)?", "Letzte Reise?"] }
  ],
  teil3: [
    { task: "Plan an end-of-course party together.", points: ["Wann?", "Wo?", "Essen?", "Getränke?", "Musik?", "Wer lädt ein?"], type: "mindmap" },
    { task: "Plan a weekend trip to Nagarkot.", points: ["Wann?", "Wie fahren?", "Essen mitnehmen?", "Übernachten?", "Kosten?"], type: "mindmap" },
    { task: "Plan a birthday party for a friend.", points: ["Wann?", "Wo?", "Geschenk?", "Essen?", "Gäste?"], type: "mindmap" },
    { task: "Plan a farewell dinner for your German teacher.", points: ["Wann?", "Restaurant?", "Geschenk?", "Wer kommt?", "Wer bezahlt?"], type: "mindmap" },
    { task: "Saturday: find a time to buy a present together.", type: "calendar",
      a: ["08:00 Frühstück mit Eltern", "10:00–12:00 Deutschkurs", "13:00 Mittagessen", "17:00–19:00 Fußball", "20:00 Kino"],
      b: ["09:00–11:00 Arzt", "12:00 Mittagessen mit Oma", "14:00–15:00 frei? → Wohnung putzen", "16:00 frei", "19:00 Party bei Ram"] },
    { task: "Sunday: find a time to visit a sick colleague in hospital.", type: "calendar",
      a: ["07:00 Joggen", "09:00–12:00 Arbeit", "12:30 Mittagessen", "15:00 frei", "18:00 Familie besuchen"],
      b: ["10:00 Einkaufen", "11:00–14:00 Hausaufgaben", "14:30–16:00 frei", "17:00 Telefon mit Bruder", "19:00 Kochen"] }
  ],
  phrases: [
    { fn: "Suggest", list: ["Wollen wir …?", "Wie wäre es mit …?", "Ich schlage vor, …", "Hast du am … Zeit?", "Wir könnten …"] },
    { fn: "Agree", list: ["Gute Idee!", "Das passt mir gut.", "Einverstanden.", "Ja, gern."] },
    { fn: "Decline + reason", list: ["Leider kann ich da nicht, weil …", "Da habe ich schon einen Termin.", "Das geht leider nicht."] },
    { fn: "Counter-suggest", list: ["Und was ist mit …?", "Geht es vielleicht um …?", "Lieber am …"] },
    { fn: "Ask your partner", list: ["Was meinst du?", "Was denkst du?", "Passt dir das?", "Hast du eine Idee?"] },
    { fn: "Summarise", list: ["Also, wir treffen uns am … um …", "Gut, dann machen wir das so."] }
  ]
};
