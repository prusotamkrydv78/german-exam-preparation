# Vocabulary apps: how they teach a word, what users say, what it costs, and the gap for A2

Pages were read 26 December 2026 unless marked otherwise.

- **[snippet]** = seen only in a search result summary, page not opened. Treat as a lead, not a fact.
- App Store pages omit the year on recent items. "5 Sept (no year)" is copied as shown; it probably means within the past 12 months.
- App Store pages show only about four "featured" reviews per country. They are examples, not a sample. Trustpilot attracts unhappy customers, so its scores run low.
- Reddit was not read (see Gaps under question 3).

## 1. What happens to a word in the general apps, from first sight to long-term memory?

### Takeaway
Three models exist. **Teach then test** (Memrise, Drops) shows a word with audio and a picture or video, then climbs from recognition to recall. **Test first** (Lingvist, Clozemaster, Vocabulary.com) puts the word in a sentence gap and teaches through the correction. **Bare scheduler** (Anki, Mochi, Quizlet) leaves card quality to the user. None of the pages I read describes a general app that treats German article + plural + Perfekt as separate things to be remembered.

### Cited Findings

| App | First sight | Test | Return | On the card |
|---|---|---|---|---|
| Memrise | Two new words at a time, as flashcards with a native-speaker video ([FluentU, modified May 2025](https://www.fluentu.com/blog/reviews/memrise-review/)) | Pick 1 of 4 translations, then listening, then producing the word; after several exercises it "grows a flower" (same source) | Missed words repeat in the same session until right; easy ones return days later ([Lingopie, Dec 2025](https://lingopie.com/blog/memrise-review/)). The flower wilts when review is due ([App Store, v2026.12.18](https://apps.apple.com/us/app/memrise-easy-language-learning/id635966718)) | Video of several native speakers, translation; almost no grammar or usage notes (FluentU) |
| Drops | Simple picture + recording; tap the picture for the translation ([StoryLearning, checked Nov 2026](https://storylearning.com/blog/drops-review)) | Tap, swipe, match, spell; hear a word and pick the picture (same) | "Mastered" after ten successful interactions; Review Dojo opens after 14 words and brings back missed words more often (same) | Picture, audio, translation. No sentence described |
| Lingvist | A sentence with a gap. Type the word, or press Enter to reveal it ([All Language Resources, 4 Nov 2026](https://www.alllanguageresources.com/lingvist-review/)) | Same gap task, typed | Spaced repetition, intervals not published | Sentence, audio, gender, case and word type (same) |
| Clozemaster | A sentence with its rarest word hidden, translation underneath; starts at 0% ([StoryLearning, Sept–Nov 2026](https://storylearning.com/clozemaster-review)) | 4 options (4 points) or typing (8 points) (same) | 1 day, 10 days, 30 days, then every 180 days. One mistake resets to 0%. Up to 5 due reviews are mixed into a round (same) | Sentence, translation, synthetic audio, AI "Explain" button |
| Vocabulary.com (English only) | An assessment question decides whether you need the word ([help page](https://www.vocabulary.com/help/the-basics/question-types-and-modes)) | 10 question types: synonym, antonym, definition, image, fill the blank, meaning in a sentence, "apply the meaning", spelling from audio (same) | Four modes: Assessment, Review (after a miss), Progress (until mastered), Brush-up (later check on mastered words) (same) | Definitions with context, image, audio |
| WordUp (English only) | Knowledge Map estimates what you know and orders 25,000 words ([App Store, 6 Dec, © 2026](https://apps.apple.com/us/app/wordup-vocabulary-builder/id1365078730)) | 9 challenge types: pronounce, spell, define, use in context (same) | Spaced repetition, intervals not published | Definition, several examples, AI images, tips |
| Mochi | New cards go through a "Learn" phase until you are ready, then "Review" ([docs](https://mochi.cards/docs/reviewing)) | Self-graded: Remembered / Forgot only (same) | Longer or shorter interval. First miss goes to a re-review queue; only a second miss resets it (same) | Whatever you write; templates |
| Anki | "New" card shown front then back; one note can create several cards, such as recognise and produce ([manual](https://docs.ankiweb.net/getting-started.html)) | Self-graded (4 buttons, see earlier notes) | FSRS option, default target 90% retention ([manual](https://docs.ankiweb.net/deck-options.html)) | Whatever the deck author made |
| Duolingo "Words" | Words met in lessons are collected automatically | Match words to English meanings; the example shows "58 French words" for 10 XP ([Duolingo, 18 Feb 2026](https://blog.duolingo.com/guide-to-duolingo-practice-hub/)) | "Recommended" words; method not explained (same) | Word and translation |
| ReWord | Swipeable flashcards by category; an update added undo for swipes ([App Store DE](https://apps.apple.com/de/app/id1397752797)) | Flashcards; "smart algorithm", no detail | Developer recommends using it at least twice a day | Articles, plurals and verb forms not mentioned |

Quizlet's first-exposure flow and Learn mode are covered in the earlier `lesson_exercises.md`; nothing better was reachable.

**Details that matter for design**
- **Workload is predictable.** Anki's manual: 20 new cards a day leads to roughly 200 reviews a day, and above 90% target retention "the workload increases very quickly" — [Anki manual](https://docs.ankiweb.net/deck-options.html). Mochi recommends about 10 new cards a day at most — [Mochi docs](https://mochi.cards/docs/reviewing)
- **Failing words need a different treatment, not more repetition.** Anki marks a card as a "leech" after 8 lapses, suspends it, and suggests splitting it, adding a mnemonic, or parking one of two confusable words until the other is solid — [Anki manual: Leeches](https://docs.ankiweb.net/leeches.html)
- **Softer reset.** Mochi drops a card back to the beginning only after a second miss; Clozemaster resets after one — [Mochi docs](https://mochi.cards/docs/reviewing); [StoryLearning](https://storylearning.com/clozemaster-review)
- **Direction matters.** A German learner who always saw the German side first ended with strong German→English and weak English→German recall. Forum advice: schedule each direction separately — [Anki forum, Apr–May 2025](https://forums.ankiweb.net/t/scheduling-inquiry-for-a-german-learning-deck/59836)

### Inferences
- Adopt: Memrise's small batches (2 new words, then immediate mixed testing); typing worth more than choosing (Clozemaster); a pre-test so known words are skipped (Vocabulary.com, WordUp); four modes including a rare "brush-up"; a two-miss reset (Mochi).
- Adopt: a "stubborn word" screen after repeated misses that shows a new sentence, a memory hook, or the look-alike word side by side. In no app other than Anki did I find this documented, and Anki leaves the repair to the user.
- Avoid: Clozemaster's jump from 1 to 10 days for an exam only weeks or months away. Intervals of 180 days are irrelevant to a dated exam.
- With 1,900 words, 20 new a day takes 95 days and 10 a day takes 190. At Anki's rule of thumb, 20 a day means about 200 reviews daily. The app should show this trade-off before the learner picks a pace, and should use the pre-test to shrink the 1,900.

### Gaps
- Not verified: Lingvist, Drops, WordUp, Memrise and ReWord interval tables; Anki's default numbers for new cards and learning steps (the manual page gives no defaults).
- I read documentation and reviews; I did not install or test any app.
- Memrise's own help site refused access, so its flow comes from reviewers.

## 2. What do the German-specific tools do for article, plural and verb forms, and which cover the A2 exam list?

### Takeaway
The Goethe-Institut's own app is the only one I found from the exam body with exam-matched A1–B1 lists, but it is poorly rated and now effectively subscription-only. Article apps drill gender (sometimes plural) without meaning, sentences or the exam list. Seedlang has the best German trainers but is organised around its stories, not the exam list. I found no app that drills article + plural + Perfekt + meaning on the A2 list.

### Cited Findings

**Goethe-Institut Vocabulary Trainer**
- Levels A1, A2, B1, with word lists tailored to the Goethe certificate; themed categories, own words, flashcards plus unspecified other exercises, study plan, statistics, adaptive algorithm — [App Store GB](https://apps.apple.com/gb/app/id556856424)
- More than 4,000 words with example sentences **[snippet]** — [App Store DE listing](https://apps.apple.com/de/app/deutsch-vokabeltrainer/id556856424)
- Price: €9.99 / 1 month, €19.95 / 3 months, €59.90 / 12 months; 7-day trial. Rating 2.8 of 5 from 14 ratings (Germany) — [App Store DE](https://apps.apple.com/de/app/id556856424). Rating 2.0 from 2 ratings (US), same prices in dollars — [App Store US](https://apps.apple.com/us/app/vocabulary-trainer/id556856424)
- Another storefront showed lower prices ($4.99 / $9.99 / $29.90) **[snippet]**, so prices may vary by country or have risen — [App Store Oman](https://apps.apple.com/om/app/id556856424)
- A user asked for spoken example sentences; the developer noted it as a suggestion (5–7 Sept, no year), so sentences had no audio then — [App Store DE](https://apps.apple.com/de/app/id556856424)
- The listing does not mention any article, plural or conjugation exercise — [App Store US](https://apps.apple.com/us/app/vocabulary-trainer/id556856424)

**Seedlang (by the Easy German team)**
- Every word and sentence comes with video of a German speaker; learners record and compare themselves — [All Language Resources, 20 May 2024](https://www.alllanguageresources.com/seedlang/)
- Tap a missed word for grammar details; the vocab trainer builds decks from words you choose, each taken from a story — [App Store, v7.9.42, 20 Nov](https://apps.apple.com/us/app/learn-german-with-seedlang/id1521550965)
- Has separate gender, plural, case, conjugation and vocabulary trainers. The case trainer gives a one-line reason for an error, the plural trainer does so for some nouns, the others mostly show the right answer. Self-rated review; first card came back after one day **[snippet; page refused access]** — [CopyCatCafe hands-on test, Nov 2026](https://copycatcafe.com/blog/seedlang-review)
- $8.99 / $19.99 (3 months) / $59.99; 4.9 of 5 from 1.8K ratings — [App Store](https://apps.apple.com/us/app/learn-german-with-seedlang/id1521550965)

**DW Learn German / Nicos Weg**
- Free, with "vocabulary training and word explanations"; 3.9 of 5 from 134 ratings; v1.1.0 (23 Nov) — [App Store US](https://apps.apple.com/us/app/dw-learn-german/id1224076534)
- Nicos Weg vocabulary entries have a recording and English translation; the vocabulary trainer covers A1 and A2 and needs an account **[snippet]** — [CopyCatCafe DW review](https://copycatcafe.com/blog/dw-learn-german-review)
- Reviews repeatedly praise content and criticise the app: "Bad navigation but extremely good content" (25 Sept 2023) — [App Store US](https://apps.apple.com/us/app/dw-learn-german/id1224076534); login problems in 2020 and 2021 — [App Store CA](https://apps.apple.com/ca/app/id1224076534)

**Article (der/die/das) apps**

| App | What it does | Price and rating |
|---|---|---|
| [Der Die Das](https://apps.apple.com/us/app/der-die-das/id548055880) (v6.6.0, 17 Dec) | 18,000+ nouns with article, plural, declension; offline; on-device translation into 50+ languages; prediction rules; guessing game where mistakes return; optional colour coding | Free with ads, small purchase $0.99; 4.8 from 1.5K |
| [Der Die Das – Article Trainer](https://apps.apple.com/app/id6759857767) (v5.2, 2 Nov) | Type noun with article; claims "official A1–B1 vocabulary" without naming a source; explains why each article applies | $3.99/month or $12.99/year; no rating yet |
| [der Artikel](https://apps.apple.com/app/id6760616325) (v3.1.0, Dec 2026) | Five-stage Leitner boxes at 1, 3, 7, 14, 30 days; due words before new ones; CEFR filter; short lessons on endings; 3,000+ nouns offline | from about $5.49/month, $29.99 lifetime; 5.0 from 3 ratings |
| [German Articles & Plurals](https://apps.apple.com/app/id6820086624) (13 Oct) | Type article **and** plural; umlaut keys; no account; 14 meaning languages; only 300 nouns | Free with ads, $1.99 to remove; no rating yet |

**Textbook publishers**
- **Klett Sprachen** has no trainer of its own; it sells vocabulary packs for the phase6 app, €9.99 once per pack with audio. It links to a category for German as a foreign language — [Klett](https://www.klett-sprachen.de/phase6). I could not confirm a pack for Netzwerk neu A2; the book's own page mentions none — [Klett, Netzwerk neu A2](https://www.klett-sprachen.de/netzwerk-neu-a2/t-1/NP00860716401)
- **phase6**: growing intervals, typo detection, placement; €26.99–59.99 a year by tier; 4.5 from 90,394 ratings. The listing names Klett, Cornelsen, C.C. Buchner and PONS but no German-as-a-foreign-language titles — [App Store DE](https://apps.apple.com/de/app/phase6/id441493173)
- **Cornelsen**: a programme overview has a vocabulary-app column for its German courses Das Leben and Panorama; which books have it was unclear **[snippet]** — [Cornelsen overview PDF](https://www.cornelsen.de/_Resources/Persistent/3/9/c/3/39c3b203262fca8f998aaaa3cd6bec13dec42e76/0001100000220%20Deutsch_als%20Fremdsprache_Programmuebersicht_Infoblaetter_.pdf)
- **Hueber**: one search found no vocabulary app for "Menschen". This is weak evidence, not proof of absence.
- **Schubert Wort+Satz**: free; A1–B1; vocabulary only inside realistic sentences; native audio; 800+ cards per level; offline; 7 source languages, not Nepali. Rated 2.5 from 8, because the content fails to download — [App Store](https://apps.apple.com/app/id1477460321)

**Exam-list products**
- **Deutsch A2: Exam Trainer** (independent): "complete A2 word lists" alphabetically or by topic, plus all four exam skills; offline, no account; $9.99/month or $39.99/year; too few ratings to show; no mention of articles, plurals or word audio — [App Store, v27.0.1, 2 Oct](https://apps.apple.com/us/app/goethe-a2-exam-trainer/id6755744342)
- **Free Anki deck of the Goethe A2 list**: words, sentences and audio. Its page lists the faults: sentence translations were machine-made and unchecked, audio misreads numbers and symbols, some cards hold two words or half-sentences, and it runs alphabetically from A — [GitHub](https://github.com/langfield/A2_Wortliste_Goethe)

### Inferences
- The strongest German mechanics are scattered: typed article + plural (300 nouns only), a stated reason for the gender, native video, exam-matched list, Leitner boxes. Combining them on the 1,900 words is a real difference.
- The existing app already has more German form data (Perfekt included) than these listings advertise. The missing layer is sentences, sentence audio, pictures and Nepali.
- Give the *reason* after an article mistake ("-ung is always die"), and only for endings where a rule holds; otherwise say "no rule, learn it together".
- "Goethe word list, matched to the exam" is a claim others make too; it is not enough on its own. Any such claim also needs an "independent, not affiliated" note, as the Exam Trainer carries.

### Gaps
- goethe.de, CopyCatCafe and DW's learngerman site could not be opened. The exercise types in the Goethe app, and whether it tests article or plural, remain **unknown**: a 10-minute install would settle it.
- Google Play pages came back empty, so Android ratings, downloads and reviews are missing. That matters because most phones in Nepal are likely Android (my assumption, not researched).
- Pretzy: German Words A1–B2 (Android) appeared in search but could not be read.

## 3. What do real users praise and complain about?

### Takeaway
The best-evidenced complaints are billing and paywalls, features taken away after people relied on them, and unreliable software. For learning itself, the pattern is review overload, repetition that feels dull, and words without context. Praise goes to short sessions, native audio or video, authentic sentences, and being able to collect and revisit one's own hard words.

### Cited Findings

**Paywall and billing**
- Quizlet: Trustpilot 1.4, 84% one-star of 674 reviews. Themes: features behind payment, charges after cancelling, ads, lag; e.g. 10 Dec, 19 Nov and 11 Jul 2026 — [Trustpilot](https://www.trustpilot.com/review/www.quizlet.com). The App Store shows 4.8 from 1.2M, with a 29 Jul 2025 reviewer noting that Learn needs payment — [App Store](https://apps.apple.com/us/app/quizlet-more-than-flashcards/id546473125)
- Lingvist: Trustpilot 3.1 from 49; unauthorised or continued charges (Feb and Mar 2026) — [Trustpilot](https://www.trustpilot.com/review/lingvist.com)
- Goethe trainer: "Predatory. Subscription only… 'A portion of the content is available for free' is deliberately misleading" (5 Nov, no year) — [App Store GB](https://apps.apple.com/gb/app/id556856424); "useless without subscription" (17 Oct, no year) — [App Store US](https://apps.apple.com/us/app/vocabulary-trainer/id556856424); "Zu teuer" (too expensive) (26 Sept, no year) — [App Store DE](https://apps.apple.com/de/app/id556856424)
- Drops: 4 of 16 Trustpilot reviews concern billing — [StoryLearning, Nov 2026](https://storylearning.com/blog/drops-review)
- Seedlang: some readers call it too pricey — [Your Daily German, comments undated](https://yourdailygerman.com/seedlang-review-great/)

**Lost features and lost work**
- Memrise: Trustpilot 1.7 from 149, 55% one-star. "New update has ruined Memrise!" (11 Dec 2026), "Years of work lost, no response from support" (20 Jul 2026), "Lifetime version is not working" (13 Nov 2026) — [Trustpilot](https://www.trustpilot.com/review/memrise.com)
- Memrise's redesign limited on-demand vocabulary review, "New UI ruins the app" (12 Jan 2024) — [App Store](https://apps.apple.com/us/app/memrise-easy-language-learning/id635966718)
- Memrise moved community courses out of the main site and apps on 31 March 2024; some came back as word lists by 2026 **[snippet]** — [Memrise help](https://memrise.zendesk.com/hc/en-us/articles/29804562432913-Will-Memrise-delete-Community-Courses)
- WordUp: "They removed the learn now feature" (17 Jun 2024), later restored; "It crashes too often" (21 Jun 2024) — [App Store](https://apps.apple.com/us/app/wordup-vocabulary-builder/id1365078730)
- AnkiMobile: an update made cards unusable before an exam (5 Mar 2023) — [App Store](https://apps.apple.com/us/app/ankimobile-flashcards/id373493387)

**Overload and discouragement**
- Anki, a learner of Japanese spending 45–60 minutes a day on reviews with fewer than 20 new cards: "incredibly demoralised and convinced that I can't learn anything… I quit Anki after only about 24 minutes" — [Anki forum, Jun 2025](https://forums.ankiweb.net/t/many-more-reviews-than-expected-with-new-card-settings/62292?page=2)
- "Not for dummies!!": confusing daily limit and navigation (7 Jul, no year) — [AnkiMobile](https://apps.apple.com/us/app/ankimobile-flashcards/id373493387)
- Experienced users' workaround: meet words elsewhere first. "I don't use Anki to learn new words. I only use it to review words I already know." Others add more example sentences when a word won't stick — [Anki forum, Jun 2026](https://forums.ankiweb.net/t/language-learners-what-do-you-do-to-make-sure-you-are-learning-cards-rather-than-brute-force-repeating-them/70097.md)

**Boring, no context**
- Lingvist: "Practice can get monotonous" — [All Language Resources, Nov 2026](https://www.alllanguageresources.com/lingvist-review/)
- Memrise: isolated "word salad" — [FluentU, 2025](https://www.fluentu.com/blog/reviews/memrise-review/); the same cards and format recur — [Lingopie, 2025](https://lingopie.com/blog/memrise-review/)
- Der Die Das: "too bare-bones" (2 Jan 2022); wants meanings, example sentences, detailed statistics (23 Aug 2023) — [App Store](https://apps.apple.com/us/app/der-die-das/id548055880)
- Drops: some pictures are hard to tell apart — [StoryLearning](https://storylearning.com/blog/drops-review)

**Audio and content errors**
- Lingvist: "the robot actually makes mistakes inflecting some words the wrong way"; wants real speakers (31 Dec 2024) — [App Store](https://apps.apple.com/us/app/lingvist-learn-languages-fast/id969093402)
- Clozemaster: complaints about multiple-choice errors and AI images (10 Jul, no year) — [App Store](https://apps.apple.com/us/app/clozemaster-language-learning/id1149199075)
- Goethe trainer: wrong Russian translation of "brauchen" (15 Oct, no year) — [App Store US](https://apps.apple.com/us/app/vocabulary-trainer/id556856424)

**Missing German forms**
- ReWord: a user who moved to Germany asks for verbs shown as "gehen (ging, gegangen)" (21 Aug 2023) — [App Store DE](https://apps.apple.com/de/app/id1397752797)
- Duolingo: a review says the tips tell you to learn nouns with der/die/das but the matching quizzes omit it **[snippet, undated]** — [App Store](https://apple.co/2Q4jTpV)

**Praise**
- Short sessions and look: "easy on the brain and so you study more often" (25 Feb 2024) — [Drops](https://apps.apple.com/us/app/drops-language-learning-games/id939540371)
- Real sentences, radio mode, offline: "authentic – not like the silly sentences on Duolingo" (2024) — [Clozemaster](https://apps.apple.com/us/app/clozemaster-language-learning/id1149199075)
- Hearing correct pronunciation at first contact (25 Oct 2022) — [Seedlang](https://apps.apple.com/us/app/learn-german-with-seedlang/id1521550965)
- "Collecting 'favorites' so I can review past mistakes" (23 Aug 2023) — [Der Die Das](https://apps.apple.com/us/app/der-die-das/id548055880)
- Exam focus: "Ich kann mit der App sehr gut die Prüfung vorbereiten" (I can prepare for the exam very well with the app) (12 Jul 2025) — [Goethe trainer](https://apps.apple.com/de/app/id556856424)

### Inferences
- Trust is a feature: no surprise charges, progress export, never remove a study mode, and a visible "report a mistake" button.
- Wrong translations are noticed and named by users of the exam body's own app. Nepali meanings should be human-checked before launch, and unchecked ones labelled.
- Browser text-to-speech carries the risk Lingvist is criticised for, and it varies by device. Recording the hardest words and all sentences with a German speaker, or using one checked voice for all, would be a visible improvement.
- A daily cap with a catch-up plan answers the overload complaint more directly than a better algorithm.

### Gaps
- **Reddit not read.** Search surfaced only third-party mirror sites, which I did not use as a way round Reddit's restrictions. Two Lemmy threads were also blocked. Forum evidence is therefore only the Anki forum and store or Trustpilot reviews.
- An article claiming that Quizlet moved Learn and Test fully behind payment on 12 May 2026 (v10.36) has been taken down (HTTP 410). **Do not repeat that date as fact.**
- Vendor blogs (Migaku, StudyCards AI) claim that learners quit at a "review wall"; they sell alternatives, so I did not rely on them.

## 4. What is free and what is paid, at current prices?

### Takeaway
General vocabulary apps cost about $60–80 a year; small article apps cost $1–30. Free tiers limit either time (Drops), amount (Clozemaster, ReWord) or content (Memrise, Goethe). Fully free options are DW, Anki outside iPhone, Mochi without sync, and Schubert.

### Cited Findings

US prices as read 26 Dec 2026 unless stated. App Stores list several price points per plan, and local prices for Nepal were not checked.

| App | Free | Paid |
|---|---|---|
| Anki | Desktop and Android are free (general knowledge, not checked today) | iPhone $24.99 once ([App Store](https://apps.apple.com/us/app/ankimobile-flashcards/id373493387)) |
| Quizlet | Limited Learn/Test; exact limit conflicts between sources | Plus $9.99, or $44.99 (period not labelled; [App Store](https://apps.apple.com/us/app/quizlet-more-than-flashcards/id546473125)); $35.99/year reported elsewhere [snippet] |
| Memrise | Some vocabulary lessons, limited videos, ads | $24.99/month, $61.99/year, lifetime $131.99 offer to $329.99 ([App Store](https://apps.apple.com/us/app/memrise-easy-language-learning/id635966718)) |
| Drops | 5 minutes per 10 hours, one topic at a time, ads; review tools included | $12.99/month, $69.99/year, $159.99 lifetime ([StoryLearning, Nov 2026](https://storylearning.com/blog/drops-review)) |
| Lingvist | Trial only | $9.99/month, $79.99/year ([App Store](https://apps.apple.com/us/app/lingvist-learn-languages-fast/id969093402)) |
| Clozemaster | Free with a cap; its own pages conflict (one says 30 sentences a day) | $12.99/month, $79.99/year, no trial ([StoryLearning, Nov 2026](https://storylearning.com/clozemaster-review)) |
| WordUp | Free core | $9.99–10.99/month, $49/year, $149.99 lifetime ([App Store](https://apps.apple.com/us/app/wordup-vocabulary-builder/id1365078730)) |
| Vocabulary.com | App is free | Paid web tier not verified |
| Mochi | Unlimited cards, offline, no sign-up; one device | $5/month, $12 less if paid yearly; adds sync ([pricing](https://mochi.cards/pricing/)) |
| ReWord | Daily limit | $2.99/month, $6.49/3 months, $15.99/year ([App Store DE](https://apps.apple.com/de/app/id1397752797)) |
| Duolingo | Words practice "to all learners, for free" ([18 Feb 2026](https://blog.duolingo.com/guide-to-duolingo-practice-hub/)); two months earlier it was listed for Super only ([16 Dec 2025](https://blog.duolingo.com/ways-to-practice-in-duolingo)) | Super listed from $9.99 to $119.99; month/year not labelled ([App Store](https://apps.apple.com/us/app/duolingo-language-lessons/id570060128)) |
| Goethe trainer | Small part; 7-day trial | €9.99 / €19.95 / €59.90 ([App Store DE](https://apps.apple.com/de/app/id556856424)) |
| Seedlang | About a third of stories and trivia, per a company reply of unknown date ([Your Daily German](https://yourdailygerman.com/seedlang-review-great/)) | $8.99 / $19.99 / $59.99 ([App Store](https://apps.apple.com/us/app/learn-german-with-seedlang/id1521550965)) |
| DW Learn German | Everything | None listed ([App Store](https://apps.apple.com/us/app/dw-learn-german/id1224076534)) |

### Inferences
- Keep the full A2 list and the review queue free. The complaints concentrate on study modes people relied on being locked, and on lists advertised as free that are not.
- If money is needed later, a one-time "until my exam" pass fits a dated goal better than an auto-renewing plan, and avoids the renewal complaints. This is my judgement; no source tested it.

### Gaps
- Quizlet's official pricing page and Nepali store prices were not checked.

## 5. Which gap does none of them fill for an A2 exam learner?

### Takeaway
No product I found joins these five things: the A2 exam list, every German form tested separately, a real sentence with audio, Nepali meanings, and a schedule built backwards from an exam date with a bounded daily load. Each exists somewhere on its own except Nepali, which I found nowhere.

### Cited Findings

| Need | Best existing answer | What is missing there |
|---|---|---|
| A2 exam list | [Goethe trainer](https://apps.apple.com/gb/app/id556856424); [free Anki deck](https://github.com/langfield/A2_Wortliste_Goethe) | Paid, rated 2.8 in Germany; the deck has unchecked translations and runs A to Z |
| Article + plural typed | [German Articles & Plurals](https://apps.apple.com/app/id6820086624) | 300 nouns, no sentences or verbs listed |
| Verb forms | Seedlang conjugation trainer [snippet] | Not tied to the exam list; ReWord users [ask for forms](https://apps.apple.com/de/app/id1397752797) |
| Word in a sentence | [Clozemaster](https://storylearning.com/clozemaster-review) (German collections A1–B2), [Lingvist](https://www.alllanguageresources.com/lingvist-review/) | "Tests rather than teaches"; sentences unrelated; synthetic voice |
| Sentence audio on the exam list | Requested by a user of the [Goethe trainer](https://apps.apple.com/de/app/id556856424) | Not there as of that September reply |
| Nepali | None found in two searches; the listings opened name no Nepali support. [Der Die Das](https://apps.apple.com/us/app/der-die-das/id548055880) translates into 50+ languages by machine | Whether Nepali is among the 50+ is not stated |
| Date-aware plan | Goethe trainer has a ["personalised study plan"](https://apps.apple.com/gb/app/id556856424) | Whether it uses an exam date is not stated |

- The official list says candidates need its words at least receptively, and calls itself less suitable for practising vocabulary — see the earlier `Goethe A2 four modules/vocab_grammar_logistics.md`, citing the [Goethe A2 Wortliste](https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf). It holds about 1,300 units, so the app's 1,900 includes words beyond it.

### Inferences

**Adopt, avoid, do better (my recommendations, in priority order)**

| # | Mechanic | Borrowed from | How to do it better here |
|---|---|---|---|
| 1 | Every word has one short A2 sentence with audio, and later returns as a gap in that sentence | Clozemaster, Lingvist | Teach first, then gap; sentences on exam topics; human-checked |
| 2 | Separate memory for meaning, article, plural, Perfekt | Anki's several cards per note | One word page with four small strength marks; add the forms only after meaning holds, so load stays bounded |
| 3 | Nepali meaning, English second | Nobody found | Human-checked, "report a mistake" on each word |
| 4 | Quick check to skip known words | Vocabulary.com, WordUp | Mark core list (about 1,300) against extras; core first |
| 5 | Pace from exam date, daily cap, catch-up plan | Partly the Goethe trainer | Show "10 new a day = about X minutes"; stop new words near the exam |
| 6 | Reason for the article after a mistake | Article Trainer, Seedlang | Only where an ending rule is reliable |
| 7 | "Stubborn words" rescue | Anki leeches | Automatic after about 4–5 misses: new sentence, memory hook, look-alike pair |
| 8 | Own hard-word list, always reviewable | Der Die Das favourites, Memrise Difficult Words (paid there) | Free |
| 9 | Listening round for travel or chores | Clozemaster radio, Drops audio mode | German, pause, Nepali, sentence |
| 10 | Pictures for concrete nouns only | Drops | Skip abstract words, where pictures get ambiguous |

**Avoid:** time-locked sessions (Drops); full reset after one slip (Clozemaster); unchecked machine translation or audio; removing modes; showing a noun without its article anywhere, including matching games; a backlog number with no limit.

**Suggested life of one word:** hear and see it (article, picture if concrete, Nepali, sentence) → choose the meaning → choose the article → type it → next day: hear it and choose → 3 days: gap in the sentence → 7 days: type article and plural, or Perfekt → 14 and 30 days: mixed. The five slots at 1, 3, 7, 14 and 30 days match what [der Artikel](https://apps.apple.com/app/id6760616325) uses and fit a dated exam. The exact order is my design, not a tested sequence.

**First step with most effect:** items 1 and 3. The data for item 2 already exists, so it is mostly scheduling work.

### Gaps
- "None found" for Nepali rests on two searches plus the listings opened. Google Play pages could not be read, so a small Android app could exist. Check on a phone in Nepal before claiming to be first.
- No source measured which of these mechanics improves A2 exam results.
