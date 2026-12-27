# A2 Prep Nepal

The website: a German A2 course in 20 stages with Nepali meanings, study groups and a community. It needs the backend in `../a2-api` for accounts. Lessons also work without it and offline.

Start both with `../start.cmd`. How to put it online: `../md/launch/Hosting the app.md`.

| Command | What it does |
|---|---|
| `npm run dev` | Start the app at http://localhost:3000 |
| `npm test` | Test the learning rules, the answers, the content, and what login, logout and sync do to the progress on a device |
| `npm run test:browser -- http://localhost:3100` | Test login, drafts, listening, recording, homework and the whole practice exam in Chrome. Needs a built site (`npm start`) and a **test** backend |
| `npm run content` | Rebuild the core words after a change in `content-src/` |
| `npm run sheet` | Make the checking sheets for the German teacher and the Nepali reviewer |
| `npm run import-checks -- file.csv "Name"` | Read a filled sheet back, then run `npm run content` |
| `npm run check-forms` | Compare articles, plurals and Perfekt with Wikidata |
| `npm run build` | Build the site (`API_URL` = address of the backend) and check that no class words are inside |
| `npm run build:public` | The same, but ignore `.env.local` |

**Two editions.** The normal one is public: only core words, no class handout. `NEXT_PUBLIC_EDITION=full` in `.env.local` shows everything on our own computer. Never set it on a host.

**Where the content lives**
- `vocab-src/*.txt`: all words, article, plural or Perfekt, English. Rebuild with `node scripts/build-vocab.mjs`.
- `content-src/*.txt`: core words with Nepali meaning and sentence.
- `content-src/checks.csv`: what people have checked. If a text changes, its check no longer counts.
- `src/data/course.ts`: the 20 stages with grammar, writing and speaking.
- `src/data/hoeren.ts`: the listening practice. After a change in a dialogue, record it again: see the top of `scripts/make-dialogues.py`. It lists sentences to check by ear.
- `src/data/sprechen.ts`: the spoken sample answers and the calendar task, recorded in the same way.
- `src/lib/exam.ts`: which texts the practice exam uses, its times and points.
- `src/data/grammar.ne.ts`: the grammar texts in Nepali.
- `class-audio/`: recordings of class words, never public.
- `public/audio/`: recordings. New ones: see the top of `scripts/make-audio.py`.

**Learning rules:** `src/lib/schedule.ts`. The reasons are in `../md/reports/Vocabulary app ideas for Nepal.md`.

Launch steps: `../md/launch/Public launch steps.md`.

**Accounts and sync:** the device keeps a full copy. `src/lib/sync.ts` compares it with the backend, and the newer answer wins.
