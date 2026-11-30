# Santa’s Naughty List — 25 Days of Festive Filth

Fun_X is a static adults-only entertainment site. Open any December door for the setup, then press its action button to see a second illustration and punchline. Use Back to setup to replay it. The entrance is at the project root, the menu is under `hub/`, the original evasive-button game is under `original/`, and the cabaret calendar is under `advent/`. Add a new experience with a hub card, a dedicated directory, and its path in the admission script’s destination list.

## The 2026 programme

| Day | Activity |
| --- | --- |
| 1 | Kick the Bloody Door In |
| 2 | Santa's HR Violation |
| 3 | Jingle My Bloody Bells |
| 4 | Mrs Claus Says No |
| 5 | Stuff Santa's Sack |
| 6 | Mince Pie Modesty |
| 7 | What's in the Bloody Box? |
| 8 | Mince Pie Drive-By |
| 9 | Mrs Claus Burns the Evidence |
| 10 | Pull My Cracker |
| 11 | The Elf's Wardrobe Malfunction |
| 12 | Last Orders, You Bastards |
| 13 | Polish Santa's Baubles |
| 14 | Flat-Pack Foreplay |
| 15 | Wheel of Bad Decisions |
| 16 | Candy Cane Ambush |
| 17 | Santa Roasts the Room |
| 18 | Office Party Incident Report |
| 19 | Strip Poker: The Receipts |
| 20 | The Golden Arse Awards |
| 21 | Cocktail or Chemical Incident? |
| 22 | Sleigh Handbrake Turn |
| 23 | Santa's Secret Santa |
| 24 | Christmas Eve Catastrophe |
| 25 | The Final Bloody Curtain |

Doors open at midnight Europe/London on December 1–25, 2026. They remain available after the season. Adjust the season in `advent/state.js` when preparing a future edition. The calendar uses the visitor’s device clock.

## Run and test

Serve the repository with a static HTTP server. For a local preview, use `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root. To test the project base path, serve its parent directory and open the folder name in the browser.

Install Python Playwright and Chromium, then run:

```sh
python3 -m pip install playwright
CHROMIUM_PATH=/usr/bin/chromium python3 tests/check.py
```

The suite starts its own loopback server and uses Playwright’s controlled browser clock to visit all 25 days in order. The site uses the scheduled dates. Set `FUN_X_SCREENSHOTS` to an output directory to capture desktop and mobile screenshots.

## Artwork and sound

The cabaret and 50 story panels were generated for this project with OpenAI ImageGen and exported to WebP. The 25 original setup images are retained unchanged. The door pictograms, achievement badges, animated props and animation code are original to this change. The background melody and effects are synthesized in the browser from original note sequences in `advent/audio.js`. No stock media, commercial recordings, external fonts or family-calendar assets are used.

## Privacy and hosting

Admission is a browser-session self-declaration. It is not age verification or authentication. Progress, personal bests, achievements and audio preferences stay in the browser. No accounts, contact details, dates of birth or analytics are collected. The optional share link in the original game opens WhatsApp.

GitHub Pages serves the HTML, artwork, scripts and jokes as publicly accessible files. The age check, date locks, robots rules and page metadata do not make the content private. Use authenticated hosting with access checks on every page and asset if the experience is invitation-only.

When ready to publish publicly, configure GitHub Pages to serve the repository root on the intended publishing branch. The project uses relative paths and requires no build step. Review the 2026 season setting and test the age prompt and direct URLs after publishing.
