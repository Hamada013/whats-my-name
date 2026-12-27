# ما اسمي؟ · What's My Name?

A naming app for children: the child finds the name of a picture through its clues (semantic feature analysis, made easy). Arabic
(spoken Syrian voice) and English. 119 words in 10 groups; every word shows only the clues that suit it (4 to 6).

- **Data**: `assets/data.js` holds words, clues, answers and spoken lines. Each word lists `[clue, right answer, other answers…]`; the
  app adds «أول صوت» and «المقاطع» by itself. Pictures: `assets/img/<id>.webp`. Voices: `assets/snd/ar|en/`.
- **Child, level, sessions**: `assets/store.js` (`naming-children-v1`). The level sets words a day, pictures to choose from and clues
  (easy 4/2/4, moderate 6/3/5, advanced 8/3/6). Age is never used.
- **A session's record**: `needed` = clues used before the name; `clues` = `[clue, misses, pictures to choose from]`, first try only;
  `how` = the therapist's mark (alone, hint, together); `result` in a test = 1 names it, 2 knows it without the name, 3 not yet.
- **Goals**: `assets/intervention-goals.js` (bank, ready plans, sources, automatic percentages). `assets/road.js` turns the plan into
  stations; a star at 80%.
- **Report**: `assets/report.js` and `assets/charts.js` draw the same graphs on the screen and in the PDF.
- **Own words** (photo, recorded name) stay on the device in IndexedDB; they are never sent to the clinic.
- **At home** (private link): no lock, test, report, plan, accounts or percentages. `tests/browser.cjs` checks it.
- **Clinic**: app id `naming` in `assets/speech-sync.js`, the clinic board, the parents' board and the apps launcher.
- After any change: `npm run build` (offline list), then `npm test` (words and rules, Chromium and WebKit, clinic with a stand-in
  database, offline copy).
