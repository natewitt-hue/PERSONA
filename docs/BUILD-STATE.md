# Build state: How Crazy Am I? (Form HC-1)

Current as of fix round 3 (against docs/CRITIC-2.md). Nothing committed: the brief said not to touch git.
Earlier rounds (prototype, CRITIC-1 fixes, round 2 parts A and B) are all in the code; their notes are superseded by this file.

## What ships

- `index.html`: landing, facts, challenge line, privacy, fine print, og tags with image size.
- `test.html` + `js/test.js`: 52 items, one per screen, keyboard 1-5, Back/Next, part headers, office notes, filing beat, sessionStorage resume. On finish: wipes progress, sets `hc1.fresh`, goes to `results.html#r=<code>` or `#r=returned`.
- `results.html` + `js/results.js` + `js/flags.js`: renders only from the hash. States: empty, damaged, example, own, shared, returned (fresh and shared), compare (own and third-party), L3-4 serious (support under the dial, no pattern section).
- `js/share.js`: post 1080x1350, story 1080x1920, compare cards in both sizes.
- `js/scoring.js`: scoring, the returned rule, hash build and parse, names.
- `science.html`, `docs/PROPOSAL.md`, `docs/SIM-RESULTS.md`: match the code.

## Fix round 3: CRITIC-2 bug -> change

1. Yea-saying. `isReturned()` in js/scoring.js: a form is returned on 46+ of one raw value, OR when the raw means of the reverse-keyed and forward-keyed items are both >= 4.0, or both <= 2.0. No score, pattern or card. Returned copy rewritten so it is true for every route, all-Neutral included.
2. science.html: L3-4 keep the same label, flag and card; support sits under the dial at L2-4; no pattern section at L3-4; bands are the same at every level; returned rule and sim line added. PROPOSAL.md matches.
3. PAIRS 2-5 rewritten with no delusion content; PAIRS 0-5 and the PSY lines softened too.
4. `.split` gets a 40px stack gap below 960px (measured 40 at 375).
5. Footer: `.site-foot a` uses 15px vertical padding with no inline-flex or min-height. Line boxes are even (48px for 2 lines), hit heights 47-49px. `.tap` is 13px.
6. Ghost tick: answer radios have `autocomplete="off"`, and `pageshow` always reloads state and re-renders. Back from results shows 0 ticked.
7. The masher result is returned (no pattern), so this is covered by 1.
8. Long names: `.rhead > * { min-width: 0 }`, `overflow-wrap: anywhere`, and on phones `.rhead--long` (a word over 10 letters) gives a full-width smaller title and hides the stamp. "Bartholomewjames's form" fits at 375 with no clipping.
9. Compare card: both name lines use a fixed name box (52 story, 42 post) for size, height and baseline, so the columns align.

Polish done: L3-4 multi-low flag is "Calm traits on a busy dial"; dishwasher in 2 of 49 flag lines; flagFor picks `(level + sum(steps)) % mids.length`; names capitalised; an invalid or over-long name is dropped and the result still renders; self-compare blocked (`mine === code`); "Challenge a friend" on one row at 1280 (flex row); L0-1 phone layout tightened; pattern paragraph 'a' rewritten; og:image width/height on index, test and science; pattern letters stripped at L3-4 in the link and ignored by the parser; privacy copy says what the link carries for that level.

Not done (out of scope by ruling): guess mode, group leaderboard, the third-person compare path. Item 50 stays.

## Checks run (fix round 3)

- `node --test tests/`: 36 pass, 0 fail.
- `node tests/sim.mjs 5000`: random 4-or-5 and 1-or-2 mashers 100% returned; every honest model, archetype and look-alike 0.0% returned. Numbers are in docs/SIM-RESULTS.md, including the B3/B4 re-check.
- Browser (localhost:4173), 375x812:
  - the keyboard run ends on "Your form" (28 real key presses, the rest synthetic keydown);
  - the 4/5 run ends on "Form returned";
  - Back from results shows no tick;
  - 16-letter name shared, own compare and third-party compare: no clipping, doc scrollWidth 375;
  - index split gap 40px;
  - footer line boxes even.
- Browser at 1280x800: the own L4 actions sit on one row; the returned page was viewed.
- Cards viewed at L4 with a 16-letter name: post, story and compare story.
- No console errors.

## Not built / not checked

- L0-1 on a phone: actions start at about 1050-1150px, about 1.3-1.4 screens. That is better than 1400, but the "within about one screen" ruling is only partly met.
- `hc1.own` is tab-scoped, so your own link opened in a new tab is still treated as a received link. Self-compare is blocked only within the tab that took the test.
- An honest acquiescer (someone who really agrees with both sides) could be returned. The sim models never produced one.
- Compare post card with a long name not viewed; column alignment checked by eye, not pixel-measured.
- Widths other than 375 and 1280; Firefox/Safari; a real phone; screen reader; reduced motion; the Save image download click.
- The keyboard run was partly synthetic keydown.
- The critic re-pass.
