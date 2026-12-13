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

Domain bands read "a pinch", "seasoned", "spicy". At Level 2 the support block moves up to sit directly under the dial. At Levels 3 and 4 the jokes step back (see "Serious mode" in section 4).

### The name
"How Crazy Am I?" stays as briefed. The word "crazy" pulls against "never stigmatizing", so the subtitle does the balancing: "A deeply unserious quiz about a serious change to the DSM."

## 4. Scoring (illustrative, not validated)

This section matches the shipped code in `js/scoring.js` (fix round 1). All cut points are our own invention.

- 52 items, answered 1 to 5. Reverse-keyed items are marked (R) and score 6 minus the answer.
- **Level (0-4):** the mean of the 16 functioning items. Cuts: below 2.4 is Level 0, 2.4 to under 3.1 is Level 1, 3.1 to under 3.7 is Level 2, 3.7 to under 4.3 is Level 3, and 4.3 or more is Level 4. The cuts are set conservatively so most people land at 0 or 1.
- **Domains:** six domains of 6 items each. Each domain mean becomes one of five steps (0-4). Cuts: below 1.8 is step 0, 1.8 to under 2.6 is step 1, 2.6 to under 3.4 is step 2, 3.4 to under 4.2 is step 3, and 4.2 or more is step 4. Steps 0-1 read "a pinch", step 2 "seasoned", and steps 3-4 "spicy". So "spicy" means a domain mean of 3.4 or higher.
- **Closest classic pattern:** each of the 10 labels has a letter, one or two domains, and a list of marker items:

  | Letter | Pattern | Domains | Marker items |
  |---|---|---|---|
  | a | antisocial | ANT, DIS | 31, 32, 33, 35, 36 |
  | b | avoidant | DET, NA | 23, 18, 25 |
  | c | borderline | NA, DIS | 17, 19, 21, 35, 47 |
  | d | dependent | NA | 19, 20, 18 |
  | e | histrionic | ANT, NA | 30, 17 |
  | f | narcissistic | ANT | 29, 30, 31 |
  | g | obsessive-compulsive | COM | 41, 43, 26 |
  | h | paranoid | NA | 22, 21 |
  | i | schizoid | DET | 23, 24, 25 |
  | j | schizotypal | PSY | 47, 48, 49, 22 |

  Pattern score = 0.5 x (mean of its domain means) + 0.5 x (mean of its keyed marker items).
  A pattern is eligible only if at least one of its own domains is spicy (step 3 or 4). The top eligible score must be 3.5 or higher to be named. Any other eligible pattern within 0.15 of the top is shown as a tie, with at most two letters. If no pattern qualifies, the result reads "No classic pattern: pleasantly unclassifiable".
- **Serious mode (Levels 3 and 4):**
  - There is no funny label. The page shows "Level N of 4" and the proposal's label in plain type.
  - The bands read "lower", "middle" and "higher", with no red chips.
  - The pattern section is not shown. One plain sentence says the quiz skips that part.
  - The title, the share text and the card all use "Level N of 4 on a joke quiz. Not a diagnosis.", and no domains are named in large type.
  - The support block sits directly under the dial. It does the same at Level 2, but Levels 0-1 keep it at the bottom.
- **Share line, other levels:** "Level N with spicy X and Y" when any domain is spicy; otherwise "Level N, nothing spicy to report". The word "mild" is used only for the Level 2 label.
- **Share link:** the hash is `#r=` + the level digit + six step digits + `-` + the pattern letter(s), or `x` for none. Example: `#r=2334402-af`. It holds the level, six domain steps and, when shown, the pattern letter(s). Never the answers. Pattern letters are dropped at Levels 3-4. A hash with a letter whose domains are not spicy is rejected as damaged.
- No items about self-harm, suicide or depressed mood, on purpose: a joke quiz should not score those.

## 5. Items (all original)

### Personality functioning (16)

**Identity**
1. I could describe who I am to a stranger without a 20-minute preamble. (R)
2. Who I am seems to change depending on who else is in the room.
3. One piece of criticism can rewrite my whole opinion of myself for the day.
4. I can usually tell which feelings are mine and which I caught from the people around me. (R)

**Self-direction**
5. The goals I set are ones I have a realistic shot at. (R)
6. My life plan gets fully rewritten about as often as my phone updates.
7. When I ask myself why I did something, I can usually come up with an honest answer. (R)
8. My standards for myself are either sky-high or on the floor, with not much in between.

**Empathy**
9. I'm often surprised to find out how something I said landed.
10. I can see why someone thinks differently from me even when I'm sure they're wrong. (R)
11. Other people's reactions to me are frequently a mystery.
12. I notice when someone near me is having a rough day without being told. (R)

**Intimacy**
13. I have at least one relationship that has survived a real disagreement. (R)
14. Getting close to people tends to end in either a merger or a fire.
15. Relationships feel more like transactions than connections to me.
16. I can lean on people and let them lean on me without keeping score. (R)

### Trait domains (36)

**Negative Affectivity**
17. My mood can go from fine to not fine faster than a browser tab crashes. (lability; marker: borderline, histrionic)
18. My brain keeps a running list of things that could go wrong, and it is thorough. (anxiousness)
19. When someone I care about is slow to reply, I assume the worst. (separation insecurity; marker: dependent, borderline)
20. I go along with what others want, even when I quietly disagree, so they'll stick around. (submissiveness; marker: dependent)
21. It takes a lot to make me angry. (R) (hostility; marker: paranoid, borderline)
22. I suspect people have hidden motives even when they're being nice. (suspiciousness; marker: paranoid, schizotypal)

**Detachment**
23. A cancelled plan is the best kind of plan. (withdrawal; marker: avoidant, schizoid)
24. I'd rather keep people at arm's length than let them really know me. (intimacy avoidance; marker: schizoid)
25. Things that are supposed to be fun often leave me flat. (anhedonia)
26. People tell me they can't tell what I'm feeling. (restricted affectivity; marker: obsessive-compulsive)
27. Time with people I like leaves me with more energy than I started with. (R)
28. I could go a long time without company and not really miss it.

**Antagonism**
29. Honestly, most rules were written for people less capable than me. (grandiosity; marker: narcissistic)
30. If I'm not the center of attention, I start working on a plan to get there. (attention seeking; marker: histrionic, narcissistic)
31. I know how to get people to do what I want, and I use it. (manipulativeness; marker: antisocial, narcissistic)
32. I'll bend the truth if it gets me a better outcome. (deceitfulness; marker: antisocial)
33. Other people's problems are, frankly, other people's problems. (callousness; marker: antisocial)
34. I feel bad when I realize I've hurt someone. (R)

**Disinhibition**
35. I act first and invent the reasoning later. (impulsivity; marker: borderline, antisocial)
36. "Future me will deal with it" is a core part of my planning process. (irresponsibility; marker: antisocial)
37. I've made a big decision on a whim and had to clean up after it.
38. I lose track of bills, deadlines or promises more often than I'd like.
39. If something sounds risky and fun, the "fun" part wins.
40. I finish what I start, even after the boring part arrives. (R)

**Compulsivity**
41. If it isn't done perfectly, it isn't done. (rigid perfectionism; marker: obsessive-compulsive)
42. There is a right way to load a dishwasher, and I am prepared to defend it.
43. I keep working on something long after it stopped being productive. (perseveration; marker: obsessive-compulsive)
44. I'd rather do it all myself than watch someone do it wrong.
45. A last-minute change of plans doesn't bother me. (R)
46. Rules are rules, even when bending one would hurt nobody.

**Psychoticism**
47. I've had experiences I can't explain that other people don't seem to have. (perceptual; marker: schizotypal, borderline)
48. I notice signs, patterns or coincidences that feel meant for me. (unusual beliefs; marker: schizotypal)
49. People have called my ideas "out there", and they did not mean it as a compliment. (eccentricity; marker: schizotypal)
50. Sometimes the world feels slightly unreal, like I'm watching it through glass.
51. I sometimes sense a presence or a mood in a room before there's any evidence for it.
52. My habits and tastes are about as conventional as they come. (R)

Items are shown in a fixed shuffled order so no domain runs six in a row.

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
