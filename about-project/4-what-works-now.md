# What works now

## For students
- **Today:** the next lesson or review, and the days left until the exam
- **Learn:** 20 stages with words, grammar, writing and speaking. 8 of them also have a reading exercise
- **Review and all words:** 838 core words on the public site, with Nepali meaning, sentence and sound
- **Groups:** join by code, chat, weekly goal, 10-word challenges
- **Community:** questions, and writing corrected by other students
- **Account:** the same progress on every device
- **Safety:** rules, report, block, and a page for moderators

## Technology
| Part | What we use | Folder |
|---|---|---|
| Website | Next.js, React, TypeScript, Tailwind CSS | `a2-prep` |
| Backend | ASP.NET Core (.NET 10), Entity Framework Core | `a2-api` |
| Database | SQL Server, database `A2PrepNepal` | made by the backend |

The browser talks only to the website. The website passes requests to the backend, and the backend reads and writes the database.

## Folders
| Folder | Inside |
|---|---|
| `about-project` | This overview |
| `a2-prep` | The website. More in its [README](../a2-prep/README.md) |
| `a2-api` | The backend. More in its [README](../a2-api/README.md) |
| `md` | Research, study plan and launch guides |
| `html` | The research and study plan for reading in a browser |
| `website` | The first version, no longer used |

## Start it
Double-click `start.cmd`, wait until both windows are ready, then open http://localhost:3000. Close the two windows to stop.

## What is tested
The learning rules, the backend, and the whole path of two students in Chrome, on a phone-size and a desktop screen. Not tested yet: real phones, a real host, many students at once.

## What is missing
- Listening practice (Hören)
- Class words for Kapitel 1 to 3
- A check of words, course texts, Nepali pages and sound by people: 0 of 838 words so far
- A way back in without both password and recovery code
