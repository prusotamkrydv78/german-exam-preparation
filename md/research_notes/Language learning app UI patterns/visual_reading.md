# Visual design systems & reading/exam-practice screen patterns

## What do Duolingo, Babbel, Busuu, Quizlet, Khan Academy and Brilliant publish about type, color, motion and tone?

### Takeaway
Duolingo is the only one I verified with a public brand site (design.duolingo.com). It is built on one strong core color taken from its mascot, a custom bold rounded display face, and rounded sans for body text. I did not verify Babbel, Busuu, Quizlet, Khan Academy or Brilliant design-system documentation in this pass.

### Cited Findings
- Duolingo's official guidelines call Feather Green "the core color of our brand" and say the core colors are taken from the mascot Duo — [design.duolingo.com/identity/color](https://design.duolingo.com/identity/color)
- The Feather Green hex is #58CC02 (PMS 361 C). This comes from third-party captures of the guidelines — [Brandpalettes](https://brandpalettes.com/duolingo-colors/); [brand-atoms](https://brand-atoms.pages.dev/brands/duolingo)
- The logotype comes in only three colors: feather green, white or gray — [design.duolingo.com/identity/logos](https://design.duolingo.com/identity/logos)
- Feather Bold is a bespoke headline typeface made by Johnson Banks and Fontsmith. Body copy and subheads use DIN Next Rounded — [Canny Creative](https://www.canny-creative.com/brand-breakdown/brand/duolingo/); [Creative Bloq](https://www.creativebloq.com/news/feather-bold)
- Third-party sites disagree on exact heading sizes (48px vs 64–88px). Treat both as unverified — [webdesignhot](https://www.webdesignhot.com/design.md/duolingo/); [shadcn.io](https://www.shadcn.io/design/duolingo)
- Duolingo's design blog covers its core-tab refresh and its widget. Its illustrations give the mascot an expressive emotional state, such as "hopeful and proud" — [Duolingo design hub](https://blog.duolingo.com/hub/design/)

### Inferences
- The pattern to borrow, not the brand: one saturated primary color, a friendly rounded sans, large bold headings, and a mascot or illustration that carries emotion. For an original app, use your own hue and a free rounded or humanist sans (for example Nunito or Inter as body).

### Gaps
- Babbel, Busuu, Quizlet, Khan Academy (Wonder Blocks) and Brilliant were not researched because of the tool budget. Their type scales, motion specs and dark-mode rules are unverified.
- Duolingo's official type scale, radius and motion values were not confirmed.

## How do exam-practice tools lay out reading passages with questions?

### Takeaway
The computer-delivered IELTS uses a split screen with the passage on the left and the questions on the right, plus highlighting and notes. The digital SAT uses short passages, each with one question. Goethe offers an official online A2 practice that gives right/wrong feedback.

### Cited Findings
- On computer-delivered IELTS Reading, the screen is split in half, with the text on the left and the questions on the right, so test takers don't scroll back and forth — [IDP Oman](https://ielts.idp.com/oman/about/which-test-do-i-take/ielts-on-computer/computer-delivered-ielts); [IDP Nepal tips](https://ielts.idp.com/nepal/about/news-and-articles/article-tips-for-ielts-reading-test-on-computer)
- IELTS highlighting works by click-drag, then a right-click "highlight" option. Note-taking tools and a digital notepad are also available — [British Council highlighting](https://takeielts.britishcouncil.org/take-ielts/prepare/computer-delivered-ielts/about/highlighting-text); [British Council reading](https://takeielts.britishcouncil.org/take-ielts/prepare/ielts-on-computer/about/reading)
- The digital SAT Reading and Writing section uses short passages or passage pairs, each followed by one question — [College Board](https://collegereadiness.collegeboard.org/sat/test-design/reading)
- A Khan Academy user said the side-by-side view makes reading easier than the real exam. This is user opinion — [KA community](https://support.khanacademy.org/hc/de/community/posts/360049065992-SAT-Reading-practice)
- Goethe A2 has free practice material for Hören, Lesen, Schreiben and Sprechen, built like the real exam. There is also an online training certified as barrier-free. The online system shows whether answers are right or wrong — [Goethe A2 Übungsmaterial](https://www.goethe.de/de/spr/prf/ueb/pa2.html)

### Inferences
- Desktop: a two-pane layout with the passage scrolling on its own (sticky) and the questions in the other pane. Mobile: tabs or a toggle between "Text" and "Fragen", or a collapsible passage sheet. Provide a question navigator or answer sheet, an optional timer, and a review screen that shows the correct answer, the user's answer and an explanation linked to the passage line.
- Mirroring the Goethe layout (a task heading, an instruction, then items) improves transfer to exam day.

### Gaps
- I did not verify Magoosh, TOEFL Essentials or Bluebook UI specifics, such as timer placement or flag-for-review.
- I did not examine the exact on-screen layout of the Goethe online Lesen trainer.

## Gender color-coding (der/die/das) and accessibility

### Takeaway
The common convention is blue for der, red for die and green for das. Its effectiveness is debated, and red/green conflict under color blindness, so always pair the color with the article text or an icon.

### Cited Findings
- Blue for der, red for die and green for das is commonly recommended. A variant uses pink for feminine and yellow for neuter — [Preply](https://preply.com/en/blog/german-articles-complete-guide); [Polyglot Club](https://polyglotclub.com/wiki/Language%2FGerman%2FGrammar%2FGender-and-Articles)
- Smarter German calls color-coding popular but inefficient because colors are abstract. It recommends vivid image substitution instead (a lion for masculine) — [Smarter German](https://smartergerman.com/blog/color-german-articles/)
- A JAIST thesis studying color-coding for German noun gender reported mixed results — [JAIST](https://dspace.jaist.ac.jp/dspace/bitstream/10119/18804/5/paper.pdf)
- WCAG 1.4.1 (Level A): color must not be the only visual means of conveying information — [W3C contrast/understanding](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum); [WebAIM](https://webaim.org/articles/contrast/)

### Inferences
- Always show the article word ("der") as a colored chip. Optionally add a shape or letter badge. Choose hues that differ in lightness as well as hue (for example dark blue, rose and teal or amber) to survive deuteranopia.
- Correct/incorrect feedback should also use an icon plus a text label, not just green/red.

### Gaps
- No controlled study found comparing color-coding with other methods.

## Readability: line length, font size, serif vs sans, contrast

### Takeaway
Keep body lines to about 50–75 characters, text contrast at or above 4.5:1, and respect reduced-motion preferences.

### Cited Findings
- Optimal line length for body text is 50–75 characters — [Baymard](https://baymard.com/blog/line-length-readability)
- The usual range is 45–75 characters per line, with 66 as the ideal (Bringhurst) — [Wikipedia](https://en.wikipedia.org/wiki/Line_length); Practical Typography suggests 45–90 — [Practical Typography](https://practicaltypography.com/line-length.html)
- WCAG 1.4.3 (AA): text contrast of at least 4.5:1. Large text (24px, or 19px bold) needs 3:1. Ratios are not rounded — [W3C](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum)
- Non-text UI components need 3:1 contrast (SC 1.4.11) — [W3C](https://w3.org/WAI/WCAG22/Understanding/non-text-contrast)
- WCAG 2.3.3 (AAA): non-essential motion triggered by interaction should be disableable. `prefers-reduced-motion` is a sufficient technique (C39) — [W3C 2.3.3](https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions); [C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html)
- Tap-to-translate reader patterns: LingQ shows a meaning on tap, colors unknown words blue and saved words yellow, and tracks known words. Readlang translates on click or drag and highlights words translated before — [LingQ 7](https://www.lingq.com/blog/lingq-7/); [Readlang](https://blog.readlang.com/2015/03/17/auto-highlight-words.html)

### Inferences
- Passage container: `max-w-prose` (about 65ch) in Tailwind, 17–18px body, line-height around 1.6. A sans serif is fine on screens. Offer a glossary popover on tapping a word, showing article, plural and meaning.
- Use the `motion-safe:` / `motion-reduce:` variants in Tailwind.

### Gaps
- No NN/g or recent primary study found on serif vs sans for screen reading. I could not fetch and verify WCAG 2.5.8 (target size minimum, believed to be 24×24 CSS px).
- Dark-mode guidance from the learning apps was not researched.
