# CRITIC-1: How Crazy Am I? (Form HC-1 prototype)

Bar: the dispatch's written bar (1 science accuracy, 2 harm/tone, 3 privacy, 4 WCAG 2.2 AA, 5 design craft), PROPOSAL.md sections 1, 3, 5. Target: live server http://localhost:4173/ at 375x812 and 1280x800, reduced motion on. Shot with one Playwright run covering 12 states x 2 widths: index, science, test-q1, results example / 0000000-x / 1222222-x / 2300300-a / 3330000-bi / 4444444-ac / 4430000-x / damaged 9999999-zz / no hash. Share-card PNGs were exported for all 7 result states.

Baseline (no findings): `node --test tests/` 0 fail. No external requests and no console errors in any state. No cookies. Storage is empty on the results page. The overflow checker found 0 hits at both widths in every state, and scrollWidth equals the viewport everywhere. The CSP meta is on all 4 pages. results.js writes only through textContent. The hash regex rejects damaged, unsorted and duplicate input. All 52 items match PROPOSAL section 5 verbatim, the 14 reverse keys match, the domain map matches, and scoring.js matches the science.html methods.

## BUGS

1. **Results, level 3-4, both widths: the jokes do not step back.** 4444444-ac shows the funny label "Running Very Hot", the share line "Level 4 with spicy Negative Affectivity, Detachment, Antagonism, ...", and a named "antisocial and borderline" tie in Field 03, all next to the support block. The only CSS change for serious mode is `.serious .level__funny` (italic off). Fix: in serious mode, (a) demote the funny label below the real label, or replace it with the real label; (b) replace the share line with a neutral one, e.g. "Level 4 of 4 on a joke quiz"; (c) collapse Field 03 behind a "show anyway" disclosure, or hide the pattern name. js/results.js serious branch, css/site.css `.serious`.
2. **Share card and title at level 3-4 read like a diagnosis.** card-res-l4-allspicy and card-res-l3-tie print "Level 4 with spicy [six domain names]" in 40px type, and `document.title` carries the same line. The "NOT A DIAGNOSIS" stamp is the only counterweight, and it is clipped (bug 3). Fix: use the neutral serious share line on the card and in the title. Never print pattern names on the card.
3. **Share card, every state: the "NOT A DIAGNOSIS" stamp text overflows its stamp border.** The leading "N" is cut at the left border, and the trailing "S" runs over the right border and toward the canvas edge (see card-res-*.png, bottom right). This is the disclaimer itself. Fix: in js/share.js stamp drawing, measure the text and scale it to fit the box minus the padding, or widen the box.
4. **Share card, level 0: "Real label: Little or no impairment" runs past the right margin.** It ends at about x=1064 on the 1080 canvas, past the 1024 content rule (card-res-l0.png). Fix: in js/share.js, wrap or measure the real-label line into max width 1024-560, or drop the font to 20px.
5. **Share line fallback is wrong at level 0 and level 1.** 0000000-x prints "Level 0, mildly seasoned all round" on the page and the card, but every band is "a pinch", not "seasoned". "Mildly" also collides with the Level 2 label "Mild". Fix: in js/results.js shareLine, base the fallback on the actual top band ("a pinch of everything", "seasoned in places"), and avoid "mild".
6. **Results, 375: the radar is illegible.** Domain labels render at 9.6px and the band words at 7.8px (SVG viewBox 500 scaled to about 300px). The dial caps are 10.8px and the results stamp small text 7.4px. See z_l0_375_radar2.png. Fix: at <600px, use a tighter viewBox or bump `.radar__label` and `.radar__band` (css/site.css) so the rendered sizes are at least 12px. Or hide the radar labels on mobile, since the domain list repeats them.
7. **Privacy copy omits the pattern letters in 3 places.** index.html:136 says "The results link holds only a level and six bands". results.html:163 says "The link holds only your level and six bands". The js/results.js copy status says "It holds your level and bands, nothing else". The hash also carries 1-2 pattern letters (science.html:174 says so correctly). A false privacy statement. Fix: add "and, if there is one, a pattern letter" in all three.
8. **Science overstatements (bar 1).**
   - (a) index.html:106 and the step-1 card present "sense of who you are, steering your own life, understanding other people, being close to them" as the definition of functioning. The contract names these only as examples. Fix: "for example, ...".
   - (b) science.html:63 claims the labels help "communication and treatment planning". That is not in the section-1 contract. Fix: cut it, or attribute it as the proposal's stated rationale with a citation.
   - (c) science.html:115-116 "move a simplified version of that Alternative Model into Section II". "Simplified" is unsupported, since the proposal adds Compulsivity and keeps 10 labels. Fix: "a revised version".
   - (d) science.html:127 lists APA steering-committee commissioning under "The paper's own caveats", with the editorial "so it is not an outside audit". That is our gloss, not the authors' caveat. Fix: move it out of the caveats list into a neutral "Who wrote it" line.
9. **Header, 375, every page: the site title wraps and orphans "I?".** "How Crazy Am" / "I?" appears on index, test and results (z_index@375_0.png, z_test_375.png, z_l4_375_top.png). Fix: `white-space: nowrap` on the brand plus a smaller clamp size at <400px, or shorten to "How Crazy?" on mobile.
10. **Landing, both widths: stray trailing commas in the fact cells.** "52 questions," and "about 6 minutes," (index.html:40). Fix: remove the commas.
11. **Dial, both widths and on the share card: the needle tip covers the active digit.** At level 4 the needle crosses the "4", and on the card at level 0 the "0" is half hidden (card-res-l0.png, res-l4-allspicy@1280). Fix: in js/charts.js, end the needle short of the digit radius, or move the digits outward.
12. **Science, both widths: TOC links are 40px tall, under the 44px bar** (css/site.css:328 `.toc a { min-height: 40px }`). Fix: 44px.
13. **Landing, 375: the inline "988" link is a 32x23 target** (index.html:131), and the results no-hash state "Or see an example result" is 196x23. The 988 link is the safety link on the landing page, and the bar asks for 44px. Fix: padding to make a 44px hit area, or a button-style tel: link like the one on results.
14. **Test: the office notes at questions 14, 27 and 40 are not announced.** #live is only used for "still needs an answer" and restart (js/test.js). Since focus moves to the legend, screen-reader users never hear the interstitial copy. Fix: write the note text into #live, or into the legend's aria-describedby.

## POLISH

- The landing hook line "So we built a joke dial, and you can sit on it." (index.html:37) reads as crude and off-tone next to a serious subject. Suggest "...and you can see where you'd land."
- js/test.js resume copy: "Your 1 answers" needs pluralization.
- science.html:162 says steps 0-4, but the results sr-only text says "step N+1 of 5". Pick one scale.
- js/items.js PATTERNS adds marker items 18 (avoidant, dependent) and 25 (avoidant, schizoid) that PROPOSAL section 5 does not list. Align the proposal or the code, and update science.html if needed.
- "Spicy" cut: the code uses mean >= 3.4 (step 3), but PROPOSAL section 4 says 3.5. Document which one is intended.
- A pattern can be named when its own domain is not spicy (any spicy domain unlocks all 10). Consider requiring the pattern's own domain to be spicy.
- js/results.js "Image saved" status appears on click whatever the browser does. Say "Downloading image" instead.
- "Your answers were wiped from this tab" shows on example and shared links, where nothing was answered. Hide it unless arriving from test.html.
- results l0: "Most people don't fit them anyway" in Field 03 is an unsourced claim. Soften it to "Many people".
- Test, 375: the 1-5 keyboard hint boxes show on touch devices. Hide them under `(hover: none)`.
- Level 3-4 at 1280: support sits beside the dial, not under it. It is above the fold, so acceptable, but the bar says "directly under". The serious note copy says "right below", which is false at desktop. Change it to "right here" or "alongside".
- Page titles at level 4 are about 130 characters long (the full share line). Truncate to "Level 4 · How Crazy Am I?".
- The landing has no non-US helpline; results does. Add findahelpline.com next to the 988 line on index.

## OWNER QUESTIONS

- Should level 2 (the proposal's own clinical threshold) also get the serious treatment, or at least the support block under the dial?
- At levels 3-4, should Field 03 (classic pattern) show at all? Showing "borderline" next to "Severe" is the closest this site gets to a diagnosis.
- Is "crazy" in the product name acceptable to the owner, given the stigma? This is a branding call, not a design finding.
- Confirm the citation identifiers in science.html (PMC12434376) and the comment-window dates (1 Dec 2026 to 15 Jan 2027) against the source.

## Zoomed / inspected controls

Landing hero, facts cells, primary/secondary buttons, nav (375 and 1280), sample-field tick rows, office table. Test answer rows with tick boxes and key hints, Back/Next, part checklist, progress segments (375). Results dial and caps, level labels, share-line highlighter, support block and CALL/TEXT 988 buttons (375 and 1280), domain rows with band chips and segment bars, radar (375 and 1280), the Field 03 tag, the share-card preview. Share-card PNGs for l0 and l4-allspicy at full size.

## Not checked

- Real screen reader (NVDA/VoiceOver) pass. Announcements were judged from code only.
- Safari and Firefox. Only Chromium 1248 was used.
- Save image: the actual download and the file name. Web Share on mobile.
- Full keyboard run through all 52 questions, with focus-ring visibility on every control, and the bfcache back-button path.
- Motion at the default setting. Only reduced-motion was shot.
- Widths 768, 1024x600 and 1920. Only 375 and 1280 were requested and shot.
- Color contrast was not measured with a tool: red #B8322A on paper and card, paper on the red SPICY chip, small mono ink-soft on paper-deep, blue links. These need a numeric check.
- Science page body copy beyond the flagged lines, checked against the source paper itself (only checked against the PROPOSAL section 1 contract).
- res-l1, l2, l3-tie, l4-none, damaged and empty states at full size. They were covered by the overflow and target checks, but not reviewed visually by zoom.
