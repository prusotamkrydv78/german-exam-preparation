# A2 Prep Nepal

German A2 words with Nepali meanings, plus Lesen practice. Everything runs in the browser and all progress stays there.

| Command | What it does |
|---|---|
| `npm run dev` | Start the app at http://localhost:3000 |
| `npm test` | Test the learning rules, the answer checking and the content |
| `npm run content` | Rebuild the core words after a change in `content-src/` |
| `npm run sheet` | Make the checking sheets for the German teacher and the Nepali reviewer |
| `npm run import-checks -- file.csv "Name"` | Read a filled sheet back, then run `npm run content` |
| `npm run check-forms` | Compare articles, plurals and Perfekt with Wikidata |
| `npm run build:public` | Make the public edition in `out/` |

**Two editions.** The normal one has everything, including our class handout. The public one has only core words and no class words. The build stops if a class word is found inside.

**Where the content lives**
- `vocab-src/*.txt`: all words, article, plural or Perfekt, English. Rebuild with `node scripts/build-vocab.mjs`.
- `content-src/*.txt`: core words with Nepali meaning and sentence.
- `content-src/checks.csv`: what people have checked. If a text changes, its check no longer counts.
- `public/audio/`: recordings. New ones: see the top of `scripts/make-audio.py`.

**Learning rules:** `src/lib/schedule.ts`. The reasons are in `../md/reports/Vocabulary app ideas for Nepal.md`.

Launch steps: `../md/launch/Public launch steps.md`.
