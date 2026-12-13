# REVIEW-2: How Crazy Am I? Is it fun, is it deep, is it accurate, will people share it?

Reviewer: one adversarial pass, Opus 5.5, done in the main session (no subagent). Date 2026-12-12. Branch `prototype/form-hc-1` at `1f323d6` plus the uncommitted fix-round-1 tree. No site code was edited.

Bar (from the owner): "adversarial review this for depth, fun accuracy, it should be something that points out craziness in a way people can share and challenge others to do." The yardstick is 16Personalities, IDRlabs, BuzzFeed and "which character are you" quizzes, and Spotify Wrapped-style cards.

How it was looked at:
- Read PROPOSAL, CRITIC-1, BUILD-STATE, all four pages and every JS file.
- Took the test three times through the real `test.html` keyboard handler on `127.0.0.1:4173` at 375x812, using answer sheets built for three people:
  - mostly fine: landed `#r=0221221-x`;
  - high Compulsivity and Antagonism: `#r=1123141-g`;
  - a Level-3 person: `#r=3331322-x`.
  The browser run was done for the first person; the other two answer sheets were scored by the same `score()` and opened by hash.
- Rendered 8 result pages and their share cards at 375 (full page) and 2 at 1280x800, with headless Chromium plus the in-app browser.
- Simulated 20,000 respondents per model, across 12 response models, against `js/scoring.js`. The scripts are throwaway and live outside the repo.

## Verdict

It is a well-made disclaimer with a quiz attached, and it is not yet something people will share. The craft, the privacy and the safety work are real. But the product has three problems. It almost never points out anything. It says the same thing to most people. And it gives a sharer nothing to brag about or dare anyone with.

**It almost never points out anything.** Under two plausible response models, 35% to 79% of people get the identical page: "Level 0/1, nothing spicy to report", "pleasantly unclassifiable".

**It says the same thing to most people.** The only personal words on the whole page are the 2-3-word funny label and, sometimes, a pattern name. Everything else is fixed boilerplate. That boilerplate includes the domain blurbs, which do not change with the score.

**The sharer gets nothing to brag about or dare anyone with.**
- The share line is a spreadsheet cell ("Level 1 with spicy Antagonism and Compulsivity").
- The card's biggest words are the quiz title, not the person.
- There is no challenge or compare mechanic.
- A friend who opens your link is told these are "Your results".

**Only 10 of the 52 items have a joke.** The other 42 read like a screener with nicer grammar. There are only three jokes in the whole run of the test (the office notes at 14, 27 and 40).

**Accuracy is mostly defensible for a joke quiz, with four real bugs:**
- Answering "Strongly agree" to everything yields six spicy domains under a "Garden-Variety Human" label, and an alphabetical "antisocial and avoidant".
- The tie rule silently truncates 7-way ties.
- Paranoid and dependent swallow borderline and histrionic.
- The landing page promises no low-mood items, but item 25 is anhedonia.

Everything the owner wants can be added without breaking a single hard rule. All of it can live at Levels 0-2, in the share mechanics, and in per-domain copy. The one hard collision is the word "crazy" on a Level 3-4 card, and that is an owner question.

---

## BUGS (wrong, broken, inaccurate)

### B1. Straight-lining "Strongly agree" produces the spiciest possible result under a "fine" label
- **Evidence.** In the sim, all 52 answers at 5 give `#r=1444444-ab`, for 100% of runs.
  - The functioning keys are balanced (8 forward, 8 reversed), so the mean is 3.0 and the result is Level 1, "Garden-Variety Human".
  - Every domain has 5 forward items and 1 reversed item, so every domain mean is 4.33 and all six are spicy.
  - The card (`card-1444444-ab.png`) prints "Level 1 with spicy Negative Affectivity, Detachment, Antagonism, Disinhibition, Compulsivity and Psychoticism" under "Garden-Variety Human".
  - Random "4 or 5 to everything" gives six spicy domains 100% of the time and Level 1-2.
  - So the fastest way to "win" a challenge is to mash 5. The result also contradicts itself: maximally spicy, yet garden-variety.
- **Fix.** Add a yea-saying check: count agreements (4-5) on both members of opposite-keyed pairs, using the 14 reversed items against their same-domain forward partners. Use pairs such as 21 vs 17, 27 vs 23, 34 vs 33, 40 vs 36, 45 vs 41, 52 vs 49, 1 vs 2, 13 vs 14 and 16 vs 15. If at least 6 pairs are contradictory, show a funny "FORM RETURNED" state instead of a score. Add the mirror check for all-1s and all-3s ("FORM RETURNED: Neutral on all 52. Our assessor has filed you under Switzerland.").
  - Proposed state copy: **"FORM RETURNED UNPROCESSED. You agreed that it takes a lot to make you angry and that you go from fine to not fine faster than a browser tab crashes. Both cannot be true on the same afternoon. Please re-take the form as one person."** Then a Retake button.
- **Fits the rules?** Yes. It is not a score and not a label, and it lives client-side. It is a good joke as well as an accuracy fix. The hash needs one more state, e.g. `#r=returned`, or simply do not produce a link.

### B2. The tie rule keeps the first two letters alphabetically when more than two patterns tie
- **Evidence.** `js/scoring.js` `pickPattern`: it sorts by score, then by letter, and takes `top` and `second`. For all 5s, seven patterns tie at 4.667 (a, b, d, e, f, i, j), and the page names "antisocial and avoidant" purely because a and b come first in the alphabet. In simulated "4 or 5 to everything" respondents, two-way ties are 60%+ of outcomes, and many of them are truncations of 3+ way ties.
- **Fix.** If three or more eligible patterns sit within `TIE_GAP` of the top, return "no single pattern" with a specific line: "Three or more old labels tied, which means none of them fits. The proposal's whole point, really." Add a test.
- **Fits the rules?** Yes.

### B3. Paranoid and dependent are just "high Negative Affectivity" and swallow borderline and histrionic
- **Evidence.**
  - Simulated "borderline-ish" respondents (NA and DIS high, functioning high): borderline is named alone 3.0% of the time and inside a tie 9.3%. Paranoid or dependent is named alone 39.6%, and d+h 15.7%.
  - "Histrionic-ish" respondents (ANT and NA high): histrionic alone 5.2%, paranoid 16.7%, dependent 15.8%, narcissistic 16.3%.
  - "Avoidant-ish" respondents (DET and NA high): avoidant alone ≈0%, schizoid 37.4%.
  - Cause: single-domain patterns score `0.5 x domain + 0.5 x markers` against one domain, and all of dependent's markers (18, 19, 20) and paranoid's (21, 22) are themselves NA items. Two-domain patterns are averaged down whenever either domain is lower. A pure max-NA, max-DIS sheet ties c+d at 5.0 and wins "borderline and dependent" only by the alphabet.
- **Fix.**
  - Make the score marker-heavy, e.g. `0.35 x domains + 0.65 x markers`.
  - Require every listed domain to be at least step 2 ("seasoned") for two-domain patterns, rather than one spicy domain.
  - Give each pattern at least one marker that no other pattern uses. For paranoid, add a marker such as a rewritten item 22 plus a new one. Also check where the proposal's facet table puts suspiciousness. In the DSM-5-TR Section III trait list, suspiciousness sits under Detachment, not NA (unverified against the 2026 proposal).
  - Re-run the sim until each of the 10 patterns is the top single result for its own archetype at least 50% of the time.
- **Fits the rules?** Yes. This is the scoring rule only.

### B4. "Schizoid" is the most common named label for ordinary introverts
- **Evidence.**
  - Uniform-random respondents: schizoid is the most common named pattern (8.2%, tied with OCPD).
  - "Typical adult" model (latent 2.3, sd 0.5): schizoid 2.5%, the top single label.
  - Items 23 ("A cancelled plan is the best kind of plan") and 28 ("I could go a long time without company") are introvert memes most people agree with. Two of schizoid's three markers are introversion items, and item 25 is the third.
  - So the quiz most readily hands its most stigmatising-sounding label to people who like staying in.
- **Fix.**
  - Keep 23 in the DET domain, since it is the funniest item in the set, but remove it from the schizoid markers.
  - Make schizoid's markers 24 plus a rewritten 26, plus a new item about indifference to praise or criticism.
  - Add an avoidant marker that separates fear of rejection from preference for solitude: "I'd love to go to the party; I just can't face the bit where people look at me."
- **Fits the rules?** Yes.

### B5. The landing page's promise is false: item 25 is a low-mood item
- **Evidence.** index.html "Before you start": "There are no questions about self-harm or low mood, on purpose." Item 25, "Things that are supposed to be fun often leave me flat.", is anhedonia, which is the textbook low-mood item. Item 50 (derealization) is near the edge too.
- **Fix.** Replace 25 with a withdrawal or restricted-affect item that is not mood: **"I attend parties the way other people attend dentist appointments."** Or change the promise to "no questions about self-harm". The first is better.
- **Fits the rules?** Yes.

### B6. A friend opening a shared link is told the results are theirs
- **Evidence.** results.html renders "Your results" with an `<h1>` no matter how the page was reached. The banner only appears for `?example`. A shared `#r=...` link reads "Your results", offers "Retake", and says "If you just took the test, your answers were wiped". The recipient is never told whose result this is, or asked to beat it.
- **Fix.**
  - test.js `finish()` sets `sessionStorage['hc1-own']=hash` before it navigates, and results.js consumes that once. When it is present, the page is "Your results".
  - When it is absent, the page is "Someone's results", or "[Name]'s results" if a name param exists (see G3). A top banner then reads: **"Someone filed this form and sent it to you. Think you're less of a lot? Take it: 52 questions, 6 minutes."**
  - This needs no server and no new data in the link.
- **Fits the rules?** Yes. Session storage is already used and cleared, and nothing leaves the tab.

### B7. The serious-mode share card is still headlined "How *crazy* am I?" with "crazy" circled in red
- **Evidence.** `card-3331322-x.png`:
  - The top 120px is the red-circled word "crazy". Two lines below, in 64px type, is "Moderate". On the card the two read as one sentence ("crazy ... Moderate").
  - The radar still prints all six domain names, with HIGHER under three of them.
  - The page itself got the serious treatment, but the card, which is the one artifact that leaves the site, did not.
- **Fix (inside the current rules).** At Levels 3-4:
  - drop the circle on "crazy";
  - draw the title as plain "How Crazy Am I?" at half size, or as "Form HC-1";
  - drop the radar labels from the card.
  - Better still, see owner question Q2 on whether a serious card should exist at all.

### B8. Item 51 measures social intuition, not psychoticism, and 47/48/51 score spiritual experience as eccentricity
- **Evidence.**
  - Item 51, "I sometimes sense a presence or a mood in a room before there's any evidence for it", is half empathy: reading a room's mood is a normal social skill.
  - Items 47, 48 and 51 will run high for many religious and spiritual respondents. That is exactly the cultural-bias risk Sharp et al. flag for under-studied groups (PROPOSAL section 1, "possible bias...").
- **Fix.**
  - Rewrite 51 as **"I've been certain a place had a presence in it that nobody else with me could feel."**
  - Add a one-line note to the Psychoticism write-up (see G2): "Faith, culture and plain coincidence-spotting can all push this up; that's one reason a quiz can't read it."
- **Fits the rules?** Yes.

### B9. Two items probably sit in the wrong domain for the proposal's facet map (check, don't assume)
- **Evidence.**
  - Item 43 (perseveration) is scored as Compulsivity. In the DSM-5-TR Section III trait list, perseveration is a Negative Affectivity facet that also appears in the OCPD profile.
  - Item 22 (suspiciousness) is scored as NA, but in that list it is a Detachment facet.
  - The 2026 proposal adds Compulsivity and may move these, and PROPOSAL section 1 never checked the facet table.
- **Fix.** Read the proposal's facet table and either move the items or record why they stay, in science.html "how we scored". Re-run B3's sim afterward.

---

## GAPS AGAINST THE OWNER'S BAR (ranked by impact)

### G1. Most people get the same page, and it points out nothing (DEPTH, "points out craziness")
- **Evidence (sim, 20k each).**
  - Typical model (latent 2.3, sd 0.5):
    - 47.4% get exactly "Level 0, nothing spicy to report", with no pattern;
    - 31.2% get exactly "Level 1, nothing spicy to report", with no pattern;
    - only 20% see any spicy domain.
  - Wider model (2.6 / 0.7): the top three outcomes are all "nothing spicy" (39%).
  - My own honest "mostly fine" run got `0221221-x`. The only personal words on that page are "Suspiciously Fine", and the radar shows four "seasoned" domains that the copy never mentions.
  - Distinct pages possible: share line (3 normal levels x 64 spicy-subsets, plus 2 serious) x pattern outcome. That is ~1,000 distinct combinations in theory, but the visible prose differs only in the 5 funny labels and 10 pattern names. Domain blurbs are the same at "a pinch" and at "spicy" (`js/results.js` `renderDomains` always prints `d.blurb`).
- **Why it matters.** 16Personalities works because every type gets pages of "that's so me" copy. BuzzFeed works because every outcome has a named persona and a picture. Wrapped works because it shows your specific weirdness ("you listened to one song 212 times"). This page gives most people nothing at all.
- **Change (large, highest impact).** "Your form was flagged for..." Rank the six domains by mean and always call out the top one or two, even when no domain is spicy ("your spiciest domain is merely seasoned, which is its own kind of suspicious"). Give each domain three write-ups (low, seasoned, spicy) of 2-3 sentences, each starting with a specific, recognisable behaviour. 18 short blocks in all. Sample copy:
  - **Compulsivity, spicy:** "FLAGGED: Load-bearing opinions about the dishwasher. You'd rather redo it yourself than watch it done wrong, and 'good enough' feels like a personal insult. Upside: things you touch get finished properly. Downside: so does everyone else's patience."
  - **Compulsivity, low:** "Plans change, you shrug. You have never once re-stacked a dishwasher someone else loaded. Your friends with spicy Compulsivity find this upsetting."
  - **Detachment, spicy:** "FLAGGED: Professional plan-canceller. A free evening alone is your idea of a good time, and people sometimes can't tell what you're feeling. That's a trait, not a flaw, but your group chat has noticed."
  - **Antagonism, spicy:** "FLAGGED: Rules are for other people, and you know exactly which compliment gets you what you want. Charming in a heist film, so check who's paying for the getaway car."
  - **Disinhibition, spicy:** "FLAGGED: 'Future me will deal with it.' Future you has filed a complaint. You make fast calls and fun choices, and your to-do list is mostly a museum."
  - **Negative Affectivity, spicy:** "FLAGGED: Your brain runs a 24-hour disaster forecast. A slow reply is a crisis and a mood can turn faster than a browser tab crashes. You feel things at full volume, which is exhausting and also why you notice everything."
  - **Psychoticism, spicy:** "FLAGGED: You see patterns other people miss, and some that might not be there. Your ideas get called 'out there'. Sometimes they're right."
  - **Low-everything (Level 0, nothing spicy):** "FLAGGED: Suspicious levels of fine. Our assessor has seen this before. It usually means you answered like a job interview. Take it again at 1 a.m. and report back." That gives the most common result a joke and a reason to retake or dare a friend.
- **Fits the rules?** Yes at Levels 0-2. This is description of traits, not of disorders, and "everyone has some of each" is already the stated model. At Levels 3-4, show the plain-language "lower / middle / higher" version: one neutral sentence per domain, no "FLAGGED", no jokes.

### G2. No challenge or compare mechanic exists (SHAREABILITY)
- **Evidence.** The actions are Copy link, Save image, Share (only where `navigator.share` exists) and Retake (`results.html` Field 05). Nothing names a friend, invites a comparison or dares anyone. A recipient sees the same page as the taker (B6).
- **Proposed mechanics, all hash-only and no server:**
  1. **Compare link (medium).** `results.html#r=1123141-g&vs=0221221-x`.
     - The person who received a link takes the test. On finish, test.js reads a `vs` value that results.js stored in sessionStorage when the friend's link was opened, and the new results page shows both side by side: two dials and overlaid radars.
     - It then names who wins each domain: **"You out-spiced them on Compulsivity and Antagonism. They out-detached you. Overall: you're more of a lot."**
     - "Copy the comparison" gives a link both people can open.
     - Privacy: both halves are already shareable result codes, and no answers are included. Fits the rules at Levels 0-2. If either side is Level 3-4, show the compare page without the "winner" framing and without domain trash-talk: "Comparisons are off for this one. Here are both forms side by side."
  2. **Dare line (small).** Replace the "Share line" label with a ready-to-post dare that comes from the top flag, e.g. **"Form HC-1 flagged me for load-bearing dishwasher opinions. Bet you can't out-fine me: [link]"**, or for Level 0 **"Certified Suspiciously Fine. I dare you to be finer."** Copy button. Fits Levels 0-2. At 3-4, keep the neutral line.
  3. **Optional first name (small).** An input on results, "Put a name on the form", adds `&n=Sam` to the link. Sam's friends then see "Sam's results". It is never stored, the taker chooses it, and it is cleared from the card unless they opt in. Fits the privacy rule as written, since the user put it in the link themselves. It does add free text to the URL, so cap it at 20 characters and pass it through textContent only.
  4. **"Guess my result" mode (medium).** The sharer sends a link that shows only a blank dial plus "Guess: how spicy am I on Compulsivity?" The friend sets six sliders, then the reveal shows how well they know you, as "You know them 4/6". Entirely client-side, built from the same hash. This is the mechanic that gets a recipient to engage before taking the test.
  5. **Group chat leaderboard (large; probably later).** Paste several result links into one box and get a table of who is spiciest at what. Client-side parse, no network.
- **Owner pick needed:** see Q3 on whether "winning" (more spice = more points) is acceptable framing.

### G3. The share card is about the quiz, not the person (SHAREABILITY)
- **Evidence.** In `card-0221221-x.png` and `card-1123141-g.png`:
  - the largest type (~110px) is "How crazy am I?";
  - the person's label is ~64px;
  - the radar takes the middle 40%, which is unreadable at group-chat thumbnail size;
  - the share line is in the bottom-left corner;
  - the URL is in ~22px mono;
  - there is no call to action.
  At a 300px chat thumbnail the only readable words are "How crazy am I?" and the funny label. "Level 0, nothing spicy to report" is the line shown for most people (G1).
- **Change (medium).** Re-lay the card Wrapped-style:
  - the top flag (G1) as the headline, in 80-100px type;
  - funny label and dial as the second block;
  - six chunky bars instead of a radar (readable at thumbnail size);
  - "Spiciest: Compulsivity · Calmest: Detachment";
  - a bottom strip, **"Your turn → [url]"**.
  - Also make a 1080x1920 story variant.
  - Keep the NOT A DIAGNOSIS stamp.
  Fits the rules at Levels 0-2. For 3-4, see B7 and Q2.

### G4. 42 of 52 items are flat; only 10 land (FUN)
- **Evidence (item ids).**
  - Land: 1 ("20-minute preamble"), 6 ("as often as my phone updates"), 14 ("a merger or a fire"), 17 ("browser tab crashes"), 23 ("cancelled plan"), 29, 30, 36 ("Future me"), 42 ("dishwasher"), 49 ("not a compliment").
  - Everything else reads as screener wording. Examples: 5 "The goals I set are ones I have a realistic shot at.", 12, 13, 20, 21 "It takes a lot to make me angry.", 24, 33, 34 "I feel bad when I realize I've hurt someone.", 38, 41, 45, 46.
  - The form parody stops at "Field NN" and three office notes. Questions 41-52 have no note at all.
- **Replacement items** (same group, facet and keying; R marks reverse-keyed). These are drafts for the owner to approve, and B1's pairs need re-checking after any swap.

  | # | Group | Now | Proposed |
  |---|---|---|---|
  | 4 (R) | ID | I can usually tell which feelings are mine and which I caught from the people around me. | I can tell the difference between my feelings and the group chat's feelings. |
  | 5 (R) | SD | The goals I set are ones I have a realistic shot at. | My goals are set for the person I actually am, not a version of me with a personal chef and a free year. |
  | 7 (R) | SD | When I ask myself why I did something, I can usually come up with an honest answer. | When I do something odd, I can explain why without blaming the moon. |
  | 9 | EM | I'm often surprised to find out how something I said landed. | I've been genuinely shocked to learn a "harmless" comment of mine started a feud. |
  | 10 (R) | EM | I can see why someone thinks differently... | I can explain the other side's argument well enough that they'd nod along. |
  | 11 | EM | Other people's reactions to me are frequently a mystery. | Other people's reactions to me feel like a plot twist I didn't read the setup for. |
  | 12 (R) | EM | I notice when someone near me is having a rough day without being told. | I can tell a friend is having a bad day from the punctuation in their texts. |
  | 13 (R) | IN | I have at least one relationship that has survived a real disagreement. | At least one person has seen me at my worst and still texts me first. |
  | 15 | IN | Relationships feel more like transactions than connections to me. | Friendship is mostly a ledger of who owes whom a favor. |
  | 16 (R) | IN | I can lean on people and let them lean on me without keeping score. | I can let a friend pay for dinner without drafting a repayment plan. |
  | 18 | NA | My brain keeps a running list of things that could go wrong... | My brain runs a 24-hour disaster forecast, and it is never off the air. |
  | 19 | NA | When someone I care about is slow to reply, I assume the worst. | If a message says "Read" and nothing comes back, I've drafted the breakup speech by minute ten. |
  | 20 | NA | I go along with what others want... | I've said "I love that place!" about a restaurant I hate, so nobody would be annoyed with me. |
  | 21 (R) | NA | It takes a lot to make me angry. | My fuse is long enough to survive a reply-all chain. |
  | 22 | NA (see B9) | I suspect people have hidden motives even when they're being nice. | When someone is unusually nice to me, I start looking for the catch. |
  | 24 | DET | I'd rather keep people at arm's length... | I'd rather people know my coffee order than my feelings. |
  | 25 | DET | (anhedonia, see B5) | I attend parties the way other people attend dentist appointments. |
  | 26 | DET | People tell me they can't tell what I'm feeling. | Friends have asked if I'm okay while I was, as far as I knew, having a great time. |
  | 28 | DET | I could go a long time without company and not really miss it. | I could spend a month as a lighthouse keeper, and the hard part would be the stairs. |
  | 31 | ANT | I know how to get people to do what I want, and I use it. | I know exactly which compliment gets people to do what I want, and I use it. |
  | 32 | ANT | I'll bend the truth if it gets me a better outcome. | I'll round the truth up if it gets me a better deal. |
  | 33 | ANT | Other people's problems are, frankly, other people's problems. | When a friend starts venting, I start checking the time. |
  | 34 (R) | ANT | I feel bad when I realize I've hurt someone. | If I realize I've hurt someone, it ruins my whole afternoon. |
  | 37 | DIS | I've made a big decision on a whim and had to clean up after it. | I own at least one thing I bought at 1 a.m. and cannot explain. |
  | 38 | DIS | I lose track of bills, deadlines or promises... | I have a "deal with later" pile, and it is mostly a graveyard. |
  | 40 (R) | DIS | I finish what I start, even after the boring part arrives. | My hobbies get finished, not just bought. |
  | 41 | COM | If it isn't done perfectly, it isn't done. | "Good enough" is not a phrase I say about my own work. |
  | 43 | COM (see B9) | I keep working on something long after it stopped being productive. | I have redrafted a two-line text more than five times. |
  | 44 | COM | I'd rather do it all myself than watch someone do it wrong. | Group projects are just solo projects with extra witnesses. |
  | 45 (R) | COM | A last-minute change of plans doesn't bother me. | If plans change an hour before, I just go with it. |
  | 46 | COM | Rules are rules, even when bending one would hurt nobody. | I've followed a rule I knew was pointless, because it was, technically, the rule. |
  | 48 | PSY | I notice signs, patterns or coincidences that feel meant for me. | When the same number keeps showing up, I take it as a message. |
  | 51 | PSY | (see B8) | I've been certain a place had a presence in it that nobody else with me could feel. |
  | 52 (R) | PSY | My habits and tastes are about as conventional as they come. | My taste in music, food and hobbies would bore an algorithm. |

  Keep as they are: 1, 2, 3, 6, 8, 14, 17, 23, 27, 29, 30, 35, 36, 39, 42, 47, 49, 50. Caveat: funnier items drift toward behaviours rather than traits. Every swap needs the sim re-run and a read against the facet each one claims.
- **Fits the rules?** Yes. All are original, none touch self-harm or mood, and the jokes are about behaviour, not conditions.

### G5. The test itself has almost no form-parody payoff (FUN)
- **Evidence.**
  - 52 screens of the same card. Three notes (14, 27, 40). The last 12 questions have none.
  - "Part A-D" has no names.
  - There is no reaction to answers. 16Personalities and BuzzFeed both keep momentum with section titles and small reactions.
- **Change (small to medium).**
  - Name the parts as form sections: "Part A: Identity and Other Mysteries", "Part B: Feelings, Unprocessed", "Part C: Conduct in Group Chats", "Part D: Rules, Rituals and the Dishwasher". The names should not imply domains, since the order is shuffled. Title them by question range, or make them pure jokes ("Part D: The Home Stretch (Sign Here)").
  - Add notes at 7, 20, 33, 46 and 51. For example:
    - 46: "Office note: six to go. The assessor is wrapping up their sandwich."
    - 51: "Office note: final question. Please don't overthink it. (You will.)"
  - Add a fake "signature" line before "See my results": "I declare these answers true, or true enough. [Sign: tap here]".
- **Fits the rules?** Yes.

### G6. The results page puts the funny part above ~3 screens of hedging, and the share buttons at the very bottom (FUN, SHAREABILITY)
- **Evidence.** At 375, the results page for `1123141-g` is 5,533px tall, and Copy link sits at y = 4,802, about 6 screens down. The domain list repeats the radar. Field 03 has one line of result followed by three paragraphs of hedge. Field 04 is four paragraphs of disclaimer. The support block (at Levels 0-1) sits between the result and the share buttons.
- **Change (small).**
  - Put the share and dare row directly under the Field 01 share line, and keep the copy in Field 05 as well.
  - Collapse Field 04 into one sentence plus a "Why a quiz can't diagnose" `<details>`.
  - Cut Field 03's hedge to one sentence: "Trivia about which old label your answers sit nearest, not a finding about you."
- **Fits the rules?** Yes, provided the one-line disclaimer, the stamp, and at Levels 2-4 the support block under the dial all stay where they are. Hiding disclaimer depth behind a disclosure is a rules question only if the owner reads "friendly disclaimer on results" as "the four paragraphs". The stamp and line already satisfy it.

### G7. No link preview metadata, so a shared link is a bare URL in chats (SHAREABILITY)
- **Evidence.** No `og:` or `twitter:` tags on any page (grep returned nothing). The hash never reaches a server, so a per-result preview is impossible by design. But even a static preview is missing.
- **Change (small).** Add static `og:title` "How Crazy Am I? Form HC-1", `og:description` "52 questions. Not a diagnosis. Find out what your form gets flagged for.", and a static 1200x630 `og:image` of the form plus stamp. Fits the rules: static file, no tracking.

### G8. The pattern section is a one-liner wrapped in a hedge, and when there's no pattern it says the same thing to everyone (DEPTH)
- **Evidence.** When a pattern is named, the copy is "Your answers lean toward the obsessive-compulsive pattern" plus three generic paragraphs. There is nothing about what that label historically meant or why the answers point there. "Pleasantly unclassifiable" is shown to 51-92% of people.
- **Change (medium).** For each of the 10, one neutral, sourced line, e.g. "Historically used for people whose perfectionism and rule-following got in the way of finishing things or keeping friends." Then "The answers that pushed you here: 'There is a right way to load a dishwasher...' (you: strongly agree)". Show the top two marker items the person endorsed.
- **Caveat.** This "most telling answers" feature needs the answers, which the link never carries. It can work only on the taker's own first view, while answers are still in sessionStorage, and it would mean delaying the wipe until the page has rendered them. It is fine for privacy (still local and never in the link), but it changes the written rule "answers are cleared at the results page" (see Q4). On shared links, show the label line only.

---

## BUILD LIST (priority order)

1. **B1 + B2 + B3 + B4: scoring fixes, with yea-say detection, the "FORM RETURNED" state, 3+-way ties and pattern rebalancing; re-run the sim to targets.** Medium. Accuracy has to be right before anything here is shared.
2. **G1: "Flagged for..." top call-out plus 18 per-domain write-ups (low / seasoned / spicy), and a plain version for 3-4.** Large. This is the single biggest fun and depth lift.
3. **B6 + G2.2: own vs received link, a recipient banner with a dare, and a dare-line share text.** Small. It is the cheapest change that pulls recipients into taking the test.
4. **G3 + B7: share card redesign (headline the flag, bars instead of radar, "Your turn →"), a story size, and the serious card without the circled "crazy".** Medium.
5. **G2.1: compare link (`&vs=`), side-by-side page, per-domain "out-spiced you" lines.** Medium.
6. **G4 + B5 + B8: item rewrites (34 swaps above), owner-approved, then re-sim.** Medium (most of the work is copy and review).
7. **G6 + G7: move share actions up, collapse hedges, add static OG tags.** Small.
8. **G5: named parts, more office notes, a signature line.** Small.
9. **G2.4: "Guess my result" mode.** Medium.
10. **G8: per-pattern history line, plus "most telling answers" on first view (needs Q4).** Medium.
11. **B9: facet-table check and science-page note.** Small (research).

## OWNER QUESTIONS

- **Q1. Is "more spicy wins" an acceptable frame for challenges?** A compare page that declares "you're more of a lot" turns trait scores into a competition. That fits the rules as written at Levels 0-2, but it edges toward celebrating Antagonism or Psychoticism. The alternative is a framing with no winner ("you two are opposites on Detachment").
- **Q2. Should a Level 3-4 result offer a share card at all?** Today it does, with the circled "crazy" above "Moderate"/"Severe" (B7). The options are:
  - (a) keep it, with the plain title and no radar labels;
  - (b) no image at 3-4, link only;
  - (c) keep the image but make its headline "I took a joke quiz about the DSM proposal" with no level.

  The current rules allow (a).
- **Q3. Does the product name stay "How Crazy Am I?"** CRITIC-1 asked this and it was not answered. It now matters more, because the challenge mechanics put "crazy" into a dare sent to someone else ("Bet you're crazier than me"). A dare line can avoid the word ("Bet you can't out-fine me"), but the card title can't.
- **Q4. "Most telling answers" (G8) needs the answers to survive until the results page has rendered them on the taker's own first view.** They would still be local, never in the link, and wiped right after. Is that within "answers cleared at the results page"?
- **Q5. An optional name in the link (G2.3).** It is user-typed free text in a URL. Allowed, or keep links anonymous?
- **Q6. Item rewrites (G4).** These change the 52 approved items. Approve the swap table as a batch, or item by item?

## Not checked

- No real phone (tap-to-advance timing, iOS share sheet with files), no Safari or Firefox. Chromium only.
- The browser run through all 52 questions was done once (persona 1) with real keydown events dispatched into `test.html`. Personas 2 and 3 were scored with the same `score()` function and their result pages opened by hash. Their answers were not keyed through the UI.
- The simulations use made-up latent-trait response models (Gaussian latent per area/domain, item noise 0.8, acquiescence sd 0.3), not real response data. The percentages show the shape of the scoring's behaviour, not population rates.
- Facet placement claims in B9 come from memory of the DSM-5-TR Section III trait list. They were not re-checked against the proposal or the APA's 2026 facet table.
- The replacement items have not been sim-tested, pair-checked for B1, or read by anyone else.
- Screen-reader and keyboard behaviour of any proposed mechanic: not designed yet.
- Share cards were inspected for 8 states (0221221-x, 0000000-x, 1123141-g, 1213130-g, 1444444-ab, 2004400-af, 2334402-af, 3331322-x). The Level 4 card and the example card at 1280 were not re-inspected.
- Desktop (1280x800) was checked for results tops only (2004400-af, 3331322-x), not the whole test at 1280.
- Whether anyone actually laughs: one reviewer's judgement, no user test.
