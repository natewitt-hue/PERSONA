# Build state: How Crazy Am I? (Form HC-1)

Branch `prototype/form-hc-1`. Nothing committed: the brief said not to touch git.

## Done

- `index.html`: the landing page, with the hook, subtitle, NOT A DIAGNOSIS stamp, the "52 questions, about 6 minutes, nothing leaves your browser" facts, the Take the test button, the example link, a 3-step explainer, the comment dates, a link to science and the disclaimer.
- `test.html` + `js/test.js`: one item per screen in a fixed shuffle (`ORDER`), a fieldset and legend with 5 native radios, Back and Next (Next is disabled until the item is answered; on the last item it reads "See my results"), keys 1-5 select and advance, a click advances after 250ms, arrow keys do not advance, the counter and progressbar with aria values, focus moves to the legend, quips at 14, 27 and 40, sessionStorage resume, a two-tap Start over, and a noscript message. On finish it encodes the hash, wipes storage and navigates.
- `results.html` + `js/results.js`: renders from the hash only, with strict decode. States: empty, damaged, example banner (`?example`), normal and serious (levels 3-4: kind note, and support moves under the dial). Also the dial, radar (role=img) plus the domain list with band words and 5-segment bars, the pattern (single, tie, none), 4 "what this means" paragraphs, the support block (findtreatment.gov, psychiatry.org/patients-families, 988 via tel and sms, findahelpline.com), Copy link (with a selected-input fallback), Save image, Web Share (only when supported) and Retake.
- `js/share.js`: a 1080x1350 canvas card drawn after the fonts load, then toBlob, the download href and a preview img with alt text.
- `science.html`: every section in the brief, with the exact Compulsivity wording, the comment dates 2026-12-01 to 2027-01-15, the citation, "scoring is illustrative, not validated", privacy and font credits.
- `js/items.js`, `js/scoring.js`, `js/charts.js`, `css/site.css`, `assets/favicon.svg`, `tests/` (18 tests), `package.json`, `README.md` (run and privacy sections added).
- `../.claude/launch.json` (workspace root): the "persona" preview on 4173.

## Checks run

- `node --test tests/`: 18 pass, 0 fail. `node --check` passes on all JS.
- Grep: CSP meta on all 4 pages; no inline style, script or `on*=` attributes; no innerHTML; every external link has `rel="noopener noreferrer"`.
- Browser on localhost:4173:
  - Keyboard run through the test (real keys for items 1-13, synthetic keydown for the rest) ends on results, with storage cleared. Quips show at 14, 27 and 40.
  - States checked: example at 375; damaged at 375 and 1280; empty at 375; tie `1004400-af` at 375 and 1280; level 4 `4444444-ac` at 1280 (serious layout, card).
  - Copy link: the clipboard was blocked in the pane, the fallback input appeared and the status message was announced.
  - Save image: the href is a blob, the file is how-crazy-am-i.png and the img is 1080x1350. Not clicked, to avoid a download.
  - Retake goes to a fresh question 1.
  - scrollWidth equals the viewport on all 4 pages at 375. Fixed: the stamp's entry animation widened the phone layout to 401px; `main { overflow-x: clip }` fixed it.
  - Answer rows are 58px on a phone. There is one h1 per page.
  - Network: same-origin files plus blob only. The only console errors come from my own debug fetch (CSP correctly blocked it), none from the site.

## Left / not checked

- A real screen-reader pass (NVDA/VoiceOver) and Firefox/Safari rendering.
- A real phone: the tap-to-advance timing and the iOS share sheet with files.
- The Save image click itself (the download), and a successful clipboard write.
- A reduced-motion visual check (the CSS rule exists).
- The design critic pass required by the global rules.

## Fix round 1 (against docs/CRITIC-1.md)

Bugs, critic number -> change:

1. Jokes step back at Levels 3-4. `isSerious()` in js/scoring.js. Results add `.serious`: no funny label, "Level N of 4" plus the proposal's label in plain type, bands read lower/middle/higher with ink chips (no red), pattern card hidden and replaced by one plain sentence in Field 03 (`.meaning__skip`), support moved directly under the dial (both widths; desktop grid area `support` under `dial`).
2. Card and title at 3-4. `shareLine()` (moved to scoring.js) returns "Level N of 4 on a joke quiz. Not a diagnosis." Used for title, share text and card. No domain names in large type; card never prints pattern names. Pattern letters are dropped from encode/decode/score at 3-4.
3. Stamp overflow. js/share.js `fitSpaced()` measures each stamp line and steps the font down until it fits inside the inner border with 14 units of air.
4. Level 0 real label past margin. Right column is measured and wrapped to 456px (x 560 to 1016); funny label fitted at 66/58/50/44 in at most two lines.
5. Fallback line. "Level N, nothing spicy to report". "mild" only appears as the Level 2 label. Tests added.
6. Radar at 375. Below 600px the radar shows 24-unit domain codes (NA, DET...) instead of names and bands; the domain list gets matching code tags as the legend. Band text is 14 units, caps 14 units. Measured: no visible text under 12px at 375 or 1280 on any page.
7. Privacy copy. Index, results, science and the copy-link status all say "the level, six domain steps and, when shown, the pattern letter(s). Never the answers."
8. Science. (a) "The examples the proposal gives are..." on index and science. (b) "communication and treatment planning" deleted. (c) "a modified version of the Alternative Model". (d) Commissioning fact moved out of the caveats into "Our note, not the paper's:".
9. Header orphan. Wordmark uses `Am&nbsp;I?`, `white-space: nowrap` and a clamp font size.
10. Fact cells. Commas removed.
11. Needle. `needleLength()` = ri - 6 in js/charts.js, used by the page dial and the card dial, so the tip stops short of the digit ring.
12. TOC links min-height 44px.
13. Inline links. `.tap` (12px vertical padding) on the 988 link, findahelpline link, "Read the real science", the three science source links and both example links. Measured: no `a`/`button` under 44px tall on index, science, results at either width.
14. Office notes. #note sits inside a `div aria-live="polite"`; focus behaviour unchanged (focus still goes to the question legend only).

Polish done: hook line ("So we built a joke version you can take in six minutes."); "answer/answers" pluralised; sr text "step N on a 0 to 4 scale"; PROPOSAL section 4 rewritten to match code (cuts, five steps, spicy >= 3.4, formula, full marker table incl. 18 and 25, hash format, serious-mode rule); a pattern now needs one of its own domains spicy; "Many people don't fit them neatly"; save status only after the download link really fired ("Image ready, check your downloads"); key hints hidden under `(hover: none)`; long tab titles cut to "Level N · How Crazy Am I?"; findahelpline.com on index; share card text kept at least 60px from every edge (margin 64, strip text moved to y 86); stamp small lines hidden below 960px (they would render under 12px) and shown on the 290/280px desktop stamps.

Polish not done: the "wiped from this tab" line is still shown on shared links (its wording starts "If you just took the test", so it stays true); the radar SVG keeps its full-label height at 375, which leaves some empty space under the short-label chart.

Rulings made: own-domain eligibility for patterns; letters dropped at 3-4 (a hash like `#r=4334402-af` decodes with no pattern; a letter whose domains are not spicy is rejected as damaged); radar short codes below 600px; stamp small text hidden below 960px; needle length ri - 6.

Checks: `node --test tests/` 22/22 pass (4 new tests: own-domain eligibility, serious drops pattern, share lines incl. fallback and serious, band labels). Browser at 375x812 and 1280x800 via same-origin iframes: index, test, science, results 0000000-x, 1213130-g, 2004400-af, 2334402-af (tie), 2300300-x (no pattern), 3443322-x, 4444444-x, 9999999-zz (damaged), no hash, example: no horizontal scroll, no visible text under 12px, no tap target under 44px tall, no console errors. Share cards rendered for 0000000-x, 4444444-x and 2334402-af and inspected.

Not built / not checked (fix round 1):
- The Save image click itself (not clicked: it downloads a file), so the "Image ready" timing is checked by code reading only.
- Screen-reader announcement of the office notes (aria-live present; not heard with NVDA/VoiceOver).
- Test answer tick inputs are 30px (375) and 40px (1280) boxes; the whole answer row is the label and is the real target, not re-measured.
- Card text-to-edge distances are from the layout math plus a visual check, not a pixel scan.
- Levels 1 and 3 cards, the example card, Firefox/Safari, a real phone, reduced motion.
- The critic re-pass.
