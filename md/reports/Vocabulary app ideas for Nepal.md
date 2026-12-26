# Build Nepal's trusted German word trainer

Build a free German A2 word trainer for learners in Nepal. It should work on a cheap phone without internet, and every word should have a checked Nepali meaning, one short sentence and recorded audio. Its plan should start from the learner's exam date and set a daily amount they can really finish. The difference is this combination: the research found good apps for each part except Nepali meanings, but no app that joins them. The biggest work now is not more code or more game modes. It is **checked content, honest review rules and permission to use what you publish**. The present app has a sound base, but three of its habits go against the evidence: it asks for about 53 new words a day, it lets multiple choice mark a word as "known", and it teaches similar words side by side. Fix those first, because the fixes are small and also help your own exam. Then launch publicly with a smaller set of fully checked words, about 700, instead of 1,882 unchecked ones. That 700 is my judgement, not a researched number.

**How to read the evidence labels.** *Strong* = many studies agree. *Medium* = several studies, or one good review with limits. *Weak* = few or small studies, or studies that disagree. *Fact* = a technical or legal rule I can point to. *Judgement* = my reasoning, not tested. "Search summary only" means the researchers saw a claim in search results but did not open the page.

## Good apps teach first, then make you remember

Vocabulary apps follow three models. **Teach, then test** apps show the word first. Memrise shows two new words at a time with a native-speaker video, then asks you to choose, listen, and finally produce the word ([FluentU](https://www.fluentu.com/blog/reviews/memrise-review/)). **Test first** apps start with a gap. Clozemaster hides one word in a sentence and gives 4 points for choosing it but 8 for typing it ([StoryLearning](https://storylearning.com/clozemaster-review)). **Bare schedulers** such as Anki only decide when a card returns, so the learner must make good cards. For A2 beginners, the best mix is to teach the word first and use the sentence gap later.

Two old findings in learning research matter more than any app feature. The first is **spacing**, which means meeting a word again on different days. A review of 48 experiments with 3,411 learners found a medium-to-large effect ([Kim & Webb 2022](https://doi.org/10.1111/lang.12479)). The second is **recall**, which means pulling the answer from memory instead of reading it again. Classroom quizzes raised results by about half a standard deviation, a medium effect, across 222 studies ([Yang et al. 2021](https://doi.org/10.1037/bul0000309)). Both are strong. Results still stay far from perfect: after flashcards, lists, writing and gap-fill, learners later recalled on average only **39% of meanings and 25% of word forms** ([Webb et al. 2020](https://doi.org/10.1111/modl.12671)).

User reviews show what breaks trust. People complain about surprise charges, study modes that disappear, wrong translations and too many reviews. The Goethe-Institut's own word trainer has exam-matched lists for A1–B1, but it scores only 2.8 of 5 from 14 German ratings and costs €59.90 a year ([App Store DE](https://apps.apple.com/de/app/id556856424)). A user of that same app found a wrong Russian translation ([App Store US](https://apps.apple.com/us/app/vocabulary-trainer/id556856424)). Reviews are examples, not a fair sample. They still show that **trust is a feature**.

## Nepal has a small, real audience with no good Nepali option found

Official German data counts **12,355 Nepali nationals in Germany** at the end of 2025 ([Destatis](https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Migration-Integration/Publikationen/Downloads-Migration/statistischer-bericht-auslaend-bevoelkerung-2010200257005.html)). Pressure for exam seats looks high. One independent site reports that about 1,200 people queued for about 187 A2 places on 17 August 2026 ([ausbildungfacts.org](https://ausbildungfacts.org/exam-slots/)). No press or exam-centre confirmation was found, so do not put that number in your marketing.

The German–Nepali apps the research found are translators or dictionaries, not exam word trainers. One was last updated in 2022 and has 4,555 downloads ([chrome-stats](https://chrome-stats.com/d/com.happydev4u.nepaligermantranslator)). The closest free rival is GradGermany, with A1 and A2 web courses but no Nepali ([GradGermany](https://www.gradgermany.com/learn-german)). Mock tests are already crowded, so words are the better place to compete. Nepal's Korean-exam apps suggest the model can work: one has about 288,000 downloads, counted by a third-party tracker ([chrome-stats](https://chrome-stats.com/d/com.epstopikpractice.epstopik)). How it gained users, and what it earns, is unknown.

A2 is a good door but a small room. Vocational training visas usually need **B1** ([ausbildungfacts.org](https://ausbildungfacts.org/visa/)), so an A2-only app loses its learners after a few months. Start with A2, then grow to B1. Build for Android first, at 79.6% of mobile web use, but do not ignore iPhone at 20.4% ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/nepal)).

## Seven parts of the current app should change

I checked these points in the app's code as well as in the research notes. The first three matter most.

| Now | Problem | Change | Evidence |
|---|---|---|---|
| Home says "learn about 53 new ones a day" | With five planned reviews per word, 54 new words a day leads to up to about 270 reviews a day. The app's own daily goal is only 30 answers | Use a daily limit: **20–30 new words** if the exam is about five weeks away, 10–15 if it is months away. Stop new words 5–7 days before the exam | Judgement from load maths. No study gives the "right" number |
| Multiple choice moves a word up the box. Two correct choices, or one correct pair in the matching game for a new word, can make it "known" | Guessing counts as memory. Typing starts only at slot 3 | Choice and matching become warm-ups. Only recall moves a word up. "Known" needs recall on two different days | Strong that recall beats recognition in general ([Rowland 2014](https://doi.org/10.1037/a0037559)); the exact rule is judgement |
| Each group of four new words comes from one topic | Similar words get mixed up: 8.2% mix-ups against 2.7% while learning. Later test scores were almost equal, 22.0% against 22.5% ([Nakata & Suzuki 2019](https://www.cambridge.org/core/product/F58BA8D70385603B9C42E408BFCB8A10)) | Keep topics as labels. Mix each group: one or two topic words plus others. Never introduce opposites together | Weak to medium. The harm is small, so do the cheap version |
| A word can be scheduled past the exam date | The learner may never see it again before the exam | Never let a gap jump over the exam. Give every word one last recall in the final week | Judgement, based on [Cepeda et al. 2008](https://escholarship.org/content/qt0kp5q19x/qt0kp5q19x.pdf?t=lnry4n), which used trivia facts, not German words |
| A right word with a wrong article fails the whole card | Meaning and article are different skills. Goethe's A2 youth specification puts being understood above perfect form ([Goethe](https://goethe.de/pro/relaunch/prf/de/Pruefungsziele_Testbeschreibung_A2_Fit2.pdf)) | Score the article separately | Judgement |
| The phone's own voice reads the word | Chrome on Android can list a German voice that is not installed, then use an **English** voice ([Readium](https://readium.org/speech/docs/WebSpeech.html)) | Ship recorded audio files. Until then, show "No German voice found" when none is listed | Fact, though tested only on Pixel phones |
| Progress lives only in the browser | Safari deletes it after seven days of Safari use without a visit to the site, unless the app is on the Home Screen ([WebKit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)) | Add a backup code and a Home Screen prompt | Fact |

**Keep the 1-2-4-8-16 day box.** One research note suggests changing it to 1-3-7-14-30. The learning-science note found that growing gaps and equal gaps work the same, so do not spend time on the shape. One small addition helps learners with months left: after slot 5, wait 30 days or more. Today a strong word comes back every 16 days forever.

The new home message could say: "At 20 new words a day you will meet about 600 words before your exam. We start with the most useful ones." That is honest. "Learn 53 a day" sets the learner up to fail. At 25 new words a day, expect up to about 125 planned reviews a day, plus missed words. If one answer takes 6–10 seconds, which is my assumption, that is about 12–20 minutes. Anki's rule of thumb is higher, at about 200 reviews for 20 new cards ([Anki manual](https://docs.ankiweb.net/deck-options.html)), because its schedule is different. Start at 20 and let the learner raise it.

## Fourteen features, ranked by value to the learner

This table ranks value, not build order. Effort is split where the code is easy but the content is not.

| # | What the learner sees | Why, and how strong | Effort | Depends on |
|---|---|---|---|---|
| 1 | **Checked words.** "Checked by a teacher" where true, and a "Report a mistake" button on every word | Users notice wrong translations. The need is clear; the method is judgement | Code small, human work large | Teacher |
| 2 | **Nepali meaning first**, English beside it, with a choice of one or both | Medium. First-language meanings beat target-language ones (effect 0.33, 26 studies, [Kim et al. 2020](https://doi.org/10.1177/1362168820981394)). In one experiment, Hebrew speakers learned German words better through Hebrew than English ([Hirosh & Degani 2021](https://eld.bl.uk/catalog/100146408194_0x000001)). Nobody has tested Nepali | Code small, content large | Correct English meaning; Nepali reviewer |
| 3 | **An exam plan** with a daily limit, a catch-up plan and no endless backlog number | Judgement. It answers a repeated complaint: too many reviews | Medium | Feature 4; core-first word order |
| 4 | **Honest progress.** A word grows only when you recall it. "Understand" words need German → meaning. "Use" words also need meaning → German | Strong for recall. Medium for practising both directions ([Webb 2009](https://doi.org/10.1177/0033688209343854)) | Medium | Nothing |
| 5 | **One short sentence per word**, later shown with a gap: "Ich brauche einen ___" | Medium. Sentences that do *not* give the answer away led to better memory ([van den Broek et al. 2018](https://doi.org/10.1111/lang.12285)). Show the Nepali meaning beside the gap so only one answer fits | Code medium, content large | Teacher check |
| 6 | **The same clear voice on every phone**, for words and sentences, plus a "say it aloud" prompt | Medium. Audio with text ([Uchihara et al. 2022](https://doi.org/10.1111/modl.12775)) and [saying words aloud](https://doi.org/10.1177/1362168819883894) both helped | Medium | Features 1 and 5, so you do not record mistakes |
| 7 | **Works offline**, installs to the home screen, and has a backup code | Fact for the data-loss risk; judgement for demand | Medium | Host setup; audio split by topic |
| 8 | **"Do you know this?" quick check** that skips known words | Judgement. Vocabulary.com and WordUp do this. It may shrink the plan a lot | Small to medium | Feature 4. Confirm skipped words with one later recall |
| 9 | **Small marks per word**: meaning, article, plural, Perfekt | Weak to medium. Producing forms beat only understanding them for gender in one small study ([Keppenne et al. 2021](https://www.cambridge.org/core/product/75C18FC9EAFD5FFB402A3E95B38354E2/core-reader)) | Medium | Feature 4. Ask for forms only after the meaning holds |
| 10 | **A reason after an article mistake**: "-ung is always die" | Weak. Teach only 5–8 safe endings | Small | Teacher check |
| 11 | **Help for stubborn words** after 3–5 misses: a new sentence, a memory hook, or the look-alike word beside it | Weak to mixed. Memory hooks fade without review. Anki flags words missed 8 times ([Anki](https://docs.ankiweb.net/leeches.html)) | Medium | Saved review history; extra sentences |
| 12 | **Listening round**: German audio, pause, meaning, sentence | Medium for audio, judgement for this format. Also supports the Hören part | Small | Feature 6 |
| 13 | **A1 review and B1 words** | Judgement from visa levels. Keeps learners after A2 | Large | A2 checking process works |
| 14 | **Pictures for concrete nouns only** | Mixed. In one study pictures did not beat translations (search summary only, [Carpenter & Olson 2012](https://doi.org/10.1037/a0024828)) | Large | Clear image licences |

Keep the article colours you already have, always with the written word. Two small studies favour colour, one of them seen only as a search summary, so the evidence is weak but the cost is almost zero ([Arzt & Kost 2016](https://eld.bl.uk/catalog/100032551798_0x000001)).

## Build in this order: fix, check, package, then share

**You are also a learner with an exam.** Stage 0 is small and helps your own study. Do not let the later stages take your January study time.

| Stage | What to do | Human only |
|---|---|---|
| **0. Fix the rules** (now) | Replace the 53-a-day line with a daily limit. Stop choice and matching from marking words as known. Mix the groups of four. Add the exam-date limit and final pass. Start saving every review: word, direction, time, result. Hide or explain missing German audio | None |
| **1. Make the content true** (before any public launch) | Take the class section out of the public version. Write down how the word list was made. Add a status to every word: AI, auto-checked, teacher-checked. Run automatic checks on plurals, Perfekt forms and English meanings. Choose the core words. Draft Nepali meanings and original sentences | **German teacher** checks words and sentences. **Nepali speaker who knows German** checks meanings. **Class teacher** gives written permission, or the handout stays out. **You** send the question to Goethe |
| **2. Make it work on real phones** (before any public launch) | Generate audio for checked words only. Add offline use, install steps and a backup code. Add a privacy page, credits page, report button and "delete my progress" button | **You** listen to 20 test words first, then test on 5–10 common Android phones and one iPhone |
| **3. Small test, then public launch** | Share one or two complete topics with two or three class groups. See who returns after a week. Fix the reports. Then open the full core set | **Teachers** agree to share it. **You** talk to users |
| **4. After launch** | Quick check (move it earlier if test users already know many words), article and plural marks, stubborn-word help, listening round, more checked words | Teacher checks endings and new sentences |
| **5. Growth, only if people return** | B1 words, Google Play version, class word lists for teachers, optional accounts, and FSRS, a newer review scheduler, for learners with months left | Teacher and Nepali reviewer again; 12 Play testers |

**Why about 700 words at launch?** Twenty to thirty new words a day for 28 days is 560–840 words. A learner five weeks from the exam cannot use more than that. A small set also makes the human checking possible. Hide unchecked words from the public version, or label them clearly. Call the set "core A2 words", never "the complete list".

Test demand before the big content work. Share 100 words with checked Nepali meanings in class groups and count who comes back after a week. If few return, improve the idea before writing 700 sentences.

**Leave out for now:** user accounts, push reminders, leaderboards, AI chat, mock tests, pictures for abstract words, copying exercises, gesture videos, and an automatic subscription. Do not swap the review scheduler for a January exam. FSRS predicts forgetting better than older methods, but the benchmark comes from its own community, and no trial was found showing that its users learn more ([benchmark](https://github.com/open-spaced-repetition/srs-benchmark)).

## Permission and checking block the launch, not money

**The class handout is the clearest blocker.** It belongs to the teacher or a textbook publisher. Remove it until you have written permission, and ask which book the words came from.

**The Goethe word list is free to download but not free to copy.** Its imprint says other uses need written consent, and it forbids placing the work or its parts in a network ([Goethe PDF, page 2](https://www.goethe.de/pro/relaunch/prf/en/Goethe-Zertifikat_A2_Wortliste.pdf)). Single words and articles are facts of the language, so they are unlikely to be protected one by one. Copying the selection, order or example sentences is the risk. This settles a conflict in the notes. Learning science says teach official words first, but marking them publicly needs an answer from Goethe. Until then, choose your core with a teacher and by how common the words are. A lawyer should answer if any part of your list was copied. This is not legal advice.

**The name needs care.** Say "Independent practice for learners preparing for the Goethe-Zertifikat A2. Not affiliated with or endorsed by the Goethe-Institut." Keep "Goethe" out of the app name, address and icon. This looks acceptable under German law on describing purpose ([§ 23 MarkenG](https://www.gesetze-im-internet.de/markeng/__23.html)), but Goethe's own rules could not be read.

**The word data has passed only one check.** A comparison of 1,147 nouns with the open database [Wikidata](https://query.wikidata.org/) found no real article error, though 5 entries were missing there and 48 nouns have more than one gender. Plurals, Perfekt forms and meanings are still unchecked. Give the teacher every flagged word plus about 200 random ones. If more than about 2% of the sample is wrong, check everything.

**Privacy is easy if you collect nothing.** Nepal's Privacy Act limits who may collect personal data and includes prison terms ([English text](https://lpr.adb.org/sites/default/files/resource/%5Bnid%5D/nepal-the-privacy-act-2075-2018-english.pdf)). Launch without accounts, advertising or trackers, and publish a short privacy page in Nepali and simple English.

| Item | Cost | Note |
|---|---|---|
| Hosting on Cloudflare | $0 | Static files are [free and unlimited](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Turn off `cacheComponents` to export the site as plain files ([Next.js](https://nextjs.org/docs/app/guides/static-exports)) |
| Audio for all 1,900 words and sentences | About $1.65–3.10 for one run | Amazon Polly [list price](https://aws.amazon.com/polly/pricing/); its [FAQ](https://aws.amazon.com/polly/faqs/) allows saving and replaying files. Text length is an estimate |
| Google Play, later | $25 once | New personal accounts also need [12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465) |
| German teacher | Price not researched | About 5–8 hours for 1,900 word rows at 10–15 seconds each. Sentences are extra |
| Nepali reviewer | Price not researched | A separate person or skill |
| Domain name | Price not researched | Optional |

Vercel's free plan is for ["personal or non-commercial use"](https://vercel.com/legal/terms) only. It is fine for a private test, but move before you take any income.

**Do not plan on income yet.** Google does not let Nepali developers register as sellers ([Google](https://support.google.com/googleplay/android-developer/answer/9306917)). Keep the core words and the review queue free. If you charge later, try a one-time pass until the exam date, about Rs 300–500, for extras such as B1. That price is a guess from local exam apps whose prices were mostly seen in search summaries only. eSewa and Khalti rules and fees were not researched.

## What is still uncertain

**"First Nepali app" is not proven.** No Android store search was possible, and Google Play pages came back empty. Search Google Play by hand on a phone in Nepal before you claim it. Also install the Goethe trainer, because the notes could not confirm whether it tests articles or plurals.

**No study was found of Nepali speakers learning German.** The Nepali-first idea is borrowed from other languages. The closest test had about 59 Hebrew speakers, and one small Dutch thesis leaned toward English on one measure (both the number and the thesis were seen only in search summaries). So let learners choose their language, and compare how well each group remembers.

**No source measured these features against A2 exam scores.** The order of steps, the 20–30 words a day, the exam-date rule and the 700-word launch are reasoned choices. A rough planning guess is that 40–70% of studied words last in normal use. Do not promise a pass.

**These numbers rest on one source each:** the August exam queue, the mix-up figures for similar words, the Hebrew–German experiment, and each store rating, some from very few people. The active learner pool, "low tens of thousands at most", is an estimate.

**Where sources disagree:** the exam centre says 70 applicants per exam day across all levels ([GZK](https://www.goethe-kathmandu.edu.np/german-exams/how-does-it-work/)), while ausbildungfacts.org says 70 per level. I trust the centre on its own rule. Goethe's youth specification gives about 1,250 entries and the A2 list says about 1,300; use 1,300. Your 1,882 words go beyond both, but no one has counted how many official words are missing from your list.

**Computer voices can be wrong.** Lingvist users complain about exactly this ([App Store](https://apps.apple.com/us/app/lingvist-learn-languages-fast/id969093402)). Generated files solve the missing-voice problem, not the quality problem, so a person must listen. A German speaker recording the 200–300 most useful words would be a good later upgrade.

## Conclusion

The research changes the main question from "which exercise should I add?" to "which words can I honestly stand behind?" Exercises and word lists are easy to copy. A Nepali meaning that a person has checked, a sentence that fits A2, and a plan that tells the truth about time are harder to copy.

So measure progress in **finished words**, not features. A finished word has a checked meaning in Nepali and English, a checked article and forms, one checked sentence and good audio. Finish 100 words first and put them in front of real classmates. Their return after a week will tell you more than another round of research.
