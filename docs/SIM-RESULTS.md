# Pattern rule simulation (Round 2, part A)

**Read this first: every respondent below is made up.** The numbers come from
response models we invented to stress-test the pattern rules. They say nothing about
how real people answer, how common any trait is, or whether the quiz measures
anything. They only show that the rules behave the way we meant them to under our
own assumptions.

Script: `tests/sim.mjs` (not loaded by the site, not part of `node --test`).
Run `node tests/sim.mjs 5000` (add `-v` to see why an archetype missed). Seeded, so
the numbers below repeat exactly. n = 5,000 per row.

## The response models

- **Uniform random:** every answer 1 to 5 with equal odds.
- **Typical:** a latent-trait model. Each person gets a general factor, a latent per
  area or domain, and a latent per facet; each item adds noise (sd 0.8) and the raw
  answer gets a small yes-saying bias. Keyed answers centre on 2.3 (people mostly
  disagree with the odder statements).
- **Wider:** the same, centred on 2.6 with half again as much spread.
- **Archetypes:** the typical model, with the pattern's own domains lifted 0.7 and
  its defining facets lifted about 1.7 (written from trait descriptions, not from the
  marker lists).
- **Look-alikes:** people who should not be named: a plain introvert (withdrawal
  only), a worrier (anxiousness and mood swings), someone with unusual beliefs only
  (stands in for faith or coincidence-spotting).

## Headline numbers (final rules, re-run in fix round 3 with the returned rule)

The fix-round-3 run added two masher rows and the returned rule (below). The extra
rows consume random numbers, so every later row moved by a fraction of a point from
round 2. The conclusions did not change.

| Model | Returned | Any pattern named | Highest single pattern | ≥1 spicy domain | ≥1 step-0 domain |
|---|---|---|---|---|---|
| Uniform random | 0.0% | 45.7% | narcissistic 7.9% | 80.7% | 8.3% |
| Random 4-or-5 masher | **100.0%** | 0.0% | none | 0.0% | 0.0% |
| Random 1-or-2 masher | **100.0%** | 0.0% | none | 0.0% | 0.0% |
| Typical | 0.0% | 5.2% | obsessive-compulsive 1.1% | 14.5% | 50.5% |
| Wider | 0.0% | 25.4% | obsessive-compulsive 5.7% | 47.7% | 40.5% |

No pattern is named for more than 12% of uniform-random respondents (the goal).

Level spread, typical model: 57.5% / 38.9% / 3.7% / 0.0% / 0.0% for Levels 0 to 4.

### Returned forms (fix round 3)

A form is returned (no score, no level, no pattern, no card) when any of these hold:

1. 46 or more of the 52 answers are the same raw value (the old straight-lining rule);
2. the raw mean of the 38 forward-worded items and the raw mean of the 14
   reverse-worded items are **both** 4.0 or higher (agreeing with statements and with
   their opposites);
3. both raw means are 2.0 or lower (disagreeing with both).

Why: CRITIC-2 found that ticking 4 or 5 at random dodged the 46-same rule and came out
Level 2 to 3 with a pattern. A real respondent agrees with an item and disagrees with
its reverse-worded partner, so the two raw means pull apart; a masher keeps them
together. Result: both mashers 100% returned; every honest model above, every
archetype and every look-alike 0.0% returned at n = 5,000.

### Wins alone for respondents shaped like it (goal: at least about 40%)

| Pattern | Wins alone | Named at all | Most common other | Returned |
|---|---|---|---|---|
| antisocial | 73.1% | 76.5% | narcissistic 6.4% | 0.0% |
| avoidant | 57.1% | 59.0% | schizoid 6.2% | 0.0% |
| borderline | 46.2% | 54.8% | paranoid 15.2% | 0.0% |
| dependent | 55.8% | 60.2% | paranoid 7.6% | 0.0% |
| histrionic | 45.6% | 53.0% | narcissistic 7.9% | 0.0% |
| narcissistic | 68.3% | 69.6% | histrionic 1.0% | 0.0% |
| obsessive-compulsive | 78.9% | 79.1% | schizoid 0.1% | 0.0% |
| paranoid | 51.9% | 52.6% | dependent 0.7% | 0.0% |
| schizoid | 76.4% | 77.5% | avoidant 1.0% | 0.0% |
| schizotypal | 72.3% | 72.3% | paranoid 0.3% | 0.0% |

Most misses are "no pattern" because none of the pattern's own domains reached spicy
(that rule was kept on purpose), not because another pattern won.

**Re-check of the REVIEW-2 B3/B4 rules** (paranoid, dependent, borderline, histrionic
key items; schizoid's negative marker): all four still win alone in 45% to 56% of
their own archetypes, above the 40% goal; borderline's paranoid overlap is 15.2%
(round 2: 17.2%). Schizoid still wins 76.4% alone, and the plain introvert is named
schizoid 10.1% (round 2: 10.2%). The returned rule removed no honest archetype form.

### Look-alikes (lower is better)

| Model | Named as | Rate | Returned |
|---|---|---|---|
| Introvert (withdrawal only) | schizoid | 10.1% | 0.0% |
| Worrier | dependent | 9.6% | 0.0% |
| Worrier | paranoid | 10.1% | 0.0% |
| Unusual beliefs only | schizotypal | 4.1% | 0.0% |

## What changed to get here

The round 1 rule (score = half domain, half markers; top ≥ 3.5; runner-up within 0.15
is a tie) let dependent and paranoid win on general worry, never let histrionic or
borderline win, and named most introverts schizoid. The final rule:

1. Score = 0.35 × mean of the pattern's domain means + 0.65 × mean of its marker items
   (keyed). A negative marker counts the other way (dependent rewards a *long* fuse,
   schizoid rewards *not* being shaken by criticism).
2. A pattern can only be named if at least one of its own domains is spicy (kept from
   round 1) **and** every one of its key items was answered Agree or stronger (keyed 4+).
   Key items: paranoid 22 + 21, dependent 20 + 19, schizoid 24 + 26, borderline 17 + 14,
   histrionic 30 + 34 + 17.
3. The top score must reach 3.5.
4. Patterns within 0.15 of the top (top included): one is a pattern, exactly two is a
   tie and both are shown, three or more is "too close to call" and none is shown.

Item 34 was rewritten from a second callousness item to a reverse-keyed attention
seeking item; with only one attention-seeking item, histrionic almost never reached a
spicy domain.

## Limits

- Made-up models, as above. The archetype lift (0.7 domain, 1.7 facet) is a choice;
  weaker archetypes win less often, mostly by landing on "no pattern".
- Archetypes are tagged by our own facet labels on the items, so the models and the
  markers are not fully independent.
- No real-respondent data was collected or used.
- The returned rule is tested only against these models. A real person who honestly
  agrees with most statements and their reversed partners would be returned; the models
  above never produced one.
