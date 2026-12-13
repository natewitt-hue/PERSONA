# CRITIC-2: round 2, one pass

Bar: the written bar in the round-2 critic dispatch (harm > accuracy > privacy > REVIEW-2 > craft), judged against the owner decisions in that dispatch. Real target: http://localhost:4173/, at 375x812 and 1280x800.
Evidence: `<local>/critic2\` (shots/, cards/, metrics.json).

## BUGS

1. **B1 yea-saying is still unfixed (accuracy, REVIEW-2 B1).** Every page. A node run of 2000 random 4-or-5 mashers gave 2000/2000 forms with six spicy domains, 0 handed back, and levels 1 to 2. The straight-line rule needs 46 identical boxes, so mixed 4/5 never trips it. Only the MULTI-6 copy ("or you agreed with nearly everything") softens it. Fix: add an acquiescence check. For example, return the form (or swap the headline) when the reverse-keyed items average 4 or more alongside 5+ spicy domains, or when 46+ answers are in {4,5}. Evidence: `critic2/score-check.mjs`.
2. **science.html makes two promises the build breaks (accuracy, "copy promises are true").**
   - Line 92 says that at Levels 3 and 4 "the funny label is dropped and only the real one is shown". Results shows "Running Very Hot" / "A Lot, Actually" at L3-4, as the owner ruled.
   - Methods item 4 (line 169) says that at L3-4 the band words read "lower / middle / higher". At L4 the chips read SPICY, and the domains intro still says "Steps 3 and 4 are spicy".
   - Evidence: `zoom/d_4444334-ac_domains.png`, `zoom/m_4444334-ac_hero.png`.
   - Fix: rewrite both science lines to match the owner decision (same labels at every level, pattern section hidden at 3-4).
3. **Harm: PAIRS '2-5' (Antagonism + Psychoticism).** The line "Being the chosen one, according to the signs" and the note "If anyone was going to get a message from the universe, it was going to be you" (js/flags.js). Together they describe grandiose and referential delusion, a core psychotic symptom. This is the one flag line that fails "would not want it screenshotted next to a real person's name". Fix: swap it for a trait joke with no delusion content (for example confidence plus an odd hobby).
4. **index.html at 375: "Where your answers go" butts against the fine-print box.** The h2 sits about 10px under the box's bottom border, with no section gap, because the `.split` grid has no row gap once it stacks. Evidence: `zoom/m_index_fine_gap2.png`. Fix: add a row gap to `.split` (for example `gap: var(--s6)`) under the stacking breakpoint.
5. **Footer line-height jump at 375 (results.html every state, science.html).** In the first footer paragraph, the inline `.tap` link ("How this quiz works") makes its line box taller than the rest, leaving a visibly larger gap between lines 1 and 2. The same thing happens on index fine print around "988" (an inline tap measured 32x47). Evidence: `zoom/m_returned_foot.png`. Fix: keep the 44px hit area with padding plus a negative margin, or put the footer link on its own line. Do not inflate the inline line box.
6. **A ghost answer after Back from results (test.html, 375, after finishing).** Finish the form, then press browser Back. Q1 shows "Strongly agree" ticked and highlighted, while the progress bar reads 0 of 52 and `hc1-progress` is gone. Chrome's form-state restore re-checks the radio left over from Q52. `render()` has already run, and CSS `.answer:has(input:checked)` paints it. This breaks the "answers are wiped" decision visibly, and shows an answer that isn't recorded. Evidence: `shots/kb_back_after_results.png`. Fix: add `autocomplete="off"` to the answer radios or their form, or re-run `render()` on `load`.
7. **The B1 masher result in the browser, at 375.** The keyboard 4/5 mash ends at "Garden-Variety Human" with the flag "Six spicy domains out of six". It also gets a confident "Closest classic pattern: a tie... antisocial and obsessive-compulsive" with two paragraphs of pattern copy. A random masher is told two named personality-disorder patterns. This is the same root as bug 1, listed so the fix also covers the pattern section: suppress the pattern when an acquiescence check trips. Evidence: `shots/kb_mash45_result.jpg`.
8. **A 16-letter name clips the page title at 375 (results.html: shared single, own compare, third-party compare).** `#rtitle` renders "Bartholomewjames's form" or "Your form and Bartholomewjames's" at 41px. The h1 scrollWidth is 443 against a 335px column, and the right edge sits at 463px. `main { overflow-x: clip }` hides it, so the name is cut mid-word ("Bartholomewjam"). The h1's min-content width also stretches the masthead, so the "Not a diagnosis..." strip and its rule are clipped too ("real sou"). The overflow checker missed it because the page scrollWidth stays 375. NAME_RE allows 16 letters, so this is reachable by design. Evidence: `shots/r3_single_shared_375.png`, `shots/friend_cmp_top.png`, `flows3.json`. Fix: add `overflow-wrap: anywhere` (or a fitted clamp) to `#rtitle`, plus `min-width: 0` on its grid or flex parent.
9. **Compare story card: the columns are misaligned (cards, story 1080x1920).** With a 16-letter name, the right column's name is shrunk by fitLine, so its dial and "LEVEL 2 OF 4" row sit 6px higher than the left column's. Measured ink tops: dial 615 vs 609, level 760 vs 754. The post card is aligned. Evidence: `cards/friend_compare_story.png`, `px.mjs`. Fix: give both name lines the same fixed line box, or lay out from a shared baseline, rather than one that depends on the fitted size.

## POLISH

- Returned page (results.html `#r=returned`, both fresh and shared): an all-3 (Neutral) form is told it answered "opposite things" and was "fine ... and furious". That is false for all-Neutral, so give it its own line.
- Level 3-4 low-domain codes (3101010-x, 4000000-x): the flag reads "Abnormal levels of calm in several departments" under "Running Very Hot". The pairing reads like a scoring error.
- "Dishwasher" appears in 5 of 48 flag lines, and again in compare lines and part D's name. Thin it out.
- Borderline PSY lines: "Reading omens into an unanswered text" (PAIRS 0-5) and "Seeing patterns... possibly a few that aren't there". Neither is a hard fail; they sit close to bug 3's line.
- `flagFor` with two or fewer seasoned domains always takes `mids[0]`, so Negative Affectivity is favoured, and the code comment says otherwise (js/flags.js).
- A lowercase name is accepted and shown as-is ("bob's form"). Capitalise the first letter on render.
- A link with an invalid name (Zoe with diaeresis, a 17-letter name) marks the whole result damaged. Drop the name and show the result instead.
- `hc1.own` is tab-scoped. Your own link opened in a new tab is treated as a received link ("Sam filled this in"), and it is stored as `hc1.vs`, so your next test compares you with yourself (`flows3.json` ownInNewTab).
- Desktop 1280, own view: "Challenge a friend" wraps alone onto a second row of the actions block (`zoom/d_actions*.png`).
- Results L0-1 at 375: the share actions start at about 1400px (2 screens down). L2+ is fine. G6 is only partly met for the most common levels.
- PATTERN_COPY 'a' ("nerve-racking flatmate") is the weakest of the ten paragraphs.
- test.html og tags have no `og:image:width/height`, and index has none either. Some unfurlers wait or skip.
- docs/BUILD-STATE.md is stale: it says "test.js does not set hc1.fresh" and "index og:image not wired", and both are done.
- Overflow checker false positive on every result page: a `<p>` inside the closed `details.disclaimer__more`. No action needed. Noted so the next pass doesn't re-flag it.

## OWNER QUESTIONS

1. Pattern letters still travel in Level 3-4 links (for example `4444334-ac`). Anyone can decode them as antisocial plus borderline from the public js/items.js, while the page says the pattern is switched off at 3-4. Should the letters be stripped from the hash at L3-4, or is that accepted?
2. Item 50 (a derealization-style item) sits close to the landing promise of "no questions about ... low mood". Keep it, or swap it?
3. A friend-of-a-friend who opens a compare link gets no "compare with me" path: sessionStorage stays empty, and their own test produces a single result. Is that intended?
4. Guess mode (G2.4) and the group leaderboard (G2.5) are not built. Are they confirmed as out of scope for this round?

## REVIEW-2 status

| Item | Status | Evidence |
|---|---|---|
| B1 yea-saying | OPEN. Exact straight-lines are returned, but 4/5 mashing gives six spicy, plus a named pattern | bugs 1 and 7, score-check.mjs, kb_mash45_result.jpg |
| B2 3+-way ties | Tie rule present, and a two-way tie shows both. A 3-way tie was not exercised in the browser | kb_mash45_result.jpg |
| B3 paranoid/dependent swallow others | Key markers implemented (KEY_MIN 4, 0.35/0.65 blend). Not re-simmed by me | js/scoring.js |
| B4 schizoid for introverts | Same as B3. Not re-simmed | - |
| B5 item 25 low mood | Fixed in the item swap. See owner question 2 on item 50 | js/items.js |
| B6 friend told results are theirs | FIXED: banner, "X's form", "This form was flagged for" | flows3.json single_shared, hashchange |
| B7 circled "crazy" on serious card | Resolved per the owner decision (same card at all levels, no circle). "Not a diagnosis" is on every card | cards/4444334-ac_post.png |
| B8 item 51 / spiritual items | Handled by item swaps plus a science note | science.html |
| B9 domain placement | Accepted per items.js mapping. Not independently re-derived | - |
| G1 same page for everyone | FIXED: 349 distinct flag results across 4096 step combos, about 22 distinct headlines across 20+ codes. One harm line remains (bug 3) | lines.mjs, metrics.json |
| G2 challenge/compare | Compare, first name, dare share line and challenge are done at both widths. Guess mode and leaderboard are not built | zoom/m_cmp.png, zoom/d_cmp.png, friend_* |
| G3 card about the person | FIXED: post and story, flag headline, bars, "Your turn". Story compare is misaligned (bug 9) | cards/ |
| G4 flat items | Replaced as a batch, and the samples read well | kb_*_q*.png |
| G5 form parody in test | FIXED: named parts, gags, office notes, filing stamp | kb_mash45_q14.png, kb_mash45_filing.png |
| G6 share buttons at bottom | Partly fixed. L2+ actions are about 1 screen down. L0-1 are about 2 screens down on a phone (polish) | metrics.json |
| G7 link preview | FIXED: og tags and og-card.png on index and test | index.html |
| G8 pattern section depth | FIXED: per-letter paragraphs, tie copy, and hidden at 3-4 per the owner | kb_mash45_result.jpg |

## Not checked

- Contrast ratios: not measured, only eyeballed (red SPICY on paper, grey "Real label").
- Screen-reader announcements: legend text read from the DOM only, with no NVDA or VoiceOver run. The filing stamp `aria-live` was not checked.
- Real-device Web Share sheet, iOS Safari, and the Android share target. Only download was exercised.
- Widths 768, 1024x600 and 1920. Only 375x812 and 1280x800 were checked, as the dispatch asked.
- Production host and the real og unfurl in a chat app. The card URL shows `localhost:4173` locally.
- A 3-way pattern tie in the browser. The landing and science pages at 1280 were zoomed only at the fine print.
- Reduced-motion behaviour of the stamp and dial.
- The B3/B4 population re-sim against REVIEW-2 targets.
- Zoomed controls: hero (L2, L4, both widths), actions block (both widths), Post/Story toggle, support block and the 988 buttons, domains card, copy and challenge buttons, compare card (both widths), index fine print, returned footer, test answer rows and part header (shots), all 8 downloaded cards.
