# How Crazy Am I? Design direction and item list (for sign-off)

Status: proposal, 2026-12-12. Nothing is built. Nothing has touched PERSONA or wittbuilds.

## 1. What the sources actually say (and where the brief differs)

Read: the APA proposed-changes page, and Sharp et al. 2025 through PubMed Central (Wiley blocked the fetch).

| Point | Brief says | Sources say | What the site will do |
|---|---|---|---|
| Level names | Level 4 = "extreme impairment" | 0 little or no, 1 subthreshold, 2 mild, 3 moderate, 4 severe. Sharp et al. recommended dropping "extreme" and adding "mild". | Use the proposal's names. |
| Threshold | Levels 2 to 4 | Same: "mild or greater" (Level 2+). | As briefed. |
| Compulsivity | New; mirrors ICD-11 anankastia | The APA page lists it as the sixth domain without calling it new. Sharp et al. recommend adding it, partly to align with ICD-11's Anankastia. | Say "added in this proposal, per Sharp et al.", cite both. |
| Pattern labels | Match the classic 10 | Yes, but APA's table defines each label by trait **facets** (e.g. Paranoid = suspiciousness + hostility), not by domains. | Our "closest classic pattern" rolls facets up to domains plus a few marker items. That is our simplification and the methods page says so. |
| Functioning areas | Identity, self-direction, empathy, intimacy | Both sources name them only as examples and do not describe them. | Item wording comes from the general AMPD literature, not these two sources. The critic pass checks this. |

Other facts for the science page: comment window 2026-12-01 to 2027-01-15, via an APA form; Sharp et al. was commissioned by the APA Steering Committee; the paper's own caveats (evidence strongest for borderline, thinner elsewhere; possible bias for sexual and gender minorities and older adults).

Citation: Sharp C, Clark LA, Balzen KM, Widiger T, Stepp S, Zimmerman M, Krueger RF. World Psychiatry 2025;24(3):319-340. doi:10.1002/wps.21339.

## 2. Prior art: borrow and avoid

Borrow
- Item count and time shown before the start ("52 questions, about 6 minutes") (Open Psychometrics, 16Personalities).
- One item per screen, Back/Next, "Question X of N" (IDRlabs).
- A "nothing elevated" result and an explicit tie result, so the page never has to force a label (IDRlabs).
- "Tendencies, not a diagnosis" on the results page itself, not only the footer (bigfive-test.com).
- Say plainly what we are not: "not the DSM, not the PID-5" (Clearer Thinking does this for MBTI).
- No sign-up, no gate, plus an example result page (bigfive-test.com).
- Share by link (bigfive-test.com), but ours carries scores in the URL hash, so no server sees them.

Avoid
- A single disorder name as the headline result (IDRlabs).
- Paid or email-gated full results (16Personalities).
- Percentiles or decimals that imply norms we do not have. Use bands.
- "Peer-reviewed science" claims for an unvalidated item set (IDRlabs).
- All-flattering results copy (Barnum effect).
- A results page with no crisis resource (IDRlabs has none).
- "You are X" share cards. Share a profile, not an identity.

Not reached during research: Truity, the live 16Personalities and IPIP-NEO test pages.

Licences: PID-5 is APA copyright (confirmed). LPFS-SR, LPFS-BF 2.0, PiCD, FFOCI and CAT-PD show no public-domain statement, so nothing is taken from them. IPIP is public domain. All 52 items below are original, so no IPIP attribution is needed unless we add some later.

Reuse from your repos: wittbuilds has no settled identity yet (`design/_brief.md` is all TBD), so PERSONA sets its own direction. It will follow wittbuilds' targets: 375px with no sideways scroll, 44px targets, WCAG 2.2 AA, reduced motion respected.

## 3. Design direction

### A (recommended): "Form HC-1", the parody intake form
- **Idea:** the whole site is a slightly unhinged clinical intake form. The disclaimer is the brand: a rubber stamp reading NOT A DIAGNOSIS sits on the landing and results pages.
- **Tone:** dry, self-aware, on your side. Jokes are about being a person, never about a condition. Example: "Section 3 of 5. You're doing great. Clinically speaking, we have no idea."
- **Colour:** paper `#F4EFE6`, ink `#1C1B19`, stamp red `#B8322A` (stamp and key accents only), highlighter `#FFE45C` (selected answers, progress), carbon blue `#27479A` (links and focus ring). Ink on paper is about 15:1. Colour never carries meaning alone.
- **Type:** Fraunces for headlines, IBM Plex Mono for form labels and stamps, IBM Plex Sans for questions and body. All open-licence, self-hosted, so no font request leaves the site.
- **Test screen:** one question per screen, five large "tick boxes" (Strongly disagree to Strongly agree), 1 to 5 keys and arrow keys work, Back always available, a highlighter progress bar, progress kept in the tab only.
- **Results screen, top to bottom on a phone:**
  1. Stamp and one-line disclaimer.
  2. Dial, 0 to 4, with the funny label and the proposal's real label under it.
  3. Share line: "Level 1 with spicy Antagonism".
  4. Six-domain radar with a plain bar list under it (same data, readable by screen readers).
  5. "Closest classic pattern", marked as the joke-adjacent part, with "none" and "tie" states.
  6. "What this actually means" in four short paragraphs.
  7. "Talk to a professional" link and 988.
  8. Copy link, Save image, Retake.
- **Share card:** 1080x1350 image drawn in the browser: dial, radar, share line, stamp, URL.

### B (alternative): "Hot Sauce Label"
The dial is a heat meter and the six domains are flavours. It fits "spicy Antagonism" and is the most shareable. The drawbacks: the proposal's own Level 2 is called "mild", which collides with heat words, and it drifts further from the science, so the explainer page would feel bolted on.

### Dial labels (funny label / proposal's label)
| Level | Funny label | Proposal's label |
|---|---|---|
| 0 | Suspiciously Fine | Little or no impairment |
| 1 | Garden-Variety Human | Subthreshold |
| 2 | A Bit Much | Mild |
| 3 | A Lot, Actually | Moderate |
| 4 | Running Very Hot | Severe |

Domain bands read "a pinch", "seasoned", "spicy" at every level. At Levels 2, 3 and 4 the support block sits directly under the dial. At Levels 3 and 4 the classic-pattern section is not shown (see "Levels 3 and 4" in section 4).

### The name
"How Crazy Am I?" stays as briefed. The word "crazy" pulls against "never stigmatizing", so the subtitle does the balancing: "A deeply unserious quiz about a serious change to the DSM."

## 4. Scoring (illustrative, not validated)

This section matches the shipped code in `js/scoring.js` (Round 2). All cut points and weights are our own invention.

- 52 items, answered 1 to 5. Reverse-keyed items are marked (R) and score 6 minus the answer.
- **Level (0-4):** the mean of the 16 functioning items. Cuts: below 2.4 is Level 0, 2.4 to under 3.1 is Level 1, 3.1 to under 3.7 is Level 2, 3.7 to under 4.3 is Level 3, and 4.3 or more is Level 4.
- **Domains:** six domains of 6 items each. Each domain mean becomes one of five steps (0-4). Cuts: below 1.8 is step 0, 1.8 to under 2.6 is step 1, 2.6 to under 3.4 is step 2, 3.4 to under 4.2 is step 3, and 4.2 or more is step 4. Steps 0-1 read "a pinch", step 2 "seasoned", and steps 3-4 "spicy".
- **Returned forms (same-box answering):** the form is not scored when any of these holds: 46 or more of the 52 raw answers are the same value; the mean RAW answer on the 14 reverse-keyed items and the mean RAW answer on the 38 forward-keyed items are both 4.0 or more (agrees with everything); or both are 2.0 or less (disagrees with everything). The test sends the user to `results.html#r=returned` (a polite "form returned" page) with no score, pattern or card. See `isReturned` in `js/scoring.js`.
- **Closest classic pattern:** each of the 10 labels has a letter, one or two domains, marker items and key items. "Inverted" means the marker scores 6 minus its keyed value (for example dependent counts a long fuse, not a short one).

  | Letter | Pattern | Domains | Marker items | Key items |
  |---|---|---|---|---|
  | a | antisocial | ANT, DIS | 31, 32, 33, 36, 39 | 32, 33 |
  | b | avoidant | DET, NA | 3, 18, 25, 23 | 3, 25 |
  | c | borderline | NA, DIS | 17, 14, 2, 19, 35, 21 | 17, 14 |
  | d | dependent | NA | 20, 19, 21 (inverted) | 20, 19 |
  | e | histrionic | ANT, NA | 30, 34, 17, 2 | 30, 34, 17 |
  | f | narcissistic | ANT | 29, 30, 9, 31 | 29 |
  | g | obsessive-compulsive | COM | 41, 43, 44, 46, 26 | 41, 43 |
  | h | paranoid | NA | 22, 22, 21, 15 | 22, 21 |
  | i | schizoid | DET | 24, 26, 3 (inverted), 13 | 24, 26 |
  | j | schizotypal | PSY | 47, 48, 49, 51, 22 | 47, 48, 51 |

  - Pattern score = 0.35 x (mean of its domain means) + 0.65 x (mean of its keyed markers). Item 22 counts twice for paranoid.
  - A pattern is eligible only if (1) at least one of its own domains is spicy (step 3 or 4) and (2) every key item is keyed 4 or higher (Agree or stronger, after reversing).
  - The top eligible score must be 3.5 or higher. Count the eligible patterns within 0.15 of the top: one gives that pattern, exactly two give a tie (both letters, alphabetical), three or more give no pattern ("too mixed to pick").
  - If no pattern qualifies, the result reads "No classic pattern: pleasantly unclassifiable".
- **Simulation:** `node tests/sim.mjs 5000`, written up in `docs/SIM-RESULTS.md`. With random answers no single pattern is named more than 7.9% of the time. Archetypes built to fit a pattern get it alone 44.7% (borderline) to 79.2% (obsessive-compulsive) of the time. These are made-up models, not people.
- **Levels 3 and 4 (owner decision):** the funny label, the flag and the share card are the same as for everyone, and the bands read "a pinch / seasoned / spicy" as at every level. The support block sits directly under the dial (as at Level 2), and the classic-pattern section is not shown (owned by `js/results.js`). The scorer still works the pattern out, but the link drops the letters at these levels (`resultCode` writes `x`) and the parser ignores any letters on a Level 3-4 code, so a link never carries a pattern the page does not show.
- **Share link:** `#r=<code>` where code is the level digit + six step digits (NA, DET, ANT, DIS, COM, PSY) + `-` + the pattern letter(s), or `x` for none, or the word `returned`. Optional `&n=<name>` (1 to 16 ASCII letters), `&vs=<code>` (the other form in a compare) and `&vn=<name>` (needs `vs`). Example: `#r=2334402-af&n=Sam`. Keys must be in that set, with no duplicates, `r` first, 160 characters at most. A bad, empty or over-long name (or a `vn` without a `vs`) is dropped and the result still renders; names display with the first letter capitalised. Anything else is "damaged". It never holds the answers. A hash with a letter whose domains are not spicy is rejected as damaged (Levels 0-2; letters on a Level 3-4 code are ignored).
- No items about self-harm, suicide or low or depressed mood, on purpose: a joke quiz should not score those.

## 5. Items (all original)

This list is generated from the shipped `js/items.js` (Round 2). The approved batch of 34 replacements is in, with these builder fixes: item 25 is a Detachment item (no low mood), items 47, 48 and 51 do not touch faith, spirituality or reading people, and item 34 was rewritten as a reverse-keyed attention-seeking item so histrionic has a marker of its own. Facet tags follow the lead's AMPD facet map. (R) means reverse-keyed. "Shown as Q" is the position in the fixed test order.

### Personality functioning (16)

**Identity**
1. I could describe who I am to a stranger without a 20-minute preamble. (R) (identity; shown as Q35)
2. Who I am seems to change depending on who else is in the room. (identity; marker: borderline, histrionic; shown as Q44)
3. One piece of criticism can rewrite my whole opinion of myself for the day. (self-esteem; marker: avoidant (key), schizoid (inverted); shown as Q31)
4. I can tell the difference between my feelings and the group chat’s feelings. (R) (identity; shown as Q13)

**Self-direction**
5. My goals fit the person I actually am, not a version of me with a personal chef and a free year. (R) (self-direction; shown as Q37)
6. My life plan gets fully rewritten about as often as my phone updates. (self-direction; shown as Q17)
7. When I do something odd, I can explain why without blaming the moon. (R) (self-direction; shown as Q28)
8. My standards for myself are either sky-high or on the floor, with not much in between. (self-direction; shown as Q48)

**Empathy**
9. I’ve been genuinely shocked to learn a “harmless” comment of mine started a feud. (empathy; marker: narcissistic; shown as Q50)
10. I can explain the other side’s argument well enough that they’d nod along. (R) (empathy; shown as Q15)
11. Other people’s reactions to me feel like a plot twist I didn’t read the setup for. (empathy; shown as Q23)
12. I can tell a friend is having a bad day from the punctuation in their texts. (R) (empathy; shown as Q42)

**Intimacy**
13. At least one person has seen me at my worst and still texts me first. (R) (intimacy; marker: schizoid; shown as Q19)
14. Getting close to people tends to end in either a merger or a fire. (intimacy; marker: borderline (key); shown as Q25)
15. Friendship is mostly a ledger of who owes whom a favor. (intimacy; marker: paranoid; shown as Q40)
16. I can let a friend pay for dinner without drafting a repayment plan. (R) (intimacy; shown as Q52)

### Trait domains (36)

**Negative Affectivity**
17. My mood can go from fine to not fine faster than a browser tab crashes. (emotional lability; marker: borderline (key), histrionic (key); shown as Q51)
18. My brain runs a 24-hour disaster forecast, and it is never off the air. (anxiousness; marker: avoidant; shown as Q33)
19. If my message says “Read” and nothing comes back, I’ve drafted the breakup speech by minute ten. (separation insecurity; marker: borderline, dependent (key); shown as Q14)
20. I’ve said “I love that place!” about a restaurant I hate, so nobody would be annoyed with me. (submissiveness; marker: dependent (key); shown as Q24)
21. My fuse is long enough to survive a reply-all chain. (R) (hostility; marker: borderline, dependent (inverted), paranoid (key); shown as Q10)
22. When someone is unusually nice to me, I start looking for the catch. (suspiciousness; marker: paranoid (key), schizotypal; shown as Q5)

**Detachment**
23. A cancelled plan is the best kind of plan. (withdrawal; marker: avoidant; shown as Q30)
24. I’d rather people know my coffee order than my feelings. (intimacy avoidance; marker: schizoid (key); shown as Q47)
25. I attend parties the way other people attend dentist appointments. (withdrawal; marker: avoidant (key); shown as Q2)
26. Friends have asked if I’m okay while I was, as far as I knew, having a great time. (restricted affectivity; marker: obsessive-compulsive, schizoid (key); shown as Q36)
27. Time with people I like leaves me with more energy than I started with. (R) (withdrawal; shown as Q21)
28. I could spend a month as a lighthouse keeper, and the hard part would be the stairs. (withdrawal; shown as Q11)

**Antagonism**
29. Honestly, most rules were written for people less capable than me. (grandiosity; marker: narcissistic (key); shown as Q34)
30. If I’m not the center of attention, I start working on a plan to get there. (attention seeking; marker: histrionic (key), narcissistic; shown as Q3)
31. I know exactly which compliment gets people to do what I want, and I use it. (manipulativeness; marker: antisocial, narcissistic; shown as Q27)
32. I’ll round the truth up if it gets me a better deal. (deceitfulness; marker: antisocial (key); shown as Q22)
33. When a friend starts venting, I start checking the time. (callousness; marker: antisocial (key); shown as Q8)
34. I’m happy to let someone else tell the story at dinner, even when it’s my story. (R) (attention seeking; marker: histrionic (key); shown as Q49)

**Disinhibition**
35. I act first and invent the reasoning later. (impulsivity; marker: borderline; shown as Q45)
36. “Future me will deal with it” is a core part of my planning process. (irresponsibility; marker: antisocial; shown as Q1)
37. I own at least one thing I bought at 1 a.m. and cannot explain. (impulsivity; shown as Q20)
38. I have a “deal with it later” pile, and it is mostly a graveyard. (irresponsibility; shown as Q7)
39. If something sounds risky and fun, the “fun” part wins. (risk taking; marker: antisocial; shown as Q39)
40. My hobby projects get finished, not just bought. (R) (distractibility; shown as Q26)

**Compulsivity**
41. “Good enough” is not a phrase I say about my own work. (rigid perfectionism; marker: obsessive-compulsive (key); shown as Q6)
42. There is a right way to load a dishwasher, and I am prepared to defend it. (rigid perfectionism; shown as Q9)
43. I’ve re-sent an email just to fix a typo nobody else would have noticed. (rigid perfectionism; marker: obsessive-compulsive (key); shown as Q41)
44. Group projects are solo projects with witnesses: I end up redoing everyone’s part. (rigid perfectionism; marker: obsessive-compulsive; shown as Q32)
45. If plans change an hour before, I just go with it. (R) (rigid perfectionism; shown as Q46)
46. I follow rules I know are pointless, because they are, technically, the rule. (rigid perfectionism; marker: obsessive-compulsive; shown as Q18)

**Psychoticism**
47. My eyes and ears play tricks on me more often than they seem to on other people. (perceptual dysregulation; marker: schizotypal (key); shown as Q4)
48. I’ve thought about someone, they texted right then, and I’m fairly sure I caused it. (unusual beliefs; marker: schizotypal (key); shown as Q38)
49. People have called my ideas “out there”, and they did not mean it as a compliment. (eccentricity; marker: schizotypal; shown as Q29)
50. Sometimes the world feels slightly unreal, like I’m watching it through glass. (perceptual dysregulation; shown as Q43)
51. Friends have stopped me mid-story to ask how we got here, and honestly, I wasn’t sure either. (cognitive dysregulation; marker: schizotypal (key); shown as Q12)
52. My taste in music, food and hobbies would bore an algorithm. (R) (eccentricity; shown as Q16)

Test order (item ids): 36, 25, 30, 47, 22, 41, 38, 33, 42, 21, 28, 51, 4, 19, 10, 52, 6, 46, 13, 37, 27, 32, 11, 20, 14, 40, 31, 7, 49, 23, 3, 44, 18, 29, 1, 26, 5, 48, 39, 15, 43, 12, 50, 2, 35, 45, 24, 8, 34, 9, 17, 16. No two neighbours share a group, and each group has at least one reverse-keyed item.

## 6. Stack and pages

- Plain HTML, CSS and JS. No framework, no build step, no dependencies. Dial and radar are hand-drawn SVG; the share card is drawn on a canvas. Astro would add a build for four pages and buys nothing here.
- Pages: `index.html` (hook, explainer, disclaimer, start), `test.html`, `results.html`, `science.html` (three-step model, the proposal, links, how this differs from a clinical assessment, scoring is illustrative). Relative URLs throughout so it works under `/persona`.
- Privacy: no network calls after load, no analytics, no cookies. Answers live in the tab's session storage and are cleared at the results page.

## 7. After sign-off

Clickable prototype, published privately. One critic pass (science accuracy, tone, accessibility, privacy) and fixes before you see it. Then branch and draft PR on PERSONA with phone and desktop screenshots. wittbuilds stays untouched.

## Not built / not checked

- Nothing is built.
- Sharp et al. was read on PubMed Central, not the publisher's copy; the reference list was not read in full.
- The four functioning areas are not described in either source; item wording for them is unverified against a primary text.
- Scoring cut points and pattern prototypes are untested: no simulated or real response data yet.
- Fraunces and IBM Plex licences are from memory (both SIL OFL); to be confirmed when the fonts are added.
- Truity and the live 16Personalities and IPIP-NEO pages were not reached.
