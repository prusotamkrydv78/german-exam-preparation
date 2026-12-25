// Vocabulary by topic. Line format: article | word | plural (nouns) or Perfekt (verbs) | English
// article: der/die/das, "pl" for plural-only nouns, or empty for verbs and other words.

export type Word = { id: string; art: string; word: string; extra: string; en: string };
export type Topic = { id: string; title: string; icon: string; words: Word[] };

const RAW: Record<string, { title: string; icon: string; words: string }> = {
  family: { title: "Person & family", icon: "👪", words: `
der|Vorname|-n|first name
der|Familienname|-n|surname
das|Alter||age
der|Geburtstag|-e|birthday
|geboren||born
|ledig||single
|verheiratet||married
|geschieden||divorced
pl|Eltern||parents
pl|Geschwister||siblings
der|Bruder|-¨|brother
die|Schwester|-n|sister
der|Sohn|-¨e|son
die|Tochter|-¨|daughter
der|Onkel|-|uncle
die|Tante|-n|aunt
der|Großvater|-¨|grandfather
die|Großmutter|-¨|grandmother
die|Familie|-n|family
|kennenlernen|hat kennengelernt|to get to know
|buchstabieren|hat buchstabiert|to spell
|heißen|hat geheißen|to be called` },
  home: { title: "Living & home", icon: "🏠", words: `
die|Wohnung|-en|flat
das|Haus|-¨er|house
das|Zimmer|-|room
die|Küche|-n|kitchen
das|Bad|-¨er|bathroom
das|Schlafzimmer|-|bedroom
der|Balkon|-e|balcony
der|Garten|-¨|garden
die|Miete|-n|rent
pl|Nebenkosten||extra costs (bills)
der|Vermieter|-|landlord
|mieten|hat gemietet|to rent
|umziehen|ist umgezogen|to move house
|einziehen|ist eingezogen|to move in
|möbliert||furnished
|hell||bright
|ruhig||quiet
|laut||noisy
die|Heizung|-en|heating
|kaputt||broken
das|Erdgeschoss|-e|ground floor
der|Nachbar|-n|neighbour
die|Kaution|-en|deposit` },
  time: { title: "Numbers, times, dates", icon: "🕒", words: `
|Viertel nach drei||3:15
|Viertel vor drei||2:45
|halb vier||3:30 (!)
|am Wochenende||at the weekend
der|Termin|-e|appointment
die|Uhrzeit|-en|time (clock)
|früh||early
|spät||late
|vormittags||in the morning
|nachmittags||in the afternoon
|gestern||yesterday
|morgen||tomorrow
|übermorgen||day after tomorrow
die|Woche|-n|week
der|Monat|-e|month
das|Jahr|-e|year
|täglich||daily
|pünktlich||on time` },
  work: { title: "Work & job", icon: "💼", words: `
der|Beruf|-e|profession
die|Arbeit|-en|work
der|Arbeitsplatz|-¨e|workplace
die|Firma|Firmen|company
das|Büro|-s|office
der|Kollege|-n|colleague (m)
die|Kollegin|-nen|colleague (f)
der|Chef|-s|boss
die|Ausbildung|-en|vocational training
das|Studium|Studien|university studies
|studieren|hat studiert|to study (at uni)
das|Praktikum|Praktika|internship
|verdienen|hat verdient|to earn
das|Gehalt|-¨er|salary
die|Besprechung|-en|meeting
der|Urlaub|-e|holiday (from work)
die|Stelle|-n|job, position
|sich bewerben|hat sich beworben|to apply
|arbeitslos||unemployed` },
  travel: { title: "Travel & transport", icon: "🚆", words: `
der|Bahnhof|-¨e|station
das|Gleis|-e|platform, track
der|Zug|-¨e|train
die|Abfahrt|-en|departure
die|Ankunft|-¨e|arrival
die|Verspätung|-en|delay
|umsteigen|ist umgestiegen|to change (trains)
|abfahren|ist abgefahren|to depart
die|Fahrkarte|-n|ticket
der|Flughafen|-¨|airport
der|Flug|-¨e|flight
die|Haltestelle|-n|stop
|aussteigen|ist ausgestiegen|to get off
|einsteigen|ist eingestiegen|to get on
die|Reise|-n|trip
|reisen|ist gereist|to travel
das|Gepäck||luggage
der|Koffer|-|suitcase` },
  shopping: { title: "Shopping & shops", icon: "🛍️", words: `
das|Kaufhaus|-¨er|department store
das|Geschäft|-e|shop
das|Untergeschoss|-e|basement
der|Stock|Stockwerke|floor (1. Stock = 1st floor)
die|Kasse|-n|till, checkout
das|Angebot|-e|offer
|günstig||cheap (= billig)
|teuer||expensive
|gebraucht||used, second-hand
die|Größe|-n|size
|anprobieren|hat anprobiert|to try on
|umtauschen|hat umgetauscht|to exchange
die|Kleidung||clothes
der|Schuh|-e|shoe
|reparieren lassen|hat reparieren lassen|to have repaired
das|Fundbüro|-s|lost property office
pl|Öffnungszeiten||opening hours
|geöffnet||open
|geschlossen||closed` },
  food: { title: "Food & restaurant", icon: "🍲", words: `
das|Essen|-|food, meal
das|Getränk|-e|drink
das|Frühstück|-e|breakfast
das|Mittagessen|-|lunch
das|Abendessen|-|dinner
|bestellen|hat bestellt|to order
|reservieren|hat reserviert|to book (a table)
die|Speisekarte|-n|menu
die|Rechnung|-en|bill
|bezahlen|hat bezahlt|to pay
|vegetarisch||vegetarian
|scharf||spicy
|kochen|hat gekocht|to cook
das|Rezept|-e|recipe / prescription
|satt||full (not hungry)
das|Gemüse|-|vegetables
das|Obst||fruit
das|Fleisch||meat
der|Reis||rice` },
  health: { title: "Health & body", icon: "🩺", words: `
|krank||ill
|gesund||healthy
der|Arzt|-¨e|doctor (m)
die|Ärztin|-nen|doctor (f)
die|Praxis|Praxen|doctor's surgery
die|Apotheke|-n|pharmacy
das|Medikament|-e|medicine
das|Fieber||fever
der|Schnupfen||cold (runny nose)
pl|Kopfschmerzen||headache
pl|Bauchschmerzen||stomach ache
|wehtun|hat wehgetan|to hurt
|sich erholen|hat sich erholt|to recover
das|Krankenhaus|-¨er|hospital
|sich krankmelden|hat sich krankgemeldet|to call in sick
|Gute Besserung!||Get well soon!
der|Kopf|-¨e|head
der|Rücken|-|back
das|Bein|-e|leg` },
  freetime: { title: "Free time & hobbies", icon: "⚽", words: `
die|Freizeit||free time
das|Hobby|-s|hobby
der|Verein|-e|club
das|Konzert|-e|concert
die|Ausstellung|-en|exhibition
das|Museum|Museen|museum
das|Kino|-s|cinema
das|Theater|-|theatre
die|Karte|-n|ticket, card
|wandern|ist gewandert|to hike
|schwimmen|ist geschwommen|to swim
|spazieren gehen|ist spazieren gegangen|to go for a walk
|sich treffen|hat sich getroffen|to meet
|Sport treiben|hat Sport getrieben|to do sport
der|Ausflug|-¨e|excursion
|ausgehen|ist ausgegangen|to go out
das|Spiel|-e|game, match` },
  weather: { title: "Weather & seasons", icon: "⛅", words: `
das|Wetter||weather
|sonnig||sunny
|bewölkt||cloudy
der|Regen||rain
der|Schnee||snow
der|Wind|-e|wind
das|Gewitter|-|thunderstorm
der|Nebel||fog
|heiß||hot
|kalt||cold
die|Temperatur|-en|temperature
|im Norden||in the north
|im Süden||in the south
der|Frühling|-e|spring
der|Sommer|-|summer
der|Herbst|-e|autumn
der|Winter|-|winter` },
  services: { title: "Services & offices", icon: "🏛️", words: `
das|Amt|-¨er|(government) office
das|Formular|-e|form
|ausfüllen|hat ausgefüllt|to fill in
|unterschreiben|hat unterschrieben|to sign
die|Anmeldung|-en|registration
der|Ausweis|-e|ID card
der|Reisepass|-¨e|passport
die|Bank|-en|bank
das|Konto|Konten|account
die|Post||post office
das|Paket|-e|parcel
der|Brief|-e|letter
|schicken|hat geschickt|to send
der|Schlüssel|-|key
|verlieren|hat verloren|to lose` },
  communication: { title: "Communication", icon: "📞", words: `
|anrufen|hat angerufen|to phone
|zurückrufen|hat zurückgerufen|to call back
die|Nachricht|-en|message
der|Anrufbeantworter|-|answering machine
|Bescheid sagen|hat Bescheid gesagt|to let someone know
|sich melden|hat sich gemeldet|to get in touch
|antworten|hat geantwortet|to answer
|erklären|hat erklärt|to explain
|verstehen|hat verstanden|to understand
|wiederholen|hat wiederholt|to repeat
die|Einladung|-en|invitation
|absagen|hat abgesagt|to cancel` },
  school: { title: "School & courses", icon: "📚", words: `
der|Kurs|-e|course
die|Prüfung|-en|exam
|bestehen|hat bestanden|to pass (an exam)
die|Note|-n|grade
|üben|hat geübt|to practise
die|Hausaufgabe|-n|homework
der|Lehrer|-|teacher
die|Sprachschule|-n|language school
|anfangen|hat angefangen|to begin (= beginnen)
|aufhören|hat aufgehört|to stop
die|Pause|-n|break
das|Wörterbuch|-¨er|dictionary
die|Hochschule|-n|university (= Uni)` },
  events: { title: "Events & celebrations", icon: "🎉", words: `
das|Fest|-e|festival, party
|feiern|hat gefeiert|to celebrate
die|Hochzeit|-en|wedding
|einladen|hat eingeladen|to invite
das|Geschenk|-e|present
|schenken|hat geschenkt|to give (a gift)
|gratulieren|hat gratuliert|to congratulate
|mitbringen|hat mitgebracht|to bring along
|vorbereiten|hat vorbereitet|to prepare
der|Gast|-¨e|guest
|stattfinden|hat stattgefunden|to take place
|verschieben|hat verschoben|to postpone` },
  money: { title: "Money & ads", icon: "💶", words: `
|kosten|hat gekostet|to cost
der|Preis|-e|price
|bar||in cash
|kostenlos||free (of charge)
die|Anzeige|-n|advert
|verkaufen|hat verkauft|to sell
|sparen|hat gespart|to save
|ausgeben|hat ausgegeben|to spend
die|Gebühr|-en|fee
|inklusive||included
|nur für Erwachsene||adults only` },
  feelings: { title: "Feelings & opinions", icon: "🙂", words: `
|glücklich||happy
|traurig||sad
|müde||tired
|nervös||nervous
|Angst haben|hat Angst gehabt|to be afraid
|sich freuen auf|hat sich gefreut|to look forward to
|hoffen|hat gehofft|to hope
|gefallen|hat gefallen|to please (Das gefällt mir)
|lieber||rather
|am liebsten||most of all
|langweilig||boring` },
  signal: { title: "Signal words (exam key!)", icon: "🚦", words: `
|aber||but → plan A rejected
|doch||after all / yes (contradicts)
|leider||unfortunately → NOT possible
|eigentlich||actually → plan changes
|sondern||but rather (nicht X sondern Y)
|stattdessen||instead
|schon||already
|erst||only / not until
|noch nicht||not yet
|nicht mehr||no longer
|früher||before, in the past
|trotzdem||nevertheless
|deshalb||therefore
|obwohl||although` },
  city: { title: "City & directions", icon: "🗺️", words: `
|geradeaus||straight on
|abbiegen|ist abgebogen|to turn
die|Ampel|-n|traffic light
die|Kreuzung|-en|crossroads
der|Platz|-¨e|square
|in der Nähe||nearby
|gegenüber||opposite
die|Innenstadt|-¨e|city centre
|zu Fuß||on foot` }
};

export const TOPICS: Topic[] = Object.entries(RAW).map(([id, t]) => ({
  id,
  title: t.title,
  icon: t.icon,
  words: t.words
    .trim()
    .split("\n")
    .map((line, i) => {
      const [art = "", word = "", extra = "", en = ""] = line.split("|");
      return { id: `${id}-${i}`, art, word, extra, en };
    }),
}));

export const getTopic = (id: string) => TOPICS.find((t) => t.id === id);

export function label(w: Word) {
  if (w.art === "pl") return `die ${w.word}`;
  return w.art ? `${w.art} ${w.word}` : w.word;
}

export const isNoun = (w: Word) => ["der", "die", "das"].includes(w.art);
