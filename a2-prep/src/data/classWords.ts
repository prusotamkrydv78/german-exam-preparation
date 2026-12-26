// Words from the learner's own class chapters (Kapitel 4–6), kept separate from the main list.
// Format per line: art|word|extra|english   (extra = plural for nouns, Perfekt for verbs)
import type { Topic, Word } from "./vocab";

const RAW: Record<string, { title: string; icon: string; note: string; lines: string }> = {
  k4: {
    title: "Kapitel 4 · Feelings & celebrations",
    icon: "🎉",
    note: "Feelings, celebrations, reflexive verbs",
    lines: `
|aufgeregt||excited, nervous (person)
|aufregend||exciting (thing)
|bestehen|hat bestanden|to pass (an exam); bestehen aus = to consist of
der|Führerschein|-e|driving licence
das|Gepäck||luggage (no plural)
das|Gefühl|-e|feeling
|gratulieren|hat gratuliert|to congratulate (jdm zu + Dat)
|nervös||nervous
der|Platz|-¨e|place, space, square
|schmücken|hat geschmückt|to decorate
der|Schulranzen|-|school bag
der|Sieg|-e|victory
|stolz||proud (auf + Akk)
|genervt||annoyed
|traurig||sad
|unglücklich||unhappy
die|Laune|-n|mood (gute/schlechte Laune)
die|Absage|-n|rejection, cancellation
die|Karte|-n|card, map, ticket
die|Liebe||love
die|Zukunft||future
|stehen|hat gestanden|to stand
|sich bedanken|hat sich bedankt|to thank (für + Akk)
|sich ärgern|hat sich geärgert|to get annoyed (über + Akk)
|entscheiden|hat entschieden|to decide
|sich erinnern|hat sich erinnert|to remember (an + Akk)
|hoffen|hat gehofft|to hope (auf + Akk)
|sich unterhalten|hat sich unterhalten|to talk, chat (über + Akk)
die|Ahnung|-en|idea, clue (keine Ahnung!)
|sich ausruhen|hat sich ausgeruht|to rest
|sich langweilen|hat sich gelangweilt|to be bored
|sich streiten|hat sich gestritten|to argue
|beruhigen|hat beruhigt|to calm down, reassure
die|Freude|-n|joy
|riesig||huge, enormous
|wahr||true
|fallen|ist gefallen|to fall
|unangenehm||unpleasant
|ärgerlich||annoying
|erkennen|hat erkannt|to recognise, realise
|außerdem||besides, in addition
das|Feuerwerk|-e|fireworks
der|Norden||north
|weltweit||worldwide
|kostenlos||free of charge
|anbieten|hat angeboten|to offer
|fremd||unfamiliar, foreign
|niemand||nobody
|nirgends||nowhere
|öffentlich||public
|sauer||angry; sour
|schlimm||bad, serious
|unterrichten|hat unterrichtet|to teach
der|Verkehr||traffic
die|Währung|-en|currency
die|Zeile|-n|line (of text)
das|Gegenteil|-e|opposite
|unwichtig||unimportant
|austauschen|hat ausgetauscht|to exchange, replace`,
  },
  k5: {
    title: "Kapitel 5 · Offices & services",
    icon: "🏛️",
    note: "Authorities, forms, money, jobs",
    lines: `
das|Amt|-¨er|public office
die|Behörde|-n|authority, government agency
das|Verkehrsmittel|-|means of transport
der|Antrag|-¨e|application (einen Antrag stellen)
|aufräumen|hat aufgeräumt|to tidy up
|ausfüllen|hat ausgefüllt|to fill in (a form)
|bedienen|hat bedient|to serve; to operate
der|Fahrer|-|driver (die Fahrerin)
|sich kümmern|hat sich gekümmert|to take care of (um + Akk)
|leeren|hat geleert|to empty
|pflegen|hat gepflegt|to care for, look after
|prüfen|hat geprüft|to check, examine
die|Sicherheit|-en|safety, security
|ausgeben|hat ausgegeben|to spend (money)
die|Aushilfe|-n|temporary helper
|erledigen|hat erledigt|to get done, deal with
|eröffnen|hat eröffnet|to open (a new shop, account)
der|Lohn|-¨e|wage
|sich vorstellen|hat sich vorgestellt|to introduce oneself; sich (Dat) etw. vorstellen = imagine
|sich bewerben|hat sich beworben|to apply (um eine Stelle)
|neben||next to (+ Dat/Akk)
die|Teilzeit||part-time
pl|Unterlagen||documents, papers
|erwarten|hat erwartet|to expect
|bunt||colourful
der|Gedanke|-n|thought (des Gedankens)
der|Bescheid|-e|official notice; Bescheid sagen = let know
die|Zutat|-en|ingredient
|abgeben|hat abgegeben|to hand in
|beantragen|hat beantragt|to apply for (a passport)
der|Betrag|-¨e|amount, sum
die|Geldbörse|-n|wallet, purse
der|Kredit|-e|loan, credit
|melden|hat gemeldet|to report, register
|verlängern|hat verlängert|to extend, renew
|abheben|hat abgehoben|to withdraw (money)
die|Grenze|-n|border, limit
|gültig||valid
das|Visum|Visa|visa
|bitten|hat gebeten|to ask, request (um + Akk)
|ausdrucken|hat ausgedruckt|to print out
|leihen|hat geliehen|to lend; sich etw. leihen = borrow
der|Stadtplan|-¨e|city map
der|Angestellte|-n|employee (ein Angestellter)
das|Gebäude|-|building
das|Gesetz|-e|law
der|Maler|-|painter (die Malerin)
die|Ruhe||quiet, peace, rest
die|Verwaltung|-en|administration`,
  },
  k6: {
    title: "Kapitel 6 · Travel & work",
    icon: "🚆",
    note: "Train travel, jobs, workplace",
    lines: `
der|Ärger||trouble, annoyance
|sich beeilen|hat sich beeilt|to hurry
|klappen|hat geklappt|to work out
die|Rückfahrt|-en|return journey
|beraten|hat beraten|to advise
die|Tätigkeit|-en|activity, job
|zurückkommen|ist zurückgekommen|to come back
die|Bahndurchsage|-n|train announcement
der|Fahrplan|-¨e|timetable
der|Schalter|-|counter; switch
der|Wagen|-|carriage, car
|einfach||simple; one-way (einfache Fahrt)
der|Gang|-¨e|corridor, aisle
|hin und zurück||there and back, return
|nebeneinander||next to each other
|erleben|hat erlebt|to experience
|genau||exact(ly)
der|Trainer|-|coach (die Trainerin)
|fantastisch||fantastic
|preiswert||good value, cheap
|beruflich||work-related
die|Chance|-n|chance, opportunity
|einige||some, several
|erfolgreich||successful
die|Freiheit|-en|freedom
das|Gehalt|-¨er|salary (monthly)
der|Lastwagen|-|truck
der|Lkw|-s|truck
die|Leiter|-n|ladder (der Leiter = manager!)
|möglich||possible
|nun||now, well
|nutzen|hat genutzt|to use
das|Risiko|Risiken|risk
|selbstständig||self-employed, independent
der|Übersetzer|-|translator (die Übersetzerin)
die|Umwelt||environment
|schwanger||pregnant
|häufig||often, frequent
der|Schritt|-e|step
das|Blatt|-¨er|sheet; leaf
|deutlich||clear(ly)
|sich konzentrieren|hat sich konzentriert|to concentrate
|lächeln|hat gelächelt|to smile
|stören|hat gestört|to disturb
|ausrichten|hat ausgerichtet|to pass on (a message)
|hinterlassen|hat hinterlassen|to leave (a message)
die|Rückmeldung|-en|feedback, reply
|verändern|hat verändert|to change
der|Arbeitstag|-e|working day
|befristet||temporary, fixed-term
der|Betrieb|-e|company, business
|erreichbar||reachable
die|Fabrik|-en|factory
|fest||firm; permanent (feste Stelle)
|problemlos||without problems
|unnötig||unnecessary
|virtuell||virtual
|wissen|hat gewusst|to know (a fact)
|zunehmen|hat zugenommen|to increase; to gain weight
die|Zusammenarbeit||cooperation
die|Verwendung|-en|use`,
  },
};

const slug = (s: string) =>
  s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CLASS_TOPICS: (Topic & { note: string })[] = Object.entries(RAW).map(([id, t]) => ({
  id,
  title: t.title,
  icon: t.icon,
  note: t.note,
  group: "class",
  words: t.lines
    .trim()
    .split("\n")
    .map((l): Word => {
      const [art, word, extra, en] = l.split("|");
      return { id: `class-${id}-${slug(`${art}-${word}`)}`, art, word, extra, en };
    }),
}));

export const getClassTopic = (id: string) => CLASS_TOPICS.find((t) => t.id === id);
