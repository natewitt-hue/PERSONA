# PERSONA

"How Crazy Am I?" is a tongue-in-cheek, fact-based personality quiz built on the APA's
proposed dimensional model for personality disorders (public comment 2026-12-01 to 2027-01-15).

It is not a diagnosis and not a clinical instrument. Everything runs in the browser.

This repository is public. Never commit participant data.

## Run locally

Plain HTML, CSS and ES modules: no build step and no dependencies. ES modules need a real
server (opening the files with `file://` will not work).

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Then open <http://127.0.0.1:4173/>. All URLs are relative, so the site also works when served
from a subfolder such as `/persona/`.

Scoring tests (Node 20 or newer, no install needed):

```sh
node --test tests/
```

Pages: `index.html` (landing), `test.html` (the 52 questions), `results.html` (renders only
from the `#r=` hash), `science.html` (sources, methods, privacy, credits).
Code: `js/items.js` (item bank and labels), `js/scoring.js` (pure scoring and the hash format),
`js/charts.js` (SVG dial and radar), `js/test.js`, `js/results.js`, `js/share.js` (canvas share card).

## Privacy

- No cookies, no analytics, no third-party scripts or fonts, no CDN, and no network calls after
  the page loads. Every page sets a Content-Security-Policy with `connect-src 'none'`.
- While someone takes the test, their answers live only in that tab's `sessionStorage`, so a
  reload keeps their place. The answers are wiped when they finish, and the browser drops them
  when the tab closes.
- The results link carries only the level, six domain steps and an optional pattern letter, after
  `#r=`. The fragment is never sent to the server, and the individual answers are not in it.
- The share image is drawn on a canvas in the browser and saved straight to the user's device.
