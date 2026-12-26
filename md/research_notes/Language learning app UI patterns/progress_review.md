# Progress tracking, spaced-repetition review & motivation UI in learning apps

## How do Anki, Memrise, Lingvist, Quizlet, Duolingo, Busuu, Babbel present the review queue and word strength?

### Takeaway
Leaders give three things: a count of what is due, a 3-level word strength (weak/medium/strong) you can filter by, and one "Review now" button that serves weak words first. Babbel's fixed interval ladder (1→4→7→14→60 days→6 months) is easy to copy in localStorage.

### Cited Findings
- Busuu Vocabulary Review: one "Review now"/"Start quiz" button runs a mix of Weak, Medium and Strong words. Weak words come before Medium, and buttons let you filter by strength level. You can also save favourite words to "Your saved words". — [Busuu help](https://help.busuu.com/hc/en-gb/articles/16941530623249-How-do-I-review-specific-words-in-Vocabulary-Review); [Busuu help](https://help.busuu.com/hc/en-gb/articles/16941990776593-How-can-I-review-my-vocabulary)
- Busuu sets each word's strength from your quiz and exercise results. — [FluentU review](https://www.fluentu.com/blog/reviews/busuu/)
- Babbel review intervals: the next day after a first correct answer, then 4, 7, 14 and 60 days, then 6 months. Custom collections let you review a chosen group of words. — [Babbel support](https://support.babbel.com/hc/articles/205600228)
- Memrise shows progress per word as a growing flower. After several exercises a word is "learned". A "Difficult Words" session reviews 20 hard words at a time. — [Memrise blog](https://www.memrise.com/blog/new-progress-tracking-for-language-learning); [FluentU](https://www.fluentu.com/blog/memrise-review/)
- Lingvist separates "Total words" from "Words mastered" (total is always higher), and its algorithm picks new and review cards together. — [Lingvist FAQ](https://lingvist.com/help/what-are-learned-words/)
- Anki/FSRS: the "desired retention" setting controls workload, and 0.90 is the recommended start (higher means more reviews per day). After rescheduling, many cards can become due at once, and FSRS offers "Postpone" to spread the backlog. — [FSRS4Anki optimal retention](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention); [fsrs4anki-helper](https://github.com/open-spaced-repetition/fsrs4anki-helper)
- The Anki Review Heatmap add-on shows a calendar of daily review counts plus a forecast of upcoming due cards. — [review-heatmap](https://github.com/glutanimate/review-heatmap)

### Inferences
- For this app: store `{level 0–5, due date}` per word using a Babbel-style ladder. Map levels 0–1, 2–3 and 4–5 to Weak/Medium/Strong chips. Put one main button on the home page: "Review N due words", with weak words first. Cap a session at about 20 words, as Memrise does.
- Show "seen" and "mastered" as two separate numbers, as Lingvist does, so the counter stays honest.
- Put a cap on the due backlog, such as "20 today, rest tomorrow", so the queue never looks overwhelming.

### Gaps
- I did not verify Quizlet Learn's mastery UI, Duolingo's Practice Hub or "Words" list, or Babbel's "Review Manager" by name; no searches returned primary sources for them.

## Progress visualisations: which are clearest?

### Takeaway
The patterns that hold up best are counts tied to real learning (words mastered, due today), a strength breakdown bar, and a daily-target meter with a few concrete parts. A calendar heatmap works well for consistency. Levels and badges are mostly decoration.

### Cited Findings
- Lingvist's daily milestones have three concrete parts: 100 cards guessed, 20 new words and 80% accuracy on repeats, about 20 minutes a day. — [Lingvist blog](https://lingvist.com/blog/lingvist-s-improved-milestones-mean-more-motivation)
- Lingvist reports that fewer new cards per day produced faster real learning. — [Lingvist blog](https://lingvist.com/blog/fewer-cards-per-day-faster-learning/)
- Memrise tracks overall progress with points and levels (31 levels, 7 stages) and per-word progress with the flower. — [Memrise blog](https://www.memrise.com/blog/new-progress-tracking-for-language-learning)
- An analysis of 859 streak designs found that streaks almost always count days, not learning. — [Mobbin](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)

### Inferences
- Recommended layout: one stacked bar per chapter or category (weak/medium/strong/new), a "due today" count, a daily goal ring split into new words, reviews and accuracy, and a small 12-week heatmap.

### Gaps
- I found no controlled comparison of rings vs bars vs heatmaps for learner comprehension.

## Streaks, daily goals, celebrations: effective vs manipulative

### Takeaway
Streaks do raise engagement, with large effects in Duolingo's own A/B tests, but they run on loss aversion and count days rather than learning. Gamification research shows small-to-moderate learning gains. Forgiving streaks (freezes, breaks) and pacing over binge sessions are the healthier design.

### Cited Findings
- Duolingo says learners who reach a 7-day streak are 2.4× more likely to come back the next day. No methodology is published. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- Duolingo learners who binge lessons were much more likely to quit than those who paced themselves. — [making.duolingo.com](https://making.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals)
- Duolingo has published posts on streak freezes and streak improvements ([improving the streak](https://blog.duolingo.com/improving-the-streak)) and credits its milestone celebration animation with a week-1 retention lift ([milestone design](https://blog.duolingo.com/streak-milestone-design-animation)). The exact figures (+1.7%, +0.38%) appear only in search snippets and may vary between language versions of the posts, so treat them as unverified.
- After Duolingo allowed breaks, the number of learners with 7+ day streaks reportedly rose by more than 40%. — [UX Magazine](https://uxmag.com/articles/the-psychology-of-hot-streak-game-design)
- Streak designs rely on loss aversion, and their copy escalates to urgency and timers. — [Mobbin](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs); see also [Smashing Magazine 2026](https://smashingmagazine.com/2026/02/designing-streak-system-ux-psychology/)
- A 2023 meta-analysis (Korean EFL) found gamification effects of g≈0.30 in journal articles vs g≈0.80 in theses, which suggests publication bias. It also cites a broader language-subject estimate of g=0.377. — [Sustainability 2023](https://mdpi.com/2071-1050/15/14/11325)
- A 2023 systematic review found few studies that specifically test gamification for foreign-language learning. — [Luo 2023, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10135444/)

### Inferences
- Keep a gentle streak (one free "rest day" a week), with no guilt messages or countdown timers. Celebrate meaningful events such as "10 words moved to Strong" or a chapter mastered, not just opening the app.
- Make the daily goal small and finishable, and stop new words once it is met, so learners pace instead of binging.

### Gaps
- I found no independent peer-reviewed study of streaks' effect on proficiency.

## Exam-prep apps: countdown, plan, score prediction, weak areas

### Takeaway
Exam-prep products are built around the test date. Choosing a date produces a day-by-day plan, a score estimate based on how other users performed, and practice steered toward weak areas.

### Cited Findings
- Magoosh offers study schedules from 1 week to 6 months that spell out exactly what to do each day. — [Magoosh GRE](https://magoosh.com/gre/)
- Magoosh's score predictor compares your performance in the program with real scores from past students. It is only on some plan tiers. — [TUN review](https://www.tun.com/blog/everything-you-need-to-know-about-magoosh/)
- Magoosh's Study Timer counts down the real section length and prompts a 5-minute break after each session. — [Magoosh](https://magoosh.com/act/study-timer-test-prep-stopwatch-app/)
- Lingvist offers a personalised study plan that works back from your goal. — [Lingvist study plan](https://lingvist.com/study-plan/)

### Inferences
- For this app: an exam date in localStorage drives a "days left" countdown and a pace meter ("N words to reach Strong ÷ days left = X per day"). Show a readiness percentage per section or chapter based on the share of words at Strong. Label it as an estimate, since no score data backs it.
- Offer "Practice your weakest category" as a one-tap recommendation.

### Gaps
- I did not research PrepScholar, IELTS/TOEFL apps or Goethe-specific trainers, so I have no primary-source patterns for them.
