# Lesson-flow and exercise UI patterns in language-learning apps

## How do the major apps lay out an exercise screen (prompt, answer area, primary button)?

### Takeaway
The dominant layout has three stacked zones: a progress bar plus an exit (X) control at the top, the prompt and answer area in the middle, and one primary action button pinned to the bottom (Check, then Continue). There is one action per screen.

### Cited Findings
- Duolingo web: a progress bar across the top shows lesson status without a percentage. Each lesson page has essentially one action to take. "Check" and "Continue" sit in the same place on the right/bottom, so users find them by convention — [Pratt IXD critique](https://ixd.prattsi.org/2021/09/design-critique-duolingo-web-app/)
- Duolingo keeps "Check" disabled until an option is selected or the translation is entered, then enables it — [screensdesign catalog](https://screensdesign.com/apps/duolingo-language-lessons/?via=growthgems)
- Closing a lesson partway brings up a confirmation dialog, which guards against losing progress by accident — [UX case study, UsabilityGeek](https://medium.com/usabilitygeek/ux-case-study-duolingo-ade986ec7450)
- Lesson screens carry a "report a problem" modal for audio or display issues — [screensdesign catalog](https://screensdesign.com/apps/duolingo-language-lessons/?via=growthgems)
- Anki: the card front is shown alone with a "Show Answer" button. After the reveal, the answer buttons appear at the bottom — [Anki manual: Studying](https://docs.ankiweb.net/studying.html)
- Memrise test types: tapping (word tiles), typing, multiple choice and listening — [Memrise help](https://memrisebeta.zendesk.com/hc/articles/4578351044625)
- Babbel Review has four activities: Flashcards, Listening, Speaking and Writing — [All Language Resources](https://www.alllanguageresources.com/babbel-vs-memrise/)
- Drops uses illustrated cards that the user drags, swipes and taps, with micro-games in quick succession, such as word construction and image-text matching — [FluentU Drops review](https://www.fluentu.com/blog/reviews/drops-language-app/); [WhistleOut](https://www.whistleout.com/CellPhones/Guides/drops-the-language-learning-app)

### Inferences
- For a web app: keep the content column narrow and centred, pin the primary button to the bottom (sticky footer on mobile), keep the X/exit and the progress bar at the top, and keep the button in the same place for every exercise type.

### Gaps
- I found no primary source that documents the exact screen layouts of Busuu, Lingvist or Clozemaster.

## How is feedback shown (banner, colours, sound, correct answer, typos, "almost" states, special characters)?

### Takeaway
After Check, a coloured bottom banner gives the result with a sound. If the answer is wrong, the correct answer appears in the banner. Typing exercises usually forgive minor typos and missing accents but flag them, which works as an "almost" state. Some apps make the learner retype the correct answer.

### Cited Findings
- Duolingo plays a "ding" and shows a "you are correct" banner after Check — [UsabilityGeek case study](https://medium.com/usabilitygeek/ux-case-study-duolingo-ade986ec7450)
- Duolingo usually accepts a missing accent or a one-letter typo and shows a correction note at the bottom. It does not forgive a typo that forms a different valid word, and courses are inconsistent about this — [TV Tropes](https://www.tvtropes.org/pmwiki/pmwiki.php/VideoGame/Duolingo); [answer-enhancer extension](https://www.github.com/PigCart/duolingo-answer-enhancer)
- Duolingo receives about 200k user reports a day. "My answer should have been accepted" is the most-selected report type (72%), and about 15% of reviewed reports become new accepted answers — [Duolingo blog](https://blog.duolingo.com/how-user-reports-improve-course-content)
- Lingvist shows the correct word in the gap, colours each letter green or red, and waits until the learner types it correctly. Pressing Enter on an empty field means "I don't know" and reveals the answer. A near-miss can produce "You entered a similar word" without counting as a mistake, and a missing accent is accepted by default — [All Language Resources Lingvist review](https://www.alllanguageresources.com/lingvist-review/); [FluentU](https://www.fluentu.com/blog/lingvist-review/)
- Anki type-in-answer compares the typed answer with the correct one character by character in a monospaced font, using the classes typeGood, typeBad and typeMissed — [Anki manual: Fields](https://docs.ankiweb.net/templates/fields.html)
- Quizlet has an "Override: I was correct" button for spelling errors, and Learn has an option to retype correct answers for questions you missed — [Quizlet help](https://help.quizlet.com/hc/articles/360030990531); [Quizlet help: Learn](https://help.quizlet.com/hc/articles/360030986971)
- Clozemaster "Teach Me" shows the answer in light grey, and the grey letters disappear as the learner types. Answers given this way earn no points, and missed items repeat at the end of the round — [Clozemaster forum](https://forum.clozemaster.com/t/user-interface-v5-teach-me/69173)
- After a wrong choice, Busuu automatically replays the correct answer in some exercise types — [Busuu blog](https://blog.busuu.com/?p=5609)

### Inferences
- Use three states. Correct: green banner with a check icon. Almost (typo, or a missing umlaut or ß): amber banner that counts the answer as correct and shows the right spelling with the difference highlighted. Wrong: red banner with an X icon, the correct answer and "Continue". Offer an "I was right" override. For German, show ä ö ü ß buttons under the input, and when grading strictly, accept ae/oe/ue/ss as an "almost" answer.

### Gaps
- I could not confirm Lingvist or Duolingo special-character keyboards from primary sources.

## Flashcard patterns (flip vs reveal, self-rating, swipes, card content)

### Takeaway
Anki uses reveal plus self-rating, with 4 buttons or a simplified 2. Drops and Deckdrop use swipe gestures to sort known from unknown words. Quizlet falls back to self-grading for long answers.

### Cited Findings
- Anki buttons are Again, Hard, Good and Easy (keys 1–4), and each shows when the card will next appear. Good should be the most common choice (about 80–95% of the time) and Again about 5–20%. Using only Again and Good is fine. Space or Enter shows the answer, then picks Good. The manual advises showing the answer if you can't recall it within about 10 seconds — [Anki manual](https://docs.ankiweb.net/studying.html)
- Drops: swipe a word down to keep it for learning, or up to dismiss it as known — [WhistleOut](https://www.whistleout.com/CellPhones/Guides/drops-the-language-learning-app)
- Deckdrop is a flashcard app with swipe-to-grade mechanics — [Google Play](https://play.google.com/store/apps/details?id=com.deckdrop)
- Quizlet lets the learner self-grade long or image answers instead of typing them — [Matuschak notes](https://notes.andymatuschak.org/zPY3itD88kpA9AepbKQaKfG)

### Inferences
- For this app: a flip card with Space, then two buttons ("Again" and "Got it") with keys 1 and 2 plus a swipe on mobile. Show the article with a gender colour (der, die, das) and always pair the colour with the article text. Add an audio button and an example sentence on the back.

### Gaps
- I found no sourced data on whether gender colour-coding improves learning.

## Session design (length, exercise mix, recognition to recall, summaries)

### Takeaway
Sessions are short, a few minutes long. They mix formats, move from recognition (multiple choice) to recall (typing), and requeue missed items at the end.

### Cited Findings
- Quizlet starts a new term with multiple choice, using distractors taken from other cards, then switches to typed production once the term is learned — [Matuschak notes](https://notes.andymatuschak.org/zPY3itD88kpA9AepbKQaKfG)
- Quizlet Learn: adaptive plan, option to study only starred terms, choice of question types. Spell mode requires each word to be spelled correctly twice — [Quizlet help](https://help.quizlet.com/hc/articles/360030986971)
- Drops: 5-minute sessions designed for habit-building, according to its co-founder — [WhistleOut](https://www.whistleout.com/CellPhones/Guides/drops-the-language-learning-app)
- Memrise lets users set the number of words per review session and offers a timed "Speed Review" — [Memrise help](https://memrisebeta.zendesk.com/hc/articles/4578351044625)
- Lingvist repeats a missed word until it is answered right, up to about 5 times according to one user review — [G2](https://www.g2.com/products/lingvist/reviews)
- Clozemaster repeats missed items at the end of the round — [forum](https://forum.clozemaster.com/t/user-interface-v5-teach-me/69173)
- Duolingo marks lesson completion by filling a progress ring — [Pratt](https://ixd.prattsi.org/2021/09/design-critique-duolingo-web-app/)

### Inferences
- Sessions of about 10–15 items. Order: look (intro card), then multiple choice (meaning from German), then match pairs, then typing (German from meaning). End-of-session summary: accuracy, time, a list of missed words, and buttons to "Practise mistakes" or "Continue".

### Gaps
- I could not confirm Quizlet's round size or the content of its end-of-round screen (help pages returned 403). I found no primary source for Duolingo's end-of-lesson stats screen.

## Accessibility (keyboard, focus, colour plus icon, motion)

### Takeaway
Anki has a complete keyboard model. Duolingo exposes toggles for sound effects, haptics and animations. WCAG requires that colour is not the only signal and that motion can be reduced.

### Cited Findings
- Anki shortcuts: Space/Enter to reveal or pick Good, 1–4 for the rating buttons, S to return to the deck overview — [Anki manual](https://docs.ankiweb.net/studying.html)
- Duolingo's "Lesson experience" settings include toggles for Sound effects, Haptic feedback, Animations, Motivational messages and Listening exercises — [Duolingo blog](https://blog.duolingo.com/learning-with-hearing-aids/)
- A user reports that Duolingo's screen-reader accessibility has broken on web and iOS (anecdotal) — [AppleVis](https://applevis.com/comment/76980)
- WCAG 1.4.1 Use of Color: colour must not be the only visual means of conveying information — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- WCAG 2.3.3 Animation from Interactions: users must be able to disable motion animation triggered by interaction — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

### Inferences
- Keyboard model: Enter = Check/Continue, 1–4 = choose an option, Space = flip the card. Move focus to the feedback banner and announce it with aria-live. Use an icon and text together with colour. Respect prefers-reduced-motion. Offer a sound toggle.

### Gaps
- I found no source documenting Duolingo's web keyboard shortcuts.
