# Home, course map, navigation and onboarding UI in language-learning apps

## How do top apps structure the home screen (continue CTA, daily goal, streak, review due, progress)?

### Takeaway
The leading apps make home a "what's next" screen: Duolingo's home *is* the path, with a jump-to-current button. Babbel's course overview shows finished lessons, the next lesson and a progress circle. Memrise and Lingvist put a daily goal and a "review now" prompt up front. Exam-prep tools like Magoosh add a test-date panel that says whether the learner is on track.

### Cited Findings
- Duolingo's home screen is one vertical path of circles. A floating arrow button in the bottom right jumps back to the current position. Tapping a circle opens a popup describing the lesson topic. — [Duolingo blog](https://blog.duolingo.com/new-duolingo-home-screen-design)
- On Duolingo, a heart icon in the top bar starts practice for free users. Super subscribers get a Practice Hub tab (barbell icon). Quests sit under a chest-icon tab. — [Duolingo blog](https://blog.duolingo.com/new-duolingo-home-screen-design)
- Babbel's course overview shows which lessons are finished, what comes next, completed lessons per course and a progress circle. User research found learners wanted "clearer direction on what to do next". — [Babbel Magazine](https://www.babbel.com/en/magazine/course-overview-update)
- Memrise's Home page asks users to do Review / Difficult Words when the algorithm predicts forgetting. Daily goals are set per course from the course card, and both new words and reviews count toward the goal. An earlier design used a weekly goal tracker (35 words, 5 videos, 5 conversations). — [Memrise help](https://memrise.zendesk.com/hc/en-us/articles/360015888417), [Memrise blog](https://www.memrise.com/blog/new-progress-tracking-for-language-learning)
- Lingvist (2017) used three daily goals: 100 cards guessed, 20 new words, 80% correct on repeats, sized for about 20 minutes a day. — [Lingvist blog](https://lingvist.com/blog/lingvist-s-improved-milestones-mean-more-motivation)
- Magoosh's dashboard has a "my test date" section showing the upcoming exam date and a note on whether the student is on track for their score goal. On first login, students pick a study schedule (e.g., 1-month or 3-month, beginner or advanced). — [Magoosh Schools](https://schools.magoosh.com/resource_hub/student-dashboard), [e-student review](https://e-student.org/magoosh-review/)
- Duolingo's core-tabs redesign used tiered header sizes by tab purpose, consistent title placement, a minimal set of type styles and whitespace instead of heavy containers. Large header art was cut when it carried no useful information. — [Duolingo blog](https://blog.duolingo.com/core-tabs-redesign)

### Inferences
- For a Goethe A2 app, the hero should be one "Continue: <next lesson>" card. Under it: a slim row with the countdown to the exam (with an on-track/behind note, Magoosh-style), the daily goal ring and the count of words due for review.
- Keep at most 3–4 stats visible. Everything else belongs on secondary pages.

### Gaps
- I found no first-hand description of the current Busuu, Drops or Goethe Deutschtrainer home screens. The search turned up only generic or older material.
- I didn't fetch the Caio Barrocal case study of Babbel's Home tab ([Phase 1](https://caiobarrocal.format.com/12080198)), so its component details aren't covered.

## How are course maps / unit paths / topic lists presented, and how are states shown?

### Takeaway
Duolingo moved from a free-choice skill tree to a linear path (2022), justified by spaced repetition. Babbel keeps a course list with a recommended syllabus and lets users jump to themed units without losing their place.

### Cited Findings
- On Duolingo's path, each circle equals one old crown level, and levels from different skills are interleaved (the "hover/waterfall" method). Completed levels turn gold and can be replayed. Stories appear as book-icon nodes on the path. — [Duolingo blog](https://blog.duolingo.com/new-duolingo-home-screen-design)
- Duolingo units have descriptive headers ("Get directions" instead of "City 3"), a guidebook in the unit's top-right corner and an end-of-unit Legendary challenge. — [Duolingo blog](https://blog.duolingo.com/new-duolingo-home-screen-design)
- The linear path removed the option to choose your next lesson. Duolingo's VP of design called it "a complete reboot of our product strategy". — [NBC News](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655), [Apple Developer](https://developer.apple.com/news/?id=jhkvppla)
- In 2025, Duolingo began breaking units into smaller chunks for intermediate learners. — [Duolingo blog](https://blog.duolingo.com/intermediate-mini-units)
- Babbel recommends a lesson sequence based on goal and level. Users can move between core courses and themed units (e.g., travel) in a couple of taps. — [Babbel Magazine](https://www.babbel.com/en/magazine/course-overview-update)
- DW Learn German offers a placement test, CEFR-level courses (A1/A2/B1) plus side courses, and user bookmarks for lessons. — [App Store](https://apps.apple.com/us/app/-/id1224076534)

### Inferences
- A Kapitel-based A2 course fits a hybrid: an ordered list of chapters (done / current / not started). Each chapter gets a plain-language topic title ("Kapitel 4 · At the doctor") and a progress bar. Nothing is hard-locked, because exam learners need random access. A "recommended next" marker gives the path guidance without blocking anything.
- Descriptive unit titles beat numbered ones (Duolingo's change).

### Gaps
- Duolingo's styling for locked and current nodes isn't described in the primary source.

## Mobile bottom tab bars vs desktop navigation

### Takeaway
Guidelines converge on 3–5 bottom tabs on phones, each with an icon and a label. Duolingo uses icon tabs for Learn, Practice, Quests, Leaderboard and Profile. Desktop web apps generally move these into a left sidebar.

### Cited Findings
- Avoid more than five bottom-nav destinations, because tap targets get too close. — [Smashing Magazine](https://smashingmagazine.com/2016/11/the-golden-rules-of-mobile-navigation-design)
- Apple's guidance, as summarized by SAP: no more than 5 tabs in compact width and 6 in regular width. — [SAP Fiori](https://www.sap.com/design-system/fiori-design-ios/v25-4/components/navigation-and-search/tab-bar/usage)
- Tab bars are for top-level destinations, not sub-destinations. Overflow goes to a "More" tab. — [Visa Design](https://design.visa.com/components/tab-bar/usage/), [Oracle](https://www.oracle.com/webfolder/ux/mobile/pattern/navigationbar.html)
- In Mobbin's survey of real apps, tab bars have 2–6 tabs. — [Mobbin](https://mobbin.com/glossary/tab-bar)
- Duolingo's tabs were added over time and "didn't look like they belonged together". The redesign unified them into one family. — [Duolingo blog](https://blog.duolingo.com/core-tabs-redesign)

### Inferences
- Use 4 tabs with labels: Home, Learn (chapters), Practice/Review, Exam (mock tests). On desktop, use a left sidebar with the same items, or a top nav.

### Gaps
- I found no authoritative source on how Duolingo's web layout differs from its mobile layout, and no NN/g article came up.

## Onboarding, goal setting and empty states

### Takeaway
The best flows let users try the product before signing up and ask only for things that change the plan (goal, level, time per day, exam date). They then show a recommended plan straight away.

### Cited Findings
- Duolingo's onboarding "begins with the product and ends with optional account creation", using personalization and the mascot. — [Appcues GoodUX](https://goodux.appcues.com/blog/duolingo-user-onboarding)
- Duolingo's onboarding has been described as built on progressive disclosure. Later features are introduced with slide-out modals and email. — [UserGuiding](https://userguiding.com/blog/duolingo-onboarding-ux)
- Babbel asks for a motivation (hobby, career, family, travel, mental workout) and a level, either self-selected or via placement quiz. It then suggests courses. — [Babbel Magazine](https://www.babbel.com/en/magazine/course-overview-update)
- Magoosh asks for the test date, target score and familiarity with the exam, then recommends a schedule the user can switch. — [e-student review](https://e-student.org/magoosh-review/), [Magoosh Schools](https://schools.magoosh.com/resource_hub/student-dashboard)

### Inferences
- For Goethe A2, use a 3-step setup (exam date → minutes per day → current Kapitel), then show a home screen with a filled-in "Start Kapitel X" card. Avoid an empty screen.

### Gaps
- No sources found on empty-state designs specifically.

## Known criticisms and what to avoid

### Takeaway
Streaks, guilt notifications and leaderboards can push learners to protect numbers instead of learning. Keep gamification light and tied to learning outcomes.

### Cited Findings
- A qualitative study (Duolingo forums plus 15 interviews) identified "dark nudges", compulsion and herding as causes of gamification misuse that displace learning. — [arXiv 2203.16175](https://arxiv.org/abs/2203.16175)
- Streaks shift motivation to protecting a number. Duolingo uses guilt-based messaging. — [The Decision Lab](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)
- Speed-running easy lessons to save a streak keeps the retention mechanism running without the learning. — [DEV Community](https://dev.to/pocket_linguist/why-duolingos-gamification-works-and-when-it-doesnt-1d4)
- Users report quitting long streaks and feeling relief. — [PCWorld](https://www.pcworld.com/article/2924235/why-i-fell-out-of-love-with-duolingo.html), [HN](https://news.ycombinator.com/item?id=44100035)
- Counterpoint: some users credit streaks and leaderboards with keeping them motivated. — [HN](https://news.ycombinator.com/item?id=44100035)

### Inferences
- Show a gentle streak, or none, with no guilt copy. Measure progress in words mastered, chapters done and readiness for the exam date, not points.

### Gaps
- Most of the criticism is commentary. I found no regulatory finding.
