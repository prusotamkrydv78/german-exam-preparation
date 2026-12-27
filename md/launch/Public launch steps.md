# Public launch steps

The app is built. These steps need a person. Do them in this order, and not before your own exam in January.

## 1. Permission
- [ ] Ask your class teacher which book the handout comes from (letter 1). Until you have written permission, the class words stay out of the public edition. The build already leaves them out.
- [ ] Ask the Goethe-Institut the question in letter 2. Until they answer, never mark words as "official Goethe words".

## 2. Checking
- [ ] German teacher: `a2-prep/content-src/sheets/german-teacher.csv` (838 words)
- [ ] Nepali speaker who knows German: `a2-prep/content-src/sheets/nepali-reviewer.csv`
- [ ] Save the filled sheets as CSV (UTF-8) and import them (see the README)
- [ ] If more than 2% of the first 200 words need a correction, check every word before launch

You don't need all 838 to start. **Finish 100 words first**, about one or two topics, and test with those.

## 3. Sound
- [ ] Listen to 20 words and 20 sentences. A computer made the voice, and nobody has listened to it yet.
- [ ] Start with the sentences for these words. A speech recogniser checked 488 of the 838 sentences and heard these differently: Film, Fernsehen, Hemd, joggen, Park, Suppe, Speisekarte, weinen, wehtun, Zahn, Größe, Verein, Schlafzimmer, Wetter, Milch, Hunger. It makes mistakes too, so trust your ears.
- [ ] Note wrong ones with the flag in the app

## 4. Real phones
Test on 5 to 10 common Android phones and one iPhone:
- [ ] The first lesson opens and sounds play
- [ ] Settings, "Save lessons", then flight mode: a lesson still opens
- [ ] "Add to home screen" works
- [ ] Copy a backup code on one phone and restore it on another
- [ ] Nepali text is easy to read

## 5. Put it online
- [ ] Choose an email address for mistake reports. Use a new one, because everyone will see it.
- [ ] Put the database, backend and website online: see `Hosting the app.md`
- [ ] Reports of mistakes and of bad behaviour arrive in Account → For moderators
- [ ] Leave "Goethe" out of the web address, the app name and the icon

## 6. Small test, one week
- [ ] Share it with two or three class groups (message below)
- [ ] After 7 days, ask everyone to open Settings, "Share my week" and send the text
- [ ] Count: how many started, and how many practised on 3 or more days
- [ ] Compare "Remembered" for people who use Nepali and people who use English
- [ ] Fix the reported mistakes first, then invite more people

**Decide before you start.** My suggestion: if fewer than 3 of 10 people practise on 3 or more days, talk to them and improve the app before you check more words. That number is a judgement, not research.

## Before you say "the first Nepali app"
- [ ] Search Google Play by hand on a phone in Nepal. The research could not do this.

---

## Letter 1: class teacher

> Dear [name],
>
> I am building a free website that helps learners in Nepal practise German A2 words. For my own study I typed in the words from our class handout (Kapitel 4 to 6).
>
> May I ask two things?
> 1. Which book do these words come from, or did you write the list yourself?
> 2. If the list is yours, may I use it on the public website, with your name if you like?
>
> Until I have your written answer, the handout stays out of the public website.
>
> Thank you,
> [your name]

## Letter 2: Goethe-Institut

> Sehr geehrte Damen und Herren,
>
> ich entwickle eine kostenlose, unabhängige Website, mit der Lernende in Nepal deutschen Wortschatz auf dem Niveau A2 üben können.
>
> Ich möchte gern wissen: Darf ich bei einzelnen Wörtern angeben, dass sie auch in Ihrer „Wortliste Goethe-Zertifikat A2“ vorkommen? Ich würde keine Beispielsätze und keine Texte aus der Liste übernehmen und klar schreiben, dass die Website nicht mit dem Goethe-Institut verbunden ist.
>
> Falls dafür eine Genehmigung nötig ist: An wen kann ich mich wenden?
>
> Mit freundlichen Grüßen
> [Ihr Name]

## Instructions for the two checkers

> Thank you for helping. Each row is one word. Please write **yes** in the column "ok?" when everything in the row is right. When something is wrong, write the right version in "correction".
>
> **German teacher:** Are the article, the plural or Perfekt, the English meaning and the sentence right? Does the sentence sound natural and fit A2?
>
> **Nepali reviewer:** Is the Nepali meaning right for this sentence? Is it a word that people really use?
>
> Please don't change the columns "id" and "hash". You don't have to finish everything. Even 100 rows help.

## Message for class groups

> Hi! I made a free website to practise German A2 words, with Nepali meanings and example sentences. It is free, without ads, and you can start without an account. Then your data stays on your phone. With a free account your progress is saved and you can learn in groups.
>
> Link: [link]
>
> Please try it for one week. If a word looks wrong, tap the small flag. After 7 days, open Settings, tap "Share my week" and send me the text. It has no name in it.
>
> It is independent practice and not from the Goethe-Institut.
