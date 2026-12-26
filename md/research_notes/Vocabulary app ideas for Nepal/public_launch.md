# Taking the German A2 vocabulary app public: legal, audio, offline, sync, privacy, hosting, quality

All sources were read on 26 December 2026 unless marked otherwise. "Snippet only" means the claim comes from a search result and the page itself was not opened. "Local check" means a calculation run on this project's own word files. Most web pages were read through a tool that summarises them, so check the exact wording at the link before relying on it in a contract or permission request. **This is not legal advice.** Points marked **ASK** need the rights holder or a lawyer.

## Overview: what is the recommended launch setup?

### Takeaway
A free public launch is feasible for about $0-25 in one-off costs: static site on Cloudflare, no accounts, progress saved on the phone with an export code, and audio generated once and stored as files. The real blockers are content rights (the class handout, provenance of the word list) and a teacher check, not technology.

### Cited Findings
| Area | Recommended | Cost | Main reason |
|---|---|---|---|
| Word data | Own list, own examples, checked against Wikidata (CC0) | $0 | [Wikidata lexemes are CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) |
| Class handout section | Remove from the public build until the teacher agrees in writing | $0 | See copyright section (inference) |
| Audio | Amazon Polly files generated once; browser voice as fallback only | about $1.65-3.10 per full run at list price | [Polly price](https://aws.amazon.com/polly/pricing/), [Polly FAQ on caching and ownership](https://aws.amazon.com/polly/faqs/) |
| Offline | Installable web app plus a service worker (Serwist) | $0 | [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps) |
| Progress | On device, with export/import code; accounts later | $0 | [Safari 7-day deletion](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) makes a backup necessary |
| Hosting | Cloudflare static assets | $0 plus optional domain | [Static asset requests are free and unlimited](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) |
| Google Play | Later, not at launch | $25 once | [Fee](https://support.google.com/googleplay/android-developer/answer/6112435); [12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465) |

### Inferences
- Suggested order: (1) remove or clear the class handout and write down where the words came from; (2) automatic checks, then teacher review; (3) audio files; (4) installable offline app with export code; (5) privacy page, credits page, report button; (6) small beta; (7) public launch; (8) Google Play and accounts only if users ask.

### Gaps
- Domain price was not researched.

## What is the copyright position of the Goethe A2 Wortliste?

### Takeaway
The list is openly downloadable but not openly licensed. Its imprint says any use beyond what the law allows needs the Goethe-Institut's prior written consent, and it specifically forbids storing it in a network. Link to it; do not copy it, its example sentences or its layout.

### Cited Findings
- Imprint (© 2016 Goethe-Institut), read directly in the PDF: "Das Werk und seine Teile sind urheberrechtlich geschützt. Jede Verwertung in anderen als den gesetzlich zugelassenen Fällen bedarf deshalb der vorherigen schriftlichen Einwilligung des Goethe-Instituts." (The work and its parts are protected; any use beyond what the law allows needs prior written consent.) — [Goethe-Zertifikat A2 Wortliste, PDF p. 2](https://www.goethe.de/pro/relaunch/prf/en/Goethe-Zertifikat_A2_Wortliste.pdf)
- The imprint adds that neither the work nor its parts may be copied across, stored or placed in a network without consent, including school intranets. — [same PDF](https://www.goethe.de/pro/relaunch/prf/en/Goethe-Zertifikat_A2_Wortliste.pdf)
- The list is an extract from "Goethe-Zertifikat A2: Prüfungsziele, Testbeschreibung" (Hueber, ISBN 978-3-19-051868-5), so the publisher may also hold rights. It says the A2 vocabulary covers about 1,300 lexical units. — [same PDF](https://www.goethe.de/pro/relaunch/prf/en/Goethe-Zertifikat_A2_Wortliste.pdf)
- German law also gives a database maker the exclusive right to copy and publish a whole database or a substantial part of it, including repeated, systematic taking of small parts. — [§ 87b UrhG](https://www.gesetze-im-internet.de/urhg/__87b.html)
- Local check: 1,625 of the app's 2,252 single-word entries (72%) also appear somewhere in the text of the Goethe PDF, example sentences included. The project's source files hold 2,359 rows before duplicates are removed.

### Inferences
- A single German word, its article and its plural are facts of the language and are unlikely to be protected one by one. The risk is in copying the selection, arrangement or example sentences. **ASK** a lawyer if any part of the app's list was copied or closely derived from the PDF.
- High overlap is expected for any A2 list and does not show copying. It does make a short written record of how the list was made worth keeping.
- The app has about 1,900 words against the official figure of about 1,300, so do not call it "the official list" or "the complete Goethe list".
- The teacher's class handout is somebody else's material (the teacher's, or a textbook publisher's). Keep it out of the public build unless there is written permission. **ASK** the teacher which book the words come from.
- Useful first request to the Goethe-Institut: may the app (a) mark which words are on the official list, and (b) use the exam name in its description?

### Gaps
- The website's own imprint page (goethe.de/en/imp.html) refused automated access (HTTP 403), so no further pages were requested there. The finding above rests on the PDF, which was served normally. A person should open the site terms in a browser.

## Which open German sources can be used, and on what terms?

### Takeaway
Wikidata is the easiest (no conditions). Tatoeba text and Leipzig corpora need credit. Wiktionary and Lingua Libre need credit and share-alike. DWDS is not usable without permission. No ready German-Nepali dataset with a clear open licence was found.

### Cited Findings
| Source | Licence | Duties | Useful for |
|---|---|---|---|
| Wikidata lexemes | [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) | None | Article, forms; safest base |
| Wiktionary (English) | [CC BY-SA 4.0 and GFDL](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) | Credit, licence link, state changes, [share adaptations under the same licence](https://creativecommons.org/licenses/by-sa/4.0/deed.en) | Plurals, perfect forms, meanings, IPA |
| Wiktionary (German) | GFDL on its [copyright page](https://de.wiktionary.org/wiki/Wiktionary:Urheberrechte_beachten); page itself shown as CC BY-SA 4.0 | As above | German definitions |
| Kaikki (Wiktionary as data) | [No licence stated on its page](https://kaikki.org/dictionary/German/index.html) | Treat as Wiktionary's; academic citation requested | Machine-readable checking; 353,033 German words, dump of 1 Oct 2026 |
| Tatoeba sentences | [CC BY 2.0 FR by default](https://tatoeba.org/en/terms_of_use), a few CC0 | Name the sentence author | Example sentences |
| Tatoeba audio | [Chosen per speaker; empty licence field means no reuse outside Tatoeba](https://tatoeba.org/en/downloads) | Check every file | Limited |
| DWDS | [Use beyond § 60d UrhG only with express permission](https://www.dwds.de/d/nutzungsbedingungen); text and data mining rights reserved | Do not scrape or copy | Manual look-up by a person |
| Leipzig Corpora | Downloads CC BY; other data and applications CC BY-NC ([terms page](https://wortschatz.uni-leipzig.de/en/usage), **snippet only**, server timed out) | Credit | Word frequency |
| Wikimedia Commons | [Set per file](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia); no warranty from Wikimedia | Check and credit each file | Audio, images |
| Lingua Libre | [CC BY-SA 4.0](https://en.wikipedia.org/wiki/Lingua_Libre) (secondary source; own site timed out) | Credit speaker, share-alike | Human word audio |
| FreeDict German-English | 517,534 headwords, built from the TU Chemnitz list ([metadata](https://freedict.org/freedict-database.json)), whose site says the list is under the GNU public licence ([TU Chemnitz](https://dict.tu-chemnitz.de/doc/faq.en.html)) | GPL copyleft | Offline checking of English meanings |

Sizes, measured directly:
- Wikidata holds 242,016 German lexemes, 182,274 of them nouns with a gender. It holds only 23 Nepali lexemes. — [Wikidata query service](https://query.wikidata.org/)
- About 3,312 concepts linked from German word senses have a Nepali label in Wikidata. — [Wikidata query service](https://query.wikidata.org/)
- Tatoeba has 790,527 German and 4,506 Nepali sentences. — [Tatoeba statistics](https://tatoeba.org/en/stats/sentences_by_language)
- Tatoeba has only 6 direct Nepali-German links, against 3,920 Nepali-English links. — [Tatoeba exports](https://downloads.tatoeba.org/exports/per_language/)
- Of 32,941 German Tatoeba audio entries, 16,345 have no licence (not reusable), 11,262 are CC BY-NC 4.0 and 5,334 are CC BY 4.0. — [Tatoeba exports](https://downloads.tatoeba.org/exports/per_language/)
- Only 46 German Tatoeba sentences are CC0. — [Tatoeba exports](https://downloads.tatoeba.org/exports/per_language/)
- Commons holds 26,364 German and 170 Nepali Lingua Libre files. — [Commons category](https://commons.wikimedia.org/wiki/Category:Lingua_Libre_pronunciation-deu)

German-Nepali:
- FreeDict's metadata has no Nepali dictionary. — [FreeDict metadata](https://freedict.org/freedict-database.json)
- German Wikibooks has an incomplete German-Nepali vocabulary page, and Glosbe has an online dictionary; no clear reusable dataset was found (**snippet only**). — [Wikibooks](https://de.wikibooks.org/wiki/Nepali/_Vokabular), [Glosbe](https://glosbe.com/de/ne)

### Inferences
- **Checking** the app's words against Wiktionary or FreeDict and fixing mistakes by hand is much lower risk than **copying** their text into the app. If text is copied from Wiktionary, publish that data file under CC BY-SA 4.0 with a credits page. Keep it in a separate file from the app's own content.
- Do not mix GPL (FreeDict) data into the shipped word file. Use it only as a checking tool.
- Write new example sentences for A2 level and have them checked, rather than importing Tatoeba ones: they need a credit each, and level and naturalness vary. Tatoeba itself says its [downloads are not meant for studying](https://tatoeba.org/en/downloads).
- Nepali meanings must be made: draft from the English meaning, then review by a Nepali speaker who knows German. This is also a point of difference from other apps.

### Gaps
- How far CC BY-SA reaches into an app that displays Wiktionary text next to its own content was not settled. **ASK** if copying at scale.
- The share of the app's words that have a Lingua Libre recording is unknown; the Commons API returned "too many requests" and was not retried.
- The Leipzig licence version (3.0 or 4.0) was not confirmed.

## Can the site say "for the Goethe-Zertifikat A2"?

### Takeaway
Probably yes, as a plain description in text with a clear "not affiliated" line. Do not use the logo, the Goethe green look, or the name in the app name, domain or icon. No permission or rule from the Goethe-Institut on this was found, so ask them.

### Cited Findings
- German trade mark law lets third parties use a mark to refer to the owner's goods or services, and use signs that describe purpose, as long as the use follows honest commercial practice. — [§ 23 MarkenG](https://www.gesetze-im-internet.de/markeng/__23.html)
- The Wortliste imprint says registered marks belong to their owners even when not marked as such. — [Goethe PDF p. 2](https://www.goethe.de/pro/relaunch/prf/en/Goethe-Zertifikat_A2_Wortliste.pdf)
- Goethe-Institut e.V. is listed as owner of US trade marks, including GOETHE-INSTITUT (**snippet only**; page refused access). — [Justia](https://trademarks.justia.com/owners/goethe-institut-e-v-4006917)
- Local check: the app already carries "a free, independent study site, not affiliated with or endorsed by the Goethe-Institut" in its layout.

### Inferences
- Good wording: "Independent practice for learners preparing for the Goethe-Zertifikat A2. Not affiliated with or endorsed by the Goethe-Institut."
- Avoid: "official", "Goethe app", "Goethe A2 Trainer" as a product name, pass guarantees, and any certificate that looks like an exam certificate.
- App store listings carry more risk than a web page because the name and icon stand alone. Keep "Goethe" to the description there.

### Gaps
- The Goethe-Institut's own rules on third-party use of its name were not found or readable. **ASK** the Goethe-Institut, and a lawyer before any paid version.
- Whether "Goethe-Zertifikat" is registered in Nepal, the EU or Germany was not checked in an official register.
- Nepali trade mark law was not researched.

## What is the best audio option?

### Takeaway
Browser speech is not reliable enough to be the main audio, especially on Android, where a missing German voice can be read by an English one. Pre-generated files for all words and sentences cost about $2-3 at list price and work offline.

### Cited Findings
Browser speech:
- Chrome on Android returns a list of languages, not installed voices. It lists languages whose voice pack is not installed, and if one is chosen Chrome falls back to an **English** voice. — [Readium speech notes](https://readium.org/speech/docs/WebSpeech.html) (text read from the project's [source file](https://raw.githubusercontent.com/readium/speech/HEAD/docs/WebSpeech.md))
- Only the system language and some popular languages are preloaded on standard Android. The voices vary by phone maker, and those notes were tested on Google Pixel phones only. — [Readium](https://readium.org/speech/docs/WebSpeech.html)
- On iOS all browsers use Safari's engine. Downloaded voices do not appear in the web list, and installing a better version of a preloaded voice can make a whole language disappear. — [Readium](https://readium.org/speech/docs/WebSpeech.html)
- User reports describe German voices missing from the web list on iOS 16 (**snippet only**). — [Apple developer forum](https://developer.apple.com/forums/thread/723503)
- The voice list can be empty at first and must be read again on the `voiceschanged` event. — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)

Prices per 1 million characters, and the cost of one full run. Volume estimate: about 17,500 characters for 1,900 words with article (local average) plus 85,500 for 1,900 sentences of 45 characters (assumption), about **103,000 characters** in total.

| Provider | Price | One run at list price | Free allowance | Storing and sharing the audio |
|---|---|---|---|---|
| Amazon Polly Neural | [$16](https://aws.amazon.com/polly/pricing/) | $1.65 | 1M a month for first 12 months | [Cache and replay at no extra cost; output "belongs to you"](https://aws.amazon.com/polly/faqs/) |
| Amazon Polly Generative | [$30](https://aws.amazon.com/polly/pricing/) | $3.09 | 100K a month for first 12 months | Same |
| Google Standard / WaveNet | [$4](https://cloud.google.com/text-to-speech/pricing) | $0.41 | 4M a month | See below |
| Google Neural2 | [$16](https://cloud.google.com/text-to-speech/pricing) | $1.65 | 1M a month | See below |
| Google Chirp 3 HD | [$30](https://cloud.google.com/text-to-speech/pricing) | $3.09 | 1M a month | See below |
| Azure Neural HD | [$22, East US](https://prices.azure.com/api/retail/prices) | $2.27 | None listed for HD | Not found |
| Azure Neural | Real-time price not confirmed | - | [0.5M a month](https://azure.microsoft.com/en-us/pricing/details/speech/) | Not found |
| ElevenLabs | [Starter $6 for 30K credits, Creator $22 for 121K](https://elevenlabs.io/pricing) | $6-22 for one month | 10K credits | [Free plan non-commercial only; paid users keep output rights and may use downloads outside the service](https://elevenlabs.io/terms-of-use) |

- Polly German voices: Vicki and Daniel are both neural and generative; Lennart and Tina are generative only. Austrian (Hannah) and Swiss (Sabrina) voices also exist. — [Polly voices](https://docs.aws.amazon.com/polly/latest/dg/available-voices.html)
- AWS may use and store content sent to Polly to improve its service unless an opt-out policy is set. — [AWS Service Terms 50.3](https://aws.amazon.com/service-terms/)
- Google says it claims no ownership of generated output, but its generative AI terms bar using such a service as part of a site "directed towards or likely to be accessed by" people under 18. Text-to-Speech is listed separately, yet the definition also covers "any generative AI features" of a service. — [Google service terms, section 20](https://cloud.google.com/terms/service-terms), [services summary](https://cloud.google.com/terms/services)

### Inferences
- **Recommendation: Amazon Polly Neural or Generative.** It has the clearest statement on storing audio and owning the output. Listen to 20 test words (with ü, ö, ch, r, long compounds) before generating everything.
- Google is cheaper and may be free, but the under-18 clause is a real question for a student audience. **ASK** Google before relying on Chirp or Gemini voices.
- File size: assuming 1.2 seconds a word and 3.5 seconds a sentence, about 2.5 hours of audio, or 35-52 MB at 32-48 kbps. Download by topic, not all at once, for users on mobile data.
- Generate the noun with its article ("der Tisch"), store a hash of the text per file, and regenerate only changed entries.
- Human recordings sound best and need no provider terms. 1,900 words plus sentences is several days of work including editing. A realistic version is one German speaker recording the 200-300 hardest or most common words, with a written licence covering app, store and future paid use.
- The current code (`a2-prep/src/lib/speak.ts`) picks the first voice starting with "de" and speaks even when none is found. Until files exist, hide the button or show "No German voice on this phone" when no German voice is found. Chrome on Android can still list a German voice that is not installed, so this check is not complete.

### Gaps
- No measured data was found on how many phones in Nepal have a working German voice. Test on 5-10 common Android phones.
- The Polly FAQ does not use the word "redistribute"; the reading above rests on output ownership plus free caching. **ASK** AWS support if this must be certain.
- OpenAI's speech prices were not on its pricing page, and ElevenLabs credit use per character was not verified.
- No price quotes for human voice work were collected.

## What can a Next.js 16 web app do offline and when installed?

### Takeaway
It can be installed, work offline and send notifications on both systems, but offline needs an added service worker, iPhone users must install by hand, and Safari can delete all progress after 7 days without use unless the app is on the Home Screen.

### Cited Findings
- Next.js has built-in support for the app manifest. For full offline caching its guide names Serwist, with examples for Turbopack and webpack. — [Next.js PWA guide, updated 23 Nov 2026](https://nextjs.org/docs/app/guides/progressive-web-apps)
- The new `useOffline` hook only detects connection loss and retries requests. It is experimental and not recommended for production. — [Next.js useOffline](https://nextjs.org/docs/app/api-reference/functions/use-offline)
- **Static export does not support Cache Components**; that setting must be turned off to use `output: 'export'`. — [Next.js static exports, updated 2 Dec 2026](https://nextjs.org/docs/app/guides/static-exports). Local check: this project runs Next 16.5.3 with `cacheComponents: true`, so a pure static export needs a config change.
- Static export also excludes Server Actions, custom headers, redirects and default image optimisation. — [same page](https://nextjs.org/docs/app/guides/static-exports)
- Install buttons using `beforeinstallprompt` do not work on iOS Safari. — [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)

Storage:
- Safari deletes all script-written storage (localStorage, IndexedDB, service worker caches) after seven days of Safari use without interaction with the site. Home Screen web apps have their own counter, reset by using the app, and are not expected to lose data. — [WebKit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)
- MDN confirms the 7-day rule applies when cross-site tracking prevention is on. — [MDN storage limits](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- localStorage is limited to 5 MiB per origin. Chrome allows an origin up to 60% of disk for IndexedDB and caches; Safari allows about 60%. — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- When space runs low, browsers delete the least recently used site's data, all of it at once. `navigator.storage.persist()` asks for protection; Chrome and Safari decide without a prompt. — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Safari's decision considers whether the site is opened as a Home Screen app. — [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)

Notifications:
- iOS needs version 16.4 or later, a Home Screen install, and a user tap before asking permission. — [WebKit web push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Sending push also needs a server and a database of subscriptions. — [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)

Google Play wrapper (Trusted Web Activity, TWA):
- A TWA shows the web app full screen in the user's browser; site and app ownership is proven with Digital Asset Links. Bubblewrap is a tool for building one. — [Chrome TWA docs](https://developer.chrome.com/docs/android/trusted-web-activity/)
- Play Console costs a single US$25. The account holder must be at least 18, and Google may ask for government ID. — [Play Console help](https://support.google.com/googleplay/android-developer/answer/6112435)
- Personal accounts created after 13 November 2023 must run a closed test with at least 12 testers opted in continuously for 14 days before applying for production. Review usually takes seven days or less. — [Play testing rules](https://support.google.com/googleplay/android-developer/answer/14151465)
- Since 31 August 2026 new apps and updates must target Android 16 (API 36). — [Android target API rules](https://developer.android.com/google/play/requirements/target-sdk)

### Inferences
- Launch as an installable web app. Add Google Play afterwards, once 12 or more real users can act as testers. Allow at least three weeks for that step.
- Prompt iPhone users to add the app to the Home Screen early, and explain that progress may be lost otherwise.
- Move progress to IndexedDB, call `persist()` after the first finished lesson, and offer a backup code. IndexedDB alone does not avoid the Safari rule.
- Skip push reminders at launch: they would add a server, a database and personal data.

### Gaps
- The TWA pages read did not say whether the wrapper shares saved progress with Chrome. Test it before moving users.
- Apple App Store distribution was not researched.

## Should the app launch without accounts?

### Takeaway
Yes. Launch without accounts and offer an export/import code. Add optional sign-in only if users ask for it across devices.

### Cited Findings
| | Supabase Free | Firebase Spark |
|---|---|---|
| Monthly active users | [50,000](https://supabase.com/pricing) | [50,000](https://firebase.google.com/pricing) |
| Database | 500 MB, 2 active projects | Firestore 1 GiB |
| Traffic | 5 GB plus 5 GB cached | 10 GiB a month |
| Daily limits | None listed | 50K reads, 20K writes, 20K deletes |
| Catch | Paused after a week of low activity; no automatic backups | File storage needs the paid plan; phone sign-in not on Spark |
| Next step | From $25 a month | Pay as you go (Blaze) |

- A paused Supabase project can be restored within one year. A few requests a day is typically enough to avoid pausing. — [Supabase pausing rules](https://supabase.com/docs/guides/platform/free-project-pausing)

### Inferences
- No accounts means no passwords, emails, breach risk or deletion requests, and far less privacy work.
- Export design: a versioned JSON file for full backup, and a short code or QR for moving phones. Include a schema version, validate on import, and merge by the latest review date per word instead of overwriting.
- If sync comes later, **Supabase** suits this better: plain SQL, easy export, no daily write cap. Use one row per user with a compact progress blob. With Firebase, saving after every card could burn the 20,000 daily writes with about 200 active users (at 100 cards each), so batch the writes.

### Gaps
- Cloudflare D1/KV and PocketBase were not compared.

## What privacy rules apply, and what is the minimum?

### Takeaway
With no accounts, no ads and cookieless analytics, the minimum is a short clear privacy page and no consent banner in most readings. Nepal's 2018 Act applies strict consent wording and criminal penalties, so collecting nothing is the best protection.

### Cited Findings
Nepal, from the [Privacy Act 2075 (2018), English text](https://lpr.adb.org/sites/default/files/resource/%5Bnid%5D/nepal-the-privacy-act-2075-2018-english.pdf):
- Section 23(1): nobody except an authorised official or a person they permit may collect or store personal information. Section 23(2) allows collection with consent for study, research or public-opinion purposes. Section 23(3) requires fully telling the person the purpose.
- Section 23(6) and section 33: for people under 18, a guardian provides information or consents to disclosure.
- Section 26: a company or public body may not use or share personal information without consent, with exceptions.
- Section 29: up to three years in prison, a fine of up to NPR 30,000, or both. Section 31 adds compensation.
- As of 2 November 2026 no new IT bill or separate data protection act was on the House's registered bill list. The 2082 IT bill lapsed in September 2025, and a draft Personal Data Protection Policy is only a proposal. — [Legal 500 Q&A, 18 Nov 2026](https://www.legal500.com/intelligence/nepal/privacy/does-nepal-have-a-data-protection-law-a-q-and-a-for-global-counsel)
- Some Nepali legal blogs wrongly describe a "Digital Privacy and Data Protection Act, 2082" as already law (**snippet only**). — [search result, same Legal 500 article](https://www.legal500.com/intelligence/nepal/privacy/does-nepal-have-a-data-protection-law-a-q-and-a-for-global-counsel)

EU:
- GDPR can cover a non-EU site that offers services, even free ones, to people in the EU. A site merely being reachable from the EU is not enough; signs of targeting include language, currency or mentioning EU users. — [Recital 23](https://gdpr-info.eu/recitals/no-23/)
- If it applies, users must be told who runs the service, purposes, legal basis, recipients, transfers, retention and their rights. — [Article 13](https://gdpr-info.eu/art-13-gdpr/)
- Consent-based online services for children need parental consent under 16; countries may lower this to 13. — [Article 8](https://gdpr-info.eu/art-8-gdpr/)
- A covered non-EU operator may need an EU representative, unless processing is occasional and low risk. — [Article 27](https://gdpr-info.eu/art-27-gdpr/)
- German law requires consent to store data on a user's device, except when strictly necessary for a service the user asked for. — [§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html)

Analytics:
- Cloudflare Web Analytics is free and says it does not collect or use visitors' personal data. — [Cloudflare](https://developers.cloudflare.com/web-analytics/about/)
- Plausible uses no cookies or stored identifiers, keeps data in the EU, and says no banner is needed (its own claim). — [Plausible](https://plausible.io/data-policy)

### Inferences
- Saving progress on the phone for the learner's own use fits the "strictly necessary" exception. Analytics that stores something on the device does not.
- Minimum package at launch: (1) privacy page in simple English and Nepali: who runs it, contact, what stays on the phone, host logs, analytics, how to delete; (2) Cloudflare Web Analytics or none; (3) no ads, trackers or embedded fonts/videos from third parties; (4) an error report form that does not ask for name or email; (5) a "delete my progress" button.
- German as the taught language is not by itself EU targeting, but marketing to learners already in Germany would be. Follow the GDPR basics anyway; the cost is small.
- Adding accounts changes the picture in Nepal: section 23 is narrow about who may collect data and for what. **ASK** a Nepali lawyer before collecting emails, especially from under-18s.

### Gaps
- The Nepal Privacy Regulation 2077 (2020) was not read directly, and the Act's English text is a translation.
- It is unclear how section 23 is applied to ordinary websites; no enforcement examples were found.
- The US children's privacy law (COPPA) and Google Play's families policy were not researched.

## Which host fits a free public app?

### Takeaway
Cloudflare. Static files are free and unlimited, with no commercial-use ban found. Vercel's free plan is for personal or non-commercial use only, and Netlify's free plan takes sites offline when credits run out.

### Cited Findings
| | Free limits | Commercial use | At the limit | Paid |
|---|---|---|---|---|
| Cloudflare | [Static requests free and unlimited](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/); Pages: [500 builds a month, 20,000 files, 25 MiB a file](https://developers.cloudflare.com/pages/platform/limits/) | [No ban found in the CDN terms](https://www.cloudflare.com/service-specific-terms-application-services/) | Only server code is limited (429 errors) | Not checked |
| Vercel Hobby | [100 GB transfer, 1M CDN requests a month](https://vercel.com/docs/plans/hobby) | ["Personal or non-commercial use" only](https://vercel.com/legal/terms) | [Can be paused; does not resume by itself](https://vercel.com/docs/limits/fair-use-guidelines) | [$20 per developer a month](https://vercel.com/docs/plans/hobby) |
| Netlify Free | [300 credits a month: 20 per GB, 15 per production deploy](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/) | Nothing found in its [subscription agreement](https://www.netlify.com/legal/self-serve-subscription-agreement/) by keyword search | All sites show "Site not available" until reset | [$9 or $20 a month](https://www.netlify.com/pricing/) |

- Vercel's terms do not define "commercial", and its current fair use page has no definition covering ads or donations. Vercel may remove a Hobby site at any time. — [Vercel terms](https://vercel.com/legal/terms), [fair use](https://vercel.com/docs/limits/fair-use-guidelines)
- Cloudflare may limit its CDN for sites serving a disproportionate share of audio or large files, unless served through its Developer Platform or similar paid services. — [Cloudflare terms](https://www.cloudflare.com/service-specific-terms-application-services/)
- For Next.js on Cloudflare Workers, Cloudflare recommends vinext (beta), with the OpenNext adapter as alternative and static export for Pages. The page does not name Next.js 16. — [Cloudflare Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)

### Inferences
- Best path: turn off `cacheComponents`, use static export, host on Cloudflare. This avoids beta adapters completely. Audio (about 3,800 files) fits within the file limits.
- If one learner downloads the full 52 MB audio pack, Vercel's 100 GB covers about 1,900 learners a month; Netlify's 15 GB about 290.
- Staying on Vercel Hobby is acceptable for a private beta with no income. Move before ads, donations or paid features.

### Gaps
- Whether Pages/Workers static hosting on the free plan counts as the "paid services" named in the audio clause is not clear. The audio is small, so the risk looks low.

## How should a small team check AI-written vocabulary?

### Takeaway
Use three layers: automatic comparison with open data for every word, teacher review of flagged words plus a random sample, and a report button on every card. A first automatic check on this app's articles was very encouraging, but meanings, plurals and perfect forms are still unchecked.

### Cited Findings
- **Local check of all 1,147 nouns with an article against Wikidata:** 1,142 were found and 1,139 matched a gender listed there. The 3 mismatches (der Erwachsene, der Verwandte, der Deutsche) are correct in the app; Wikidata lists only other genders for these adjective-type nouns. No real article error was found. — data from [Wikidata](https://query.wikidata.org/) (CC0)
- Not found: Unterlagen, einfache Fahrt, Schweiz, Türkei, Antwortbogen (5 entries). 48 nouns have more than one gender in Wikidata, so those need a check that the article fits the meaning shown.
- A user study with 64 participants found that some, but clearly not all, automatically generated German grammar flashcards matched human-made ones (**snippet only**; the system was not a language model). — [Draxler dissertation](https://www.medien.informatik.uni-muenchen.de/pubdb/publications/pub/draxler2023_dis/draxler2023_dis.pdf)

### Inferences
- Automatic checks to add to the build script, which already reports problems:
  1. Article against Wikidata (done once here; repeat on each build).
  2. Plural and perfect form with haben/sein against Wiktionary data; flag differences only.
  3. English meaning against FreeDict or Wiktionary; flag when there is no shared word.
  4. Format rules: noun capitals, missing plurals, duplicates, umlaut or ß typos.
  5. Example sentences: contains the target word, under about 10 words, uses only known A2 words.
- Teacher review: give all flagged entries plus a random sample of about 200. If the sample shows more than about 2% errors, review the full list. Reviewing 1,900 rows at 10-15 seconds each is roughly 5-8 hours of a person's time, so it can be paid work split by topic.
- Store a status on each word (`ai`, `auto-checked`, `teacher-checked`), who checked it and when. Show "checked by a teacher" only where it is true.
- Report button: send word ID, field and app version; no personal data. Fix in the source file and list corrections publicly.
- Nepali meanings need their own reviewer; a German teacher's approval does not cover them.

### Gaps
- No study was found that measures error rates of AI-written German vocabulary lists.
- No documented quality process from a comparable small app was found; the process above is a recommendation, not a cited practice.
- The local check covers article gender only.
