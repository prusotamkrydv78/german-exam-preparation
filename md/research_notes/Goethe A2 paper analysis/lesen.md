# Goethe-Zertifikat A2 (Erwachsene), LESEN: analysis of real papers

Exam: 30 min, 4 Teile, 20 items, every item a/b/c except Teil 4 (match to a–f, one "X"). Answers go on the Antwortbogen at the end, so leave time to copy them over. No dictionary.

## Sources actually read (text extracted with pypdf)

| ID | Paper | URL | Status |
|---|---|---|---|
| **UE01** | Goethe A2 Übungssatz 01 Erwachsene (Vs0.6_050526, current) | https://www.goethe.de/pro/relaunch/prf/materialien/A2/A2_Uebungssatz_Erwachsene.pdf | official, full |
| **MS** | Goethe A2 Modellsatz Erwachsene (Vs5.1_050525) | https://www.goethe.de/pro/relaunch/prf/materialien/A2/A2_Modellsatz_Erwachsene.pdf | official, full |
| **NW** | Klett *Netzwerk A2 Prüfungstraining Goethe-Zertifikat* (Dengler/Rusch et al.) | https://www.klett-sprachen.de/download/10108/Netzwerk_A2_Pruefungstraining_Goethe_Zertifikat.pdf | publisher, real format; Teil 4 only partly extracted |
| **FIT** | Goethe A2 **Fit** (Jugendliche) Übungssatz 01 Lesen (Vs0.5_220121) | https://maken.wikiwijs.nl/bestanden/1295348/Lesen%20%C3%9Cbungssatz%20Goethe%20A2.pdf | official content, 3rd-party mirror |

Notes:
- The swiss-exams link and the older goethe.de `/prf/de/...` links returned HTML error pages. The `/pro/relaunch/prf/materialien/A2/` path works with a browser User-Agent.
- The official answer keys are image crosses that pypdf cannot extract. **I worked out the answers below myself from the texts.** They are high-confidence, but check them against the Lösungen page in the PDFs.
- I could not get Hueber or Cornelsen PDFs.
- FIT has the same 4-part format, with "du" instead of "Sie" and teen topics (holidays, school, host family). Adults sit the Erwachsene version, which uses "Sie" and adult topics (job, moving house, Kaufhaus, restaurants).

---

## TEIL 1: newspaper or magazine article, 5 MC items (about 200–250 words)

### Topics
| Paper | Text | Topic |
|---|---|---|
| MS | "Der TV-Koch Stefan Berger": portrait | life and career of a cook: restaurant, training, world trip, TV show |
| UE01 | "Essen im Job": report with quotes | healthy eating at work; a company builds kitchens for staff |
| NW | "Das Café ist mein Leben" (Clara Bertold) | portrait: café owner, career, future plans |
| FIT | "Spaß in den Ferien" | free holiday sports programme in the city park |

**Pattern:** most often a **portrait of a person and their career** (Ausbildung → Reise/Pause → eigenes Lokal → Pläne/Berühmtheit), or a short report with **quotes from 2–3 people**. Example 0 is usually "Der Text informiert über …". In MS, item 5 asks for the topic of the whole text.

### Item stems (real)
- "Die Gäste im ‚Bremer Lokal' …" / "Stefan Berger möchte …" / "Sofort nach der Ausbildung …" / "Stefan Berger ist bekannt durch …" / "Dieser Text informiert über …" (MS)
- "Ungesundes Essen …" / "In der Pause …" / "In der Firma Gutbrecht …" / "Lena findet die Idee gut, weil …" / "Der Chef der Firma ist zufrieden, weil …" (UE01)
- "Am Abend möchte Clara …" / "Nach der Schule …" / "Das Café ist bekannt, weil …" / "Clara will bald …" (NW)

Items follow the **order of the text**: roughly one item per paragraph or quote.

### Distractor tricks (with real examples)
1. **A word from the text, wrong fact.** MS Q1: the text says "Man muss unbedingt vorher anrufen und einen der wenigen Tische bestellen".
   - b "müssen anrufen und **Essen** bestellen" is wrong.
   - c "sollen Plätze reservieren" is right: Tisch bestellen = reservieren.
2. **Paraphrase in the right answer, original words in the wrong one.** NW tip: *"Auch die Wörter aus den falschen Antworten können im Text stehen."*
3. **Time order, "sofort/gleich danach".** MS Q3 "Sofort nach der Ausbildung …":
   - The text: "lernte dann in einem großen Hotel kochen. Nach der Berufsausbildung brauchte er erstmal eine zweijährige Pause. Er fuhr durch die Welt".
   - The answer is c (lange Reise).
   - a (Hotel) happened *before*. b (kaufte Restaurant) came *three years later*.
   - NW Q2 works the same way: "Gleich danach hat sie das Café eröffnet".
4. **Negation or rejected option.** MS Q2: the text says "Er … will aber kein zweites Lokal aufmachen. ‚Klar, ich könnte vielleicht reich damit werden, aber ich habe mich bewusst dagegen entschieden.'"
   - The answer is c "nur ein Restaurant haben".
   - The traps are a (neues Restaurant) and b (mehr Geld), both mentioned in the text.
5. **"Früher" vs "jetzt".** UE01 Q2: the text says "**Früher** war ich mit den Kollegen mittags im Restaurant. Aber **im Moment** habe ich dafür keine Zeit."
   - The answer is b "hat Theo nur wenig Zeit".
   - a (Restaurant) is past. c (Salat): the text says "gesunde Salate gibt es dort **nicht**".
6. **Who does what.** UE01:
   - Q3: "Die Firma … hat … Küchen gebaut", not "die Mitarbeiter bauen".
   - Q4: "man muss … die Küche putzen, das machen die Kollegen und ich nicht so gern". So a "die anderen putzen" is a trap.
7. **Positive vs negative point (aber).** UE01 Q5: the Chef says "Klar, die Küchen waren **nicht billig**. Aber jetzt gibt es mehr Kontakte. Die Arbeit in den Teams ist besser. Schwierig ist, dass die Mittagspause jetzt ziemlich lange dauert."
   - The answer is a "gut zusammenarbeiten".
   - b (lange Pausen) is the *problem*. c (nicht viel gekostet) is the opposite of the text.
8. **Famous people vs the person himself.** MS Q4: "Die meisten kennen ihn aber erst durch seine Fernsehshow". In the show, Sänger und Schauspieler visit him. So b "Lieder und Filme" is a trap.
9. **Generalisation.** FIT Q5: "zum ersten Mal auch im Winter". So "gibt es immer auch im Winter" is wrong, and "findet dieses Jahr zum ersten Mal statt" is wrong. The answer is "immer mehr Kinder".
10. **Prohibitions.** NW Q4: "Handys sind verboten". So "telefonieren" is wrong. "liefert auch Essen … für Feste" means "Essen für Feiern bestellen", not "Feste feiern" in the café.

### Derived answers
- MS: 1c 2c 3c 4a 5a
- UE01: 1b 2b 3c 4b 5a
- NW: 1c 2b 3b 4c 5a
- FIT: 1c 2b 3a 4a 5c

### Grammar in Teil 1 texts
- **Präteritum dominates the biographies**:
  - "Stefan Berger **wurde** 1968 im Rheinland **geboren**, **war** auf der Realschule und **lernte** dann …"
  - "**brauchte** er erstmal …", "Er **fuhr** durch die Welt, **hatte** verschiedene Jobs"
  - "**kam** er dann nach Bremen", "**nahm** die Stelle **an**", "**kaufte**"
  - Know the irregular Präteritum forms: fuhr, kam, nahm, war, hatte, wurde.
- **Perfekt in quotes**: "ich habe mich bewusst dagegen **entschieden**", "habe … zwei Kilo **verloren**", "Vor fünf Jahren **hat** sie die Schule **beendet**".
- **Nebensätze**:
  - wenn: "wenn man in seinem Restaurant essen möchte", "wenn man Probleme mit der Gesundheit bekommt"
  - weil: "weil es schnell geht"
  - dass: "Ihre Eltern wollten, **dass** sie in einer Bank arbeitet", "Schwierig ist, dass …"
  - Relativsatz: "Gerichte, **von denen** man vorher noch nie gehört hat"
  - auch wenn: "Auch wenn ich mich danach schlecht fühle"
- **Konjunktiv II**: "ich **könnte** vielleicht reich damit werden".
- **Passiv / werden**: "wird das auch für die Firmen schnell teuer" (werden = become). Real Passiv is rare.
- **Temporal markers to watch**: früher, im Moment, jetzt, erstmal, dann, drei Jahre später, sofort/gleich nach, vor fünf Jahren, bald, zum ersten Mal.
- **Adverbs that can flip an answer**: unbedingt, dauernd, bewusst, nicht nur … sondern, außerdem, leider, zum Glück.

### Decisive vocabulary
das Gericht (dish), die Speise, der Gast, (einen Tisch) bestellen/reservieren, das Lokal, aufmachen/eröffnen, die (Berufs)Ausbildung, die Realschule, die Stelle annehmen, die Sendung/Fernsehshow, das Rezept, der Berufsweg, fett, süß, gesund/ungesund, fehlen (be absent), der Mitarbeiter, der Chef, die Mittagspause, putzen, billig/teuer, kostenlos, zufrieden, sich bewerben, liefern, verboten, sammeln, beliebt, berühmt/bekannt.

---

## TEIL 2: information board or programme, 5 items, "In welchen Stock / Halle / Wohin?" (a/b/c, c = "anderer Stock/andere Halle")

### Topics
| Paper | Text | Question |
|---|---|---|
| MS | Informationstafel **Kaufhaus Alexa** (UG, EG, 1.–4. Stock) | In welchen Stock gehen Sie? |
| UE01 | **Reisemesse** "Reisen international", Halle A–E with time slots | Wohin gehen Sie? |
| NW | **Messe Freizeit und Urlaub**, Halle A–E (with Stock/Erdgeschoss) | In welche Halle gehen Sie? |
| FIT | **Freizeitprogramm** of an event: 5 places with weekday and time | Welcher Ort passt? |

### Question patterns
- Every item is a **situation, never the keyword itself**:
  - "Sie möchten einer Freundin **Rosen** schenken." → look for *Blumenladen*
  - "Sie möchten Ihre **Urlaubsbilder drucken lassen**." → *Fotoservice*
  - "Sie möchten **einen Tee trinken** gehen." → *Café*
  - "Sie wollen Ihre **Schuhe reparieren lassen**." → *Schuhwerkstatt*
  - "Sie suchen eine **Laufhose** für Ihren Bruder zum Geburtstag." → *Sportkleidung*
  - "Sie suchen ein **Sofa**." → *Möbel für Wohnzimmer*
- **The two listed options are often traps.** The right answer is often c "anderer Stock/Halle". In MS, 2 of 5 items are c, plus the example.

### Distractor tricks (MS Kaufhaus; levels derived from the text order)
- Layout:
  - 4. St: Bücher, Geschenke, Café, Friseur
  - 3. St: Elektronik, **Sportkleidung**, Arbeitskleidung
  - 2. St: **Herrenmode**, Möbel
  - 1. St: Damenmode, Kinder, **Schuhe**, Geschirr
  - EG: Information, Schmuck, Schreibwaren, **Schuhwerkstatt**, Schlüsseldienst, **Blumenladen**
  - UG: Bäcker, Supermarkt, **Fotoservice**, Reisebüro, Geldautomat
- **Q9: Schuhe reparieren.** Option a "1. Stock" (Schuhe = buying) is the trap. The answer is b EG (Schuhwerkstatt).
- **Q10: Laufhose für Bruder.** Option b "2. Stock" (Herrenmode) is the trap. The answer is a 3. Stock (Sportkleidung).
- **Q6: Rosen.** Option b "4. Stock" (Geschenke) is the trap. The answer is c (Blumenladen EG).
- **Q8: Tee trinken.** Option b UG (Supermarkt/Bäcker) is the trap. The answer is c (Café, 4. Stock).
- **Q7: Bilder drucken.** Option a 3. Stock (Drucker!) is the trap. The answer is b UG (Fotoservice).
- **Rule:** the word in the trap level matches the object (Schuhe, Drucker, Herren). The right level matches the **action** (reparieren, drucken lassen, laufen = Sport, trinken = Café).

UE01 Reisemesse (derived):
- **Q6: "nicht viel Geld ausgeben."** The answer is D "Buchen übers Internet – online Geld sparen". Trap: A "So ist Ihr Geld im Urlaub sicher".
- **Q7: "für Ihren Großvater eine Reise buchen."** The answer is E "Busreisen in Europa für Menschen ab 50". Trap: A book presentation "Mit Großvater unterwegs".
- **Q8: "Reiseangebot für Ihr 16-jähriges Kind."** The answer is E "Ferienreisen für Schüler – ganz ohne Eltern". Traps: B "Ferienjobs für Schüler ab 16" (job, not trip) and C "Gruppenreisen für Schulklassen".
- **Q9: "Sie haben sich wehgetan und suchen einen Arzt."** The answer is c, Halle C "Apotheke und Arzt" (a real doctor). Traps: A and B only have *talks* about doctors ("mit dem Arzt in die Ferien", "Das sagt der Arzt").
- **Q10: "mit dem Zug verreisen."** The answer is D "Urlaubsangebote mit Bus, Bahn oder Fähre". Traps: C photo exhibition of trains, A book about trains.
- **Rule:** a **talk, exhibition or book ABOUT X is not X**. Ask whether you can actually *do or buy* it there.

NW Messe:
- "etwas trinken und hungrig": C (Cafeteria und Restaurant)
- "Meer": E (Badeurlaube, Ostsee)
- "Sprachkurs Tochter": D (Italienisch lernen im Tessin)
- "zu Hause trainieren": B (alles für Fitness)
- "bequeme Möbel für den Garten": C (Gartenmöbel). Trap: A Campingmöbel.

FIT programme (derived):
- **"gegen deinen Vater Fußball spielen."** The answer is Rathausplatz "Fußballtag für Erwachsene und Kinder". Traps: TSV "8 bis 14 Jahren" only, Schulzentrum "Ausstellung Fußbälle".
- **"in der Natur unternehmen."** The answer is c "anderer Ort" = TSV "joggen durch den Stadtwald". Trap: option a "Schulzentrum **Stadtwald**" (the name only!).
- **Instrument:** Schulzentrum "Anfängerunterricht auf der Gitarre". Trap: Konzerthaus (you only listen there).
- **Sprache:** Konzerthaus "Studentengruppen stellen Sprachen vor". Trap: Sprachschule "Information für Sprachlehrer zur Bewerbung".
- **besser tanzen lernen:** c, TSV "Kurs mit unseren besten Tänzern". Traps: Disko, Hip-Hop-Konzert.

### Grammar
- Mostly **noun lists, no sentences**.
- **lassen + Infinitiv** in the items: "drucken lassen", "reparieren lassen". You must know that this means a service.
- Reflexive: "Sie haben sich wehgetan".

### Must-know sign and floor vocab
- **Levels**: das Untergeschoss (UG), das Erdgeschoss (EG), der 1./2. Stock, das Obergeschoss, die Etage; die Halle, der Saal, der Eingang/Ausgang, der Aufzug.
- **Kaufhaus departments**:
  - Damen-/Herrenmode, Unterwäsche, Nachtwäsche, Babybekleidung, Kinderwagen
  - Geschirr, Besteck, Töpfe und Pfannen, Gläser, Möbel, Teppiche, Lampen, Gardinen, Kissen, Decken, Stoffe, Handtücher
  - Schreibwaren, Glückwunschkarten, Schmuck, Uhren, Parfüm, Kosmetik, Reiseführer, Spielsachen
  - Koffer, Brieftasche, Geldbeutel, Putz- und Waschmittel, Zeitschriften
- **Services**: Fotoservice, Schuhwerkstatt, Schlüsseldienst, Blumenladen, Friseur, Nagelstudio, Reisebüro, Geldautomat, Kunden-WC, Information, Kasse, Fundbüro, Apotheke, Verleih.
- **Messe and programme words**: Informationsveranstaltung, Ausstellung, Buchvorstellung, Gespräch, Vortrag, Anmeldung, Ermäßigung, Kreuzfahrt, Fähre, Feriencamp, Gruppenreise, ab 16/ab 50, ohne Eltern, Campingbedarf, Zelt, Schlafsack, Wohnmobil.

---

## TEIL 3: private email, 5 MC items

### Topics
| Paper | Writer → reader | Topic |
|---|---|---|
| MS | Gülcan → Sonja | first 4 weeks studying in Hamburg; WG; Literaturkurs; Sonja's visit in March |
| UE01 | Marta → Rosa | moved flat (Umzug); shorter commute by bike; neighbour's cat; Gästezimmer; Rosa in Paris |
| NW | Ayla → Valerija | paragliding club: times, lessons, fitness trainer, pub, Valerija's visit in July |
| FIT | Maria → Laura | exchange student in North Germany: host family, dog, friend's birthday present |

**The fixed structure:**
1. Greeting and situation (how long somewhere, what is new)
2. Detail 1 (people/organisation)
3. Living/daily routine
4. Hobby or problem
5. **Future plans or visit**

The last item (Q15) is almost always about the **visit or plan** (where to sleep, what to do).

### Stems
- "Gülcan sagt über ihr Leben in Hamburg, dass …", "In der Wohnung …", "Gülcan ist es wichtig …", "Im März …"
- "Marta hatte beim Umzug …", "Auf dem Weg zur Arbeit kann Marta jetzt …", "Rosa kann während ihres Besuchs …", "Marta möchte bald …"
- "Wann treffen sich die Teilnehmer?" (NW), "Was soll Laura machen?" (FIT)

### Distractor tricks
1. **A fear that turned out wrong.** UE01 Q11: "Zuerst habe ich gedacht, dass ich das falsche Auto gemietet habe … Aber am Umzugstag hat alles gut geklappt, denn viele meiner Freunde haben mitgeholfen."
   - The answer is b "keine Probleme".
   - a (falsches Auto) and c (nicht genug Leute) are traps.
2. **Früher vs jetzt.** UE01 Q12: "**Früher** musste ich … mit zwei verschiedenen Straßenbahnen fahren oder den Bus nehmen" … "jetzt mit Fahrrad in zehn Minuten".
   - The answer is c "mehr Zeit sparen".
3. **Wish vs reality.** UE01 Q13: "Ich wollte ja auch immer eine eigene Katze, aber … der Vermieter [hat] das leider nicht erlaubt". The cat belongs to the neighbours. The old landlord was the problem.
   - So a and c are wrong. The answer is b "freundliche Nachbarn" ("Zum Glück sind die neuen Nachbarn nett").
4. **"Nicht mehr wie sonst".** UE01 Q14: "Dann musst du nicht mehr wie sonst im Hotel übernachten". "Meine Eltern … würden dich gern wiedersehen" does not mean she sleeps there.
   - The answer is c "in Martas Wohnung schlafen".
5. **Someone else did it.** UE01 Q15: "Mein **Bruder** war letztes Jahr dort zum Französischlernen … wenn ich dich dort besuche".
   - The answer is c "Paris kennenlernen".
   - a (Bruder besuchen) and b (Französisch lernen) are traps.
6. **jeder vs alle.** MS Q13: "Immer freitags kocht **einer von uns** etwas aus seinem Land und wir essen zusammen".
   - The answer is c "kocht jeder einmal für die anderen".
   - a "kochen alle zusammen" is the trap.
7. **Campus vs city.** MS Q12: "Sie haben uns die Uni gezeigt … Hamburg habe ich dann **alleine** … kennengelernt".
   - The answer is a "den Neuen die Hochschule gezeigt". Note the synonym Uni = Hochschule.
   - b "Stadtführung" is the trap.
8. **"Stört mich".** MS Q14: "oft auch Englisch … aber mich stört das ein bisschen. Ich möchte … möglichst viel Deutsch lernen".
   - The answer is b.
9. **Somebody else's room.** MS Q15: "Du kannst dann bei Mario schlafen … er fährt in den Ferien nach Hause".
   - The answer is c "übernachtet in Marios Zimmer".
   - a "besuchen Mario zu Hause" is the trap. "an die Ostsee" for one afternoon is not "Urlaub am Meer".
10. **Time arithmetic.** NW: "seit zwei Monaten will ich dir schreiben … seit vier Wochen in dem Verein" and "immer freitags um acht Uhr" means "Wöchentlich am Freitagabend". Also "im Juli zu mir kommst" means in summer Valerija visits, whereas "ab April" is the flight training.
11. **FIT tricks**:
    - Q12 "nach draußen mit Bella, dem Hund" → sich um das Haustier kümmern. Trap: "Die Arbeiten im Haushalt teilen sich die Eltern".
    - Q14: "Krimi … vor zwei Wochen in der Bibliothek ausgeliehen" → *Geschenk suchen*, not "Buch ausleihen".
    - Q15: "Sag ihr, ich denke an sie" → "Ihre Mutter grüßen". Maria will call, not Laura.

### Derived answers
- MS: 11c 12a 13c 14b 15c
- UE01: 11b 12c 13b 14c 15c
- NW: 1c 2b(?) 3c 4b 5b
- FIT: 11a 12c 13a 14c 15a

### Grammar in emails (most varied grammar of all four Teile)
- **Perfekt everywhere**: "Letzte Woche war der Termin", "habe gedacht", "hat alles gut geklappt", "haben mitgeholfen", "Ich habe ihr ein bisschen Wurst gegeben", "haben … gemacht", "habe … kennengelernt".
- **Präteritum of modals and sein/haben**: "**musste** ich … fahren", "Ich **wollte** ja auch immer …", "Mein Bruder **war** …", "musste ich erst einmal lernen".
- **Nebensätze**:
  - dass: "ich habe dir ja erzählt, **dass** ich umziehe"
  - indirect question: "lernen, **wie** ich ein Zimmer finde und **wo** ich was einkaufen kann"
  - obwohl: "**obwohl** wir nur eine winzig kleine Küche haben"
  - wenn: "**wenn** ich dich dort besuche"
  - Relativsatz: "den Bus …, **der** immer so langsam war", "Das ist der Italiener, **der** neben mir wohnt"
  - denn: "**denn** viele meiner Freunde haben mitgeholfen"
- **Konjunktiv II**: "würden dich gern wiedersehen", "Den **müsstest** du mal erleben".
- **Reflexive / separable verbs**: sich einleben, umziehen, mitgeholfen, umsteigen, kennenlernen, sich freuen auf, aufpassen auf.
- **Prepositions**: seit vier Wochen, vor zwei Wochen, im März, ab April, mit dem Fahrrad, in zehn Minuten, bei Mario, nach Hause, an die Ostsee, aus Italien, neben mir, während ihres Besuchs (Genitiv in the item!).
- **nicht nur … sondern auch**: "Wir sprechen … nicht nur Deutsch, sondern oft auch Englisch".

### Email vocabulary
- **Openings and closings**: Liebe/Lieber …, Hi …, Wie geht's dir?, Schreib mir bald!, Bis dann, Liebe/Viele Grüße, Ich freue mich auf deinen Besuch.
- **Life events**: umziehen/der Umzug, mieten/der Vermieter/die Miete, das Gästezimmer, die Nachbarn, die WG / zusammenwohnen, sich einleben, die Willkommensführung, die Uni/Hochschule, der Dozent, Studierende.
- **Commuting**: umsteigen, die Straßenbahn, mit dem Rad.
- **Discourse words**: übrigens, zum Glück, leider, eigentlich, schade, das stört mich, vermissen, fehlen ("meine Familie fehlt mir"), klappen, einverstanden sein, übernachten.

---

## TEIL 4: 6 ads (a–f), 5 people + example; one person = X (no ad fits)

### Topics
| Paper | Situation | People's needs |
|---|---|---|
| MS | "Sechs Personen suchen im Internet nach **Lokalen**." | breakfast on weekend (ex.), wedding party with many guests, business meal, wine for party at home, guests at home without cooking (catering), child's birthday with cake |
| UE01 | "… interessieren sich für **Musik**" | guitar teacher for son (ex.), info on famous pianist, guitar repair, piano lessons at home, cheap new guitar, go out with friend at weekend for music |
| NW | "… suchen nach **Theater**-Anzeigen" | actress who speaks French (ex.), eat + see play after work, info on director job, trousers/shirts for actors, cheap class trip, theatre history |
| FIT | teens look for **summer holiday** offers | family holiday with 5-year-old (ex.), earn money, nature+technology with international youth, volunteer unpaid, trip with sports mates after Abitur, alone to the sea |

### Derived answers
- **MS (a Torten/Spielplatz, b Catering, c intern. Restaurant hinter Rathaus, d Frühstück am Fluss, e indoor playground, f Teufelsmoor 150 Pers.):** 16f 17c 18**X** 19b 20a
- **UE01 (a Kinder-Gitarrenkurs, b Philharmonie concert, c Instrumentendoktor, d piano-heidmann, e home teacher, f Musik-Flohmarkt):** 16f 17c 18e 19**X** 20b
- **FIT (ex. e):** 16 Finn→d, 17 Anna→**X**, 18 Lena→f, 19 Paul→b, 20 Zoe→c

### Distractor tricks
1. **ALL conditions must match.** NW tip: "Die Anzeige muss auf alle Informationen passen."
2. **Where the action happens.**
   - MS 16, Sarah heiratet "in einem Lokal feiern": the answer is f (Räume für 150 Personen). b is a trap: catering "Egal, wo Sie feiern wollen, wir liefern" does not give her a Lokal.
   - MS 19, Karsten "zu sich nach Hause, nicht kochen": this is the reverse case, so the answer is b (Lieferservice).
3. **Business talk needs calm.** MS 17: c has "ruhigen Garten … direkt hinter dem Rathaus" (in der Stadt). d is a trap: party and live music.
4. **The X item looks almost right.**
   - MS 18 Jens wants wine at home. c has "Beste Weine", but it is a restaurant and does not sell wine to take home.
   - UE01 19 Christiane wants a **new** cheap guitar. f sells used/broken instruments ("kaputte Instrumente … supergünstig"). d has cheap **pianos**, not guitars.
   - FIT Anna wants Natur **und Technik** with international teens. c says "Physik und Chemie vergessen". e (Technik in den Bergen) is for families.
5. **Child-specific vs adult-specific.**
   - UE01 a "Unterricht für Kinder ab 6" is the example (son).
   - e "Ich komme zu Ihnen … Nur für Erwachsene!" goes to Andreas (zu Hause Unterricht). d is a trap: it delivers pianos home.
6. **Information about a famous person vs a concert.** UE01 16 Thomas wants *Informationen über* a famous pianist. The answer is f ("Bücher und Filme über bekannte Musiker"). b is a trap (Tschaikowski concert, "berühmten Künstlers").
   - Susanne, "am Wochenende ausgehen und Musik hören": the answer is b (Samstag 19 Uhr Konzert).
7. **Cake for a child's birthday.** MS 20: the answer is a (Torten, Kuchen, Spielplatz). e is a trap: indoor play with "Geburtstagspartys … Getränke inklusive", but no cake.
8. **Age limits.** FIT b "16 bis 21", c "zwischen 14 und 17 … ohne Eltern". **Paid vs unpaid**: FIT d "erhältst 15 Euro" (Finn, Geld verdienen) vs f "kostenlose Unterkunft" (volunteer).

### Grammar in ads
- Imperatives: "Sprechen Sie uns an!", "Ruft an und fragt nach Tom", "Schreib uns", "Informiere dich unter …", "Kommen Sie zu uns".
- Questions as hooks: "Du hast ein Problem mit deiner Gitarre?", "Sie suchen einen Ort für …?"
- Telegraphic style: "Täglich außer montags von 14 bis 19 Uhr geöffnet", "Alles auch zum Mitnehmen!", "ab 30 € p. P.", "Getränke inklusive".
- Relative clause in items: "Mal anders als die von der Schule organisierte Klassenreise" (participle as adjective).

### Ad vocabulary
- **Opening hours and price**: geöffnet, täglich, außer montags, ab, Öffnungszeiten, Eintritt, kostenlos/gratis, günstig, preiswert, supergünstig, Ermäßigung, Rabatt, p. P. (pro Person), inklusive, zum Mitnehmen.
- **Delivery, booking, contact**: Lieferung/liefern, Anmeldung, Buchung, reservieren, Tischreservierung.
- **Restaurant and party**: Platz für 150 Personen, Familienfest, Firmenfeier, Hochzeit, Kinderbetreuung, Servicepersonal.
- **Repairs and shops**: Werkstatt, reparieren, kaufe und verkaufe, gebraucht/kaputt, Flohmarkt, Unterricht/Kurs für Anfänger, Erfahrung.
- **Housing ads** (not in these papers, but common in A2 Teil 4 practice): Anzeige, Wohnung, Zimmer, möbliert, Nebenkosten, Kaltmiete/Warmmiete, Kaution, qm, Balkon, ab sofort, zu vermieten, Nachmieter, gebraucht, zu verkaufen, VB (Verhandlungsbasis).

---

## Cross-paper recurring patterns
1. **Synonym and paraphrase test**: the right option almost never repeats the text word. Pairs seen:

| Text says | Correct option says |
|---|---|
| Tisch bestellen | reservieren |
| Uni | Hochschule |
| eröffnen | aufmachen |
| Sendung | Fernsehshow |
| Bilder drucken | Fotoservice |
| Rosen | Blumen |
| Laufhose | Sportkleidung |
| übernachten | schlafen |
| nett | freundlich |
| gut zusammenarbeiten | Teamarbeit ist besser |
| unterwegs | Kiosk |
| Haustier | Hund |
| Geschenk | Krimi zum Geburtstag |

2. **Options that copy text words are often wrong**: Schuhe → 1. Stock, Drucker → 3. Stock, "Großvater" in a book title, "Stadtwald" in a school name, "Arzt" in a talk title.
3. **Time and contrast markers decide items**: früher/jetzt, zuerst gedacht … aber, sofort/gleich nach, wollte … aber, nicht mehr wie sonst, zum ersten Mal, immer mehr.
4. **Persons**: who did it (Bruder vs ich, Firma vs Mitarbeiter, einer von uns vs alle).
5. **Teil 2**: the correct answer is "anderer Stock/Halle" about 40% of the time.
6. **Teil 4**: the X person is always plausible-looking. Expect one element (new vs used, at home vs in Lokal, guitar vs piano) to fail.
7. **Order**: Teil 1 and Teil 3 items follow the text order, so read item by item.
8. **Time plan** (suggested): Teil 1 ≈ 8 min, Teil 2 ≈ 5 min, Teil 3 ≈ 7 min, Teil 4 ≈ 7 min, transfer to answer sheet ≈ 3 min.

## MUST-KNOW vocab list (from these papers)
- **Places and signs**: Erdgeschoss (EG), Untergeschoss (UG), Stock/Etage, Halle, Saal, Eingang, Ausgang, Aufzug, Treppe, Kasse, Information, Fundbüro, Kunden-WC, Geldautomat, Schuhwerkstatt, Schlüsseldienst, Blumenladen, Fotoservice, Reisebüro, Apotheke, Schreibwaren, Geschirr, Besteck, Möbel, Damen-/Herrenmode, Sportkleidung.
- **Verbs of service**: reparieren lassen, drucken lassen, bestellen, reservieren, buchen, liefern, mieten, vermieten, anmelden, sich bewerben, ausleihen, umziehen, umsteigen, übernachten, sich kümmern um, aufpassen auf, sich einleben, sparen, ausgeben, verdienen, eröffnen/aufmachen, schließen.
- **Ad and price words**: kostenlos, günstig, preiswert, billig, teuer, Ermäßigung, Rabatt, inklusive, pro Person, gebraucht, neu, kaputt, Angebot, Anzeige, Nebenkosten, Miete, Kaution, möbliert, Öffnungszeiten, geöffnet, außer, täglich, ab sofort.
- **Life and email words**: Ausbildung, Stelle, Beruf, Firma, Mitarbeiter, Kollege, Chef, Mittagspause, Gastfamilie, Haushalt, Haustier, Nachbar, Vermieter, Gästezimmer, Besuch, Geschenk, Ausflug, Umzug, Hochzeit, Feier, Geburtstag.
- **Logic words**: früher, jetzt, im Moment, zuerst, danach, sofort, später, bald, seit, vor, ab, nur, nicht mehr, noch nicht, zum ersten Mal, leider, zum Glück, aber, obwohl, deshalb, denn, trotzdem, außerdem, eigentlich, übrigens.
