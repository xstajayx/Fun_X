# Santa’s Naughty List — 25 Days of Festive Filth

Fun_X is a static adults-only entertainment site. The entrance is at the project root, the menu is under `hub/`, the original evasive-button game is under `original/`, and the cabaret calendar is under `advent/`. Add a new experience with a hub card, a dedicated directory, and its path in the admission script’s destination list.

## The 2026 programme

| Day | Activity |
| --- | --- |
| 1 | Welcome to the Naughty List |
| 2 | Santa’s Filthy Joke Collection |
| 3 | Jingle My Bells rhythm game |
| 4 | Naughty or Nice personality quiz |
| 5 | Stuff Santa’s Sack arcade game |
| 6 | Cheeky Christmas Pin-up |
| 7 | Dirty-Minded Festive Riddles |
| 8 | Catch the Flying Mince Pies |
| 9 | Mrs Claus’s Outrageous Confessions |
| 10 | Christmas Double-Entendre Challenge |
| 11 | The Naughty Elf animation |
| 12 | Festive Pub Quiz |
| 13 | Polish Santa’s Baubles |
| 14 | Christmas Relationship Banter |
| 15 | Naughty Christmas Wheel of Fortune |
| 16 | Candy Cane Chaos |
| 17 | Festive Insult Generator |
| 18 | Santa’s Disastrous Christmas Party |
| 19 | Naughty Christmas Memory Game |
| 20 | Adult Christmas Comedy Awards |
| 21 | Christmas Cocktail Puzzle |
| 22 | The North Pole Challenge |
| 23 | Santa’s Secret Joke Collection |
| 24 | Christmas Eve Comedy Special |
| 25 | The Grand Naughty Christmas Finale |

Doors open at midnight Europe/London on December 1–25, 2026. They remain available after the season. Adjust the season in `advent/state.js` when preparing a future edition. The calendar uses the visitor’s device clock.

## Run and test

Serve the repository with a static HTTP server. For a local preview, use `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root. To test the project base path, serve its parent directory and open the folder name in the browser.

Install Python Playwright and Chromium, then run:

```sh
python3 -m pip install playwright
CHROMIUM_PATH=/usr/bin/chromium python3 tests/check.py
```

The suite starts its own loopback server and uses Playwright’s controlled browser clock to visit all 25 days in order. For manual testing on the feature branch, admit yourself, open the calendar, and select **Test all 25 doors**. Test progress is temporary. Select **Return to the countdown** to restore the scheduled view immediately. Revert the temporary test-mode commit once manual testing is complete. Set `FUN_X_SCREENSHOTS` to an output directory to capture desktop and mobile screenshots.

## Artwork and sound

The cabaret, pin-up and elf illustrations were generated for this project with OpenAI ImageGen and exported to WebP. The door pictograms, achievement badges, arcade visuals and animation code are original to this change. The background melody and effects are synthesized in the browser from original note sequences in `advent/audio.js`. No stock media, commercial recordings, external fonts or family-calendar assets are used.

## Privacy and hosting

Admission is a browser-session self-declaration. It is not age verification or authentication. Progress, personal bests, achievements and audio preferences stay in the browser. No accounts, contact details, dates of birth or analytics are collected. The optional share link in the original game opens WhatsApp.

GitHub Pages serves the HTML, artwork, scripts and jokes as publicly accessible files. The age check, date locks, robots rules and page metadata do not make the content private. Use authenticated hosting with access checks on every page and asset if the experience is invitation-only.

When ready to publish publicly, configure GitHub Pages to serve the repository root on the intended publishing branch. The project uses relative paths and requires no build step. Review the 2026 season setting and test the age prompt and direct URLs after publishing.
